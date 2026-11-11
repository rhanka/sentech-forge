<script lang="ts">
  import {
    CodeSnippet,
    DataImage,
    Divider,
    OrderedList,
    Quote,
    Stack,
    Table,
    Typography,
    UnorderedList,
    type TypographyVariant,
  } from '@sentropic/design-system-svelte';
  import type { InlineSegment, MarkdownBlock, MarkdownListItem } from '@/lib/markdown';
  import { bindSnippet } from '@/lib/snippets';
  import InlineText from './InlineText.svelte';

  let {
    blocks,
    headingShift = 0,
    gap = 4,
  }: {
    blocks: MarkdownBlock[];
    /** Added to each markdown heading level (e.g. 1 renders `###` as h4). */
    headingShift?: number;
    gap?: number;
  } = $props();

  function headingVariant(level: number): TypographyVariant {
    const resolved = Math.min(6, Math.max(1, level + headingShift));
    return `h${resolved}` as TypographyVariant;
  }

  function isPlain(segments: InlineSegment[]): boolean {
    return segments.every((segment) => segment.type === 'text');
  }

  function plainText(segments: InlineSegment[]): string {
    return segments.map((segment) => segment.text).join('');
  }

  function toListItem(item: MarkdownListItem) {
    const content = isPlain(item.segments) ? plainText(item.segments) : bindSnippet(inline, item.segments);
    if (item.children.length === 0) return typeof content === 'string' ? content : { content };
    return { content, children: item.children.map((child) => toListItem(child)) };
  }

  function tableColumns(columns: string[]) {
    return columns.map((label, index) => ({ key: `c${index}`, label }));
  }

  function tableRows(rows: string[][]) {
    return rows.map((row) => Object.fromEntries(row.map((cell, index) => [`c${index}`, cell])));
  }
</script>

{#snippet inline(segments: InlineSegment[])}<InlineText {segments} />{/snippet}

<Stack {gap}>
  {#each blocks as block}
    {#if block.type === 'heading'}
      <Typography variant={headingVariant(block.level)}><InlineText segments={block.segments} /></Typography>
    {:else if block.type === 'paragraph'}
      <Typography variant="body"><InlineText segments={block.segments} /></Typography>
    {:else if block.type === 'list'}
      {#if block.ordered}
        <OrderedList items={block.items.map(toListItem)} />
      {:else}
        <UnorderedList items={block.items.map(toListItem)} />
      {/if}
    {:else if block.type === 'code'}
      <CodeSnippet code={block.code} language={block.language || undefined} copyable />
    {:else if block.type === 'table'}
      <Table columns={tableColumns(block.columns)} rows={tableRows(block.rows)} />
    {:else if block.type === 'image'}
      <Stack gap={2}>
        <DataImage src={block.src} alt={block.alt} width="100%" height="auto" fit="contain" />
        {#if block.alt}
          <Typography variant="caption" tone="muted">{block.alt}</Typography>
        {/if}
      </Stack>
    {:else if block.type === 'quote'}
      <Quote><InlineText segments={block.segments} /></Quote>
    {:else if block.type === 'hr'}
      <Divider />
    {/if}
  {/each}
</Stack>
