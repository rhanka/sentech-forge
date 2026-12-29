import {
  parseMultiSectionMarkdown,
  parseSingleSectionMarkdown,
  type MarkdownContent,
  type ParsedMarkdownSection,
} from '@/lib/markdownLoader';

export type Locale = 'fr' | 'en';

export interface BlogPostItem {
  id: string;
  icon?: string;
  order: number;
  listed?: boolean;
  date?: string;
  readTime?: string;
  tags?: string[];
  draft?: boolean;
  url?: string;
  title: string;
  description: string;
}

export type CaseGroup =
  | 'strategy-architecture'
  | 'data-platforms'
  | 'applied-ai'
  | 'fast-products'
  | 'augmented-engineering';

export const CASE_GROUPS: CaseGroup[] = [
  'strategy-architecture',
  'data-platforms',
  'applied-ai',
  'fast-products',
  'augmented-engineering',
];

export type OfferId = 'poc' | 'mvp' | 'architecture';

export interface BusinessCase {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  order: number;
  group?: CaseGroup;
  offer?: OfferId;
  published: boolean;
  url?: string | string[];
}

export interface Offer {
  id: OfferId;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  order: number;
  price?: string;
  duration?: string;
  features?: string[];
  published?: boolean;
  body: string;
}

export interface Solution {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  order: number;
  url?: string | string[];
  cases?: string[];
  published?: boolean;
  body: string;
}

export interface BlogArticle {
  title: string;
  content: string;
  date?: string;
  readTime?: string;
  tags?: string[];
  draft?: boolean;
}

type SortableItem = {
  order?: number;
};

const markdownModules = import.meta.glob('../content/**/*.md', {
  query: '?raw',
  import: 'default',
});

const blogModules = import.meta.glob('../content/blog/**/*.md', {
  query: '?raw',
  import: 'default',
});

const businessCaseModules = import.meta.glob('../content/business-cases/**/*.md', {
  query: '?raw',
  import: 'default',
});

function withTitleAndDescription<T>(raw: string): T {
  const parsed = parseSingleSectionMarkdown(raw);

  const lines = parsed.content.trim().split('\n');
  let title = '';
  let subtitle = '';
  let description = '';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line.startsWith('# ')) {
      title = line.substring(2).trim();
    } else if (line.startsWith('## ')) {
      subtitle = line.substring(3).trim();
    } else if (line && !line.startsWith('#')) {
      description = line;
      break;
    }
  }

  const metadata = parsed.metadata as Record<string, unknown>;
  const fmTitle = metadata.title;
  const fmSubtitle = metadata.subtitle;
  const fmDescription = metadata.description;

  if (!title && typeof fmTitle === 'string') title = fmTitle;
  if (!subtitle && typeof fmSubtitle === 'string') subtitle = fmSubtitle;
  if (!description && typeof fmDescription === 'string') description = fmDescription;

  return {
    ...(parsed.metadata as object),
    title,
    subtitle,
    description,
    body: parsed.content,
  } as T;
}

function sortByOrder<T extends SortableItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const orderA = a.order ?? 999;
    const orderB = b.order ?? 999;
    return orderA - orderB;
  });
}

type BlogSortableItem = {
  date?: string;
  order?: number;
};

/** Parse a strict `YYYY-MM-DD` date to a UTC timestamp, or `null` when invalid. */
function parseBlogDate(rawDate: unknown): number | null {
  if (typeof rawDate !== 'string') return null;
  const match = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const time = Date.UTC(year, month - 1, day);
  const parsed = new Date(time);

  // Reject overflowed values such as 2026-02-30, which Date.UTC rolls over.
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return null;
  }

  return time;
}

/**
 * Order blog posts newest first: `date` descending. Posts sharing a date keep
 * the series reading order (`order` ascending); posts without a valid date go
 * last, also by `order` ascending.
 */
