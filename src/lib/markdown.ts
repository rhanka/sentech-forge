/**
 * Pure markdown → block model parser.
 *
 * The site renders markdown with design-system components only (see
 * `MarkdownBlocks.svelte`), so this module never produces HTML: it turns the
 * subset of markdown used by the content files into plain data.
 *
 * Supported: ATX headings, paragraphs, unordered / ordered lists (one nested
 * level), fenced code, pipe tables, standalone images, block quotes and
 * thematic breaks. Inline: text, **strong**, *em* / _em_, `code`,
 * [links](url) and bare http(s) URLs. Backslash escapes are honoured.
 *
 * Standalone lines can also embed site views: `!vue[Caption](chapter/view)`
 * (a live view of the Dev-mtl keynote) and `!schema[Caption](diagram-id)`
 * (a foldable diagram scene). An unknown view or diagram id renders
 * nothing and logs a build-time warning.
 */

import { isKeynoteView } from '@/lib/keynote';
import { isDiagram } from '@/lib/diagrams';

export type InlineSegment =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'em'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; text: string; href: string; external: boolean };

export interface MarkdownListItem {
  segments: InlineSegment[];
  children: MarkdownListItem[];
}

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; segments: InlineSegment[] }
  | { type: 'paragraph'; segments: InlineSegment[] }
  | { type: 'list'; ordered: boolean; items: MarkdownListItem[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; columns: string[]; rows: string[][] }
  | { type: 'image'; src: string; alt: string }
  | { type: 'keynote'; view: string; caption: string }
  | { type: 'diagram'; id: string; caption: string }
  | { type: 'quote'; segments: InlineSegment[] }
  | { type: 'hr' };

const ESCAPABLE = '\\`*_{}[]()#+.!-|>~';
// Private-use code points stand in for escaped characters while tokenizing.
const ESCAPE_BASE = 0xe000;

const INLINE_TOKEN =
  /(`[^`]+`)|(\*\*(?!\s)[^*]+?\*\*)|(\*(?![\s*])[^*]+?\*)|((?:^|(?<=[\s(]))_(?!\s)[^_]+?_(?=$|[\s).,;:!?]))|(!?\[[^\]]+\]\([^)\s]+\))|(https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"])/g;

const HEADING = /^(#{1,6})\s+(.*)$/;
const UNORDERED_ITEM = /^(\s*)[-*+]\s+(.*)$/;
const ORDERED_ITEM = /^(\s*)\d+[.)]\s+(.*)$/;
const FENCE = /^\s*(```|~~~)\s*([\w+-]*)\s*$/;
const HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/;
const KEYNOTE_LINE = /^!vue\[([^\]]*)\]\(([\w-]+\/[\w-]+)\)$/;
const DIAGRAM_LINE = /^!schema\[([^\]]*)\]\(([\w-]+)\)$/;

/** Warn about an embed target no registry knows; the page keeps rendering. */
function warnUnknownEmbed(kind: string, target: string): void {
  console.warn(`[markdown] unknown ${kind}: ${target}`);
}
const TABLE_SEPARATOR_CELL = /^:?-{3,}:?$/;

function protectEscapes(value: string): string {
  return value.replace(/\\(.)/g, (match, char: string) => {
    const index = ESCAPABLE.indexOf(char);
    return index === -1 ? match : String.fromCharCode(ESCAPE_BASE + index);
  });
}

function restoreEscapes(value: string): string {
  return value.replace(/[-]/g, (char) => ESCAPABLE[char.charCodeAt(0) - ESCAPE_BASE] ?? char);
}

function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//.test(href) || href.startsWith('mailto:');
}

function pushText(segments: InlineSegment[], text: string) {
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last && last.type === 'text') {
    last.text += text;
  } else {
    segments.push({ type: 'text', text });
  }
}

/** Parse one line (or joined paragraph) of inline markdown into segments. */
export function parseInline(source: string): InlineSegment[] {
  const text = protectEscapes(source);
  const segments: InlineSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(INLINE_TOKEN)) {
    const index = match.index ?? 0;
    pushText(segments, restoreEscapes(text.slice(cursor, index)));
    cursor = index + match[0].length;

    const [token, code, strong, emStar, emUnderscore, link, url] = match;

    if (code) {
      segments.push({ type: 'code', text: restoreEscapes(code.slice(1, -1)) });
    } else if (strong) {
      segments.push({ type: 'strong', text: restoreEscapes(strong.slice(2, -2)) });
    } else if (emStar || emUnderscore) {
      segments.push({ type: 'em', text: restoreEscapes(token.slice(1, -1)) });
    } else if (link) {
      const linkMatch = link.match(/^!?\[([^\]]+)\]\(([^)\s]+)\)$/);
      const label = restoreEscapes(linkMatch?.[1] ?? link);
      const href = restoreEscapes(linkMatch?.[2] ?? '');
      segments.push({ type: 'link', text: label, href, external: isExternalHref(href) });
    } else if (url) {
      const href = restoreEscapes(url);
      segments.push({ type: 'link', text: href, href, external: true });
    } else {
      pushText(segments, restoreEscapes(token));
    }
  }

  pushText(segments, restoreEscapes(text.slice(cursor)));
  return segments;
}

