<script lang="ts">
  import {
    Badge,
    Button,
    EmptyState,
    Hero,
    Icon,
    Inline,
    Link,
    LoadingState,
    Section,
    Stack,
    Typography,
  } from '@sentropic/design-system-svelte';
  import heroImage from '@/assets/hero-tech.jpg';
  import MarkdownBlocks from '@/components/markdown/MarkdownBlocks.svelte';
  import { language, t, translate } from '@/i18n/config';
  import { loadBlogArticle, type BlogArticle, type Locale } from '@/lib/content';
  import { formatDate, isDraft } from '@/lib/dates';
  import { parseMarkdown } from '@/lib/markdown';
  import { handleInternalLinkClick } from '@/lib/navigation';
  import { navigate } from '@/lib/router';
  import { applySeo, createArticleSummary } from '@/lib/seo';

  export let slug: string | null = null;

  let article: BlogArticle | null = null;
  let loading = true;
  let loadedKey = '';

  $: currentLanguage = ($language === 'en' ? 'en' : 'fr') as Locale;
  $: loadKey = `${currentLanguage}:${slug ?? ''}`;
  $: blogHomePath = currentLanguage === 'en' ? '/en/#blog' : '/#blog';

  $: if (loadKey !== loadedKey) {
    loadedKey = loadKey;
    void load(currentLanguage, slug || undefined);
  }

  $: if (slug && !loading && article) {
    const routePath = currentLanguage === 'en' ? `/en/blog/${slug}` : `/blog/${slug}`;
    const description = createArticleSummary(article.content);
    applySeo({
      path: routePath,
      locale: currentLanguage,
      title: `SENT-tech | ${article.title}`,
      description,
      type: 'article',
      noIndex: false,
    });
  } else if (slug && !loading && !article) {
    const routePath = currentLanguage === 'en' ? `/en/blog/${slug}` : `/blog/${slug}`;
    applySeo({
      path: routePath,
      locale: currentLanguage,
      title: 'SENT-tech | Article not found',
      description:
        currentLanguage === 'en'
          ? 'This article does not exist or is not available in this language.'
          : "Cet article n'existe pas ou n'est pas disponible dans cette langue.",
      type: 'article',
      noIndex: true,
    });
  }

  $: blocks = article ? parseMarkdown(article.content, { skipTitle: true }) : [];

  async function load(locale: Locale, currentSlug?: string) {
    loading = true;
    try {
      article = await loadBlogArticle(locale, currentSlug);
    } catch (error) {
      console.error('Error loading blog article:', error);
      article = null;
    } finally {
      loading = false;
    }
  }

</script>

<Hero size="compact" image={heroImage} width="lg" contentWidth="lg" title={!loading && article ? article.title : undefined}>
  {#snippet leading()}
    <Link href={blogHomePath} variant="standalone" onclick={(event) => handleInternalLinkClick(event, blogHomePath)}>
      <Inline gap={2} align="center" as="span">
        <Icon name="arrow-left" size={16} />
        {$translate('blog.backToBlog')}
      </Inline>
    </Link>
  {/snippet}

  {#if loading}
    <LoadingState label={$translate('common.loading')} />
  {:else if !article}
    <EmptyState title={$translate('blog.notFoundTitle')} message={$translate('blog.notFoundBody')}>
      {#snippet action()}
        <Button type="button" variant="primary" onclick={() => navigate(blogHomePath)}>
          {$translate('blog.backToBlog')}
        </Button>
      {/snippet}
    </EmptyState>
  {:else}
    <Inline gap={4} wrap align="center">
      {#if article.date}
        <Inline gap={1} align="center" as="span">
          <Icon name="calendar" size={16} />
          <Typography variant="body-sm" tone="inverse" as="span">{formatDate(article.date, currentLanguage)}</Typography>
        </Inline>
      {/if}
      {#if article.readTime}
        <Inline gap={1} align="center" as="span">
          <Icon name="clock" size={16} />
          <Typography variant="body-sm" tone="inverse" as="span">{article.readTime}</Typography>
        </Inline>
      {/if}
      {#if isDraft(article)}
        <Badge>{$translate('blog.draft')}</Badge>
      {/if}
    </Inline>
  {/if}
</Hero>

{#if !loading && article}
  <Section spacing="md" width="lg" as="article">
    <MarkdownBlocks {blocks} gap={5} />
  </Section>
{/if}