export function sortBlogPostsByDateDesc<T extends BlogSortableItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateA = parseBlogDate(a.date);
    const dateB = parseBlogDate(b.date);

    if (dateA !== null && dateB !== null && dateA !== dateB) {
      return dateB - dateA;
    }
    if (dateA !== null && dateB === null) return -1;
    if (dateA === null && dateB !== null) return 1;

    return (a.order ?? 999) - (b.order ?? 999);
  });
}

export async function loadDynamicContent<T extends SortableItem>(
  contentType: string,
  locale: Locale,
): Promise<T[]> {
  const pattern = `../content/${contentType}/${locale}/`;

  const relevantModules = Object.entries(markdownModules).filter(([path]) => path.startsWith(pattern));

  const loadedItems = await Promise.all(
    relevantModules.map(async ([, loader]) => {
      const raw = (await loader()) as string;
      return withTitleAndDescription<T>(raw);
    }),
  );

  return sortByOrder(loadedItems);
}

export async function loadOffers(locale: Locale) {
  const offers = await loadDynamicContent<Offer>('offers', locale);
  return offers.filter((offer) => offer.published !== false);
}

export async function loadSolutions(locale: Locale) {
  const solutions = await loadDynamicContent<Solution>('solutions', locale);
  return solutions.filter((solution) => solution.published !== false);
}

export async function loadBlogContent(locale: Locale) {
  const posts = await loadDynamicContent<BlogPostItem>('blog', locale);
  return sortBlogPostsByDateDesc(posts.filter((post) => post.listed !== false));
}

export async function loadHeroContent(locale: Locale): Promise<{ main: MarkdownContent; quicklinks: ParsedMarkdownSection[] }> {
  const [mainModule, quicklinksModule] = await Promise.all([
    import(`../content/hero/${locale}/main.md?raw`),
    import(`../content/hero/${locale}/quicklinks.md?raw`),
  ]);

  return {
    main: parseSingleSectionMarkdown(mainModule.default),
    quicklinks: parseMultiSectionMarkdown(quicklinksModule.default),
  };
}

export async function loadAboutContent(locale: Locale): Promise<ParsedMarkdownSection[]> {
  const module = await import(`../content/about/${locale}/main.md?raw`);
  return parseMultiSectionMarkdown(module.default);
}

export async function loadContactContent(locale: Locale): Promise<ParsedMarkdownSection[]> {
  const module = await import(`../content/contact/${locale}/main.md?raw`);
  return parseMultiSectionMarkdown(module.default);
}

export async function loadBusinessCases(locale: Locale): Promise<BusinessCase[]> {
  const pattern = `../content/business-cases/${locale}/`;
  const relevantModules = Object.entries(businessCaseModules).filter(([path]) => path.startsWith(pattern));

  const loadedItems = await Promise.all(
    relevantModules.map(async ([, loader]) => {
      const raw = (await loader()) as string;
      return withTitleAndDescription<BusinessCase>(raw);
    }),
  );

  return sortByOrder(loadedItems.filter((item) => item.published !== false));
}

/** Normalise a frontmatter `url` value (string or list) to a list. */
export function toUrlList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map((url) => String(url).trim()).filter(Boolean);
}

export async function loadBlogArticle(locale: Locale, slug?: string): Promise<BlogArticle | null> {
  if (!slug) return null;

  const articlePath = `../content/blog/${locale}/${slug}.md`;
  const loader = blogModules[articlePath];

  if (!loader) {
    return null;
  }

  const raw = (await loader()) as string;
  const parsed = parseSingleSectionMarkdown(raw);
  const id = String((parsed.metadata as { id?: string }).id || slug);
  const lines = parsed.content.trim().split('\n');
  const titleLine = lines.find((line) => line.trim().startsWith('# '));
  const title = titleLine ? titleLine.replace(/^#\s+/, '').trim() : id;

  return {
    title,
    content: parsed.content,
    date: (parsed.metadata as { date?: string }).date,
    readTime: (parsed.metadata as { readTime?: string }).readTime,
    tags: (parsed.metadata as { tags?: string[] }).tags,
    draft: (parsed.metadata as { draft?: boolean }).draft,
  };
}