/** Flatten inline segments to plain text (table cells, accessible names). */
export function segmentsToText(segments: InlineSegment[]): string {
  return segments.map((segment) => segment.text).join('');
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';

  for (let i = 0; i < trimmed.length; i += 1) {
    const char = trimmed[i];
    if (char === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (char === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  cells.push(current.trim());
  return cells;
}

function isTableSeparator(line: string | undefined): boolean {
  if (!line || !line.trim().startsWith('|')) return false;
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => TABLE_SEPARATOR_CELL.test(cell));
}

function isBlockStart(line: string): boolean {
  return (
    HEADING.test(line) ||
    UNORDERED_ITEM.test(line) ||
    ORDERED_ITEM.test(line) ||
    FENCE.test(line) ||
    HR.test(line) ||
    IMAGE_LINE.test(line.trim()) ||
    KEYNOTE_LINE.test(line.trim()) ||
    DIAGRAM_LINE.test(line.trim()) ||
    line.trim().startsWith('>') ||
    line.trim().startsWith('|')
  );
}

function indentWidth(value: string): number {
  return value.replace(/\t/g, '    ').length;
}

export interface ParseMarkdownOptions {
  /** Drop level-1 headings (the page renders the title elsewhere). */
  skipTitle?: boolean;
}

/** Parse a markdown document (frontmatter already removed) into blocks. */
export function parseMarkdown(source: string, options: ParseMarkdownOptions = {}): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i += 1;
      continue;
    }

    const fence = rawLine.match(FENCE);
    if (fence) {
      const marker = fence[1];
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', language: fence[2] || '', code: codeLines.join('\n') });
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      const level = heading[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      i += 1;
      if (level === 1 && options.skipTitle) continue;
      blocks.push({ type: 'heading', level, segments: parseInline(heading[2].replace(/\s+#+\s*$/, '')) });
      continue;
    }

    if (HR.test(rawLine)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    const image = line.match(IMAGE_LINE);
    if (image) {
      blocks.push({ type: 'image', alt: image[1], src: image[2] });
      i += 1;
      continue;
    }

    const keynote = line.match(KEYNOTE_LINE);
    if (keynote) {
      if (isKeynoteView(keynote[2])) {
        blocks.push({ type: 'keynote', view: keynote[2], caption: keynote[1] });
      } else {
        warnUnknownEmbed('keynote view', keynote[2]);
      }
      i += 1;
      continue;
    }

    const diagram = line.match(DIAGRAM_LINE);
    if (diagram) {
      if (isDiagram(diagram[2])) {
        blocks.push({ type: 'diagram', id: diagram[2], caption: diagram[1] });
      } else {
        warnUnknownEmbed('diagram', diagram[2]);
      }
      i += 1;
      continue;
    }

    if (line.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i += 1;
      }

      if (tableLines.length >= 2 && isTableSeparator(tableLines[1])) {
        const columns = splitTableRow(tableLines[0]).map((cell) => segmentsToText(parseInline(cell)));
        const rows = tableLines
          .slice(2)
          .map((row) => splitTableRow(row))
          .map((cells) => columns.map((_, index) => segmentsToText(parseInline(cells[index] ?? ''))));
        blocks.push({ type: 'table', columns, rows });
      } else {
        blocks.push({ type: 'code', language: '', code: tableLines.join('\n') });
      }
      continue;
    }

    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', segments: parseInline(quoteLines.join(' ').trim()) });
      continue;
    }

    const unordered = rawLine.match(UNORDERED_ITEM);
    const ordered = rawLine.match(ORDERED_ITEM);
    if (unordered || ordered) {
      const isOrdered = Boolean(ordered) && !unordered;
      const itemPattern = isOrdered ? ORDERED_ITEM : UNORDERED_ITEM;
      const baseIndent = indentWidth((unordered ?? ordered)![1]);
      const rawItems: { text: string; children: string[] }[] = [];

      while (i < lines.length) {
        const current = lines[i];
        if (!current.trim()) {
          // A blank line ends the list unless the next line continues it.
          const next = lines[i + 1];
          if (next && (itemPattern.test(next) || UNORDERED_ITEM.test(next) || ORDERED_ITEM.test(next))) {
            i += 1;
            continue;
          }
          break;
        }

        const nestedMatch = current.match(UNORDERED_ITEM) ?? current.match(ORDERED_ITEM);
        if (nestedMatch && indentWidth(nestedMatch[1]) > baseIndent && rawItems.length > 0) {
          rawItems[rawItems.length - 1].children.push(nestedMatch[2].trim());
          i += 1;
          continue;
        }

        const itemMatch = current.match(itemPattern);
        if (itemMatch && indentWidth(itemMatch[1]) === baseIndent) {
          rawItems.push({ text: itemMatch[2].trim(), children: [] });
          i += 1;
          continue;
        }

        if (!isBlockStart(current) && rawItems.length > 0 && /^\s+/.test(current)) {
          // Continuation line of the previous item.
          const last = rawItems[rawItems.length - 1];
          last.text = `${last.text} ${current.trim()}`;
          i += 1;
          continue;
        }

        break;
      }

      const items: MarkdownListItem[] = rawItems.map((item) => ({
        segments: parseInline(item.text),
        children: item.children.map((child) => ({ segments: parseInline(child), children: [] })),
      }));
      blocks.push({ type: 'list', ordered: isOrdered, items });
      continue;
    }

    const paragraphLines: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim() || isBlockStart(next)) break;
      paragraphLines.push(next.trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', segments: parseInline(paragraphLines.join(' ')) });
  }

  return blocks;
}
