<script lang="ts">
  import {
    CodeSnippet,
    DataImage,
    DiagramSceneFigure,
    Divider,
    Embed,
    OrderedList,
    Quote,
    Stack,
    Table,
    Typography,
    UnorderedList,
    dossierDiagramPreset,
    type TypographyVariant,
  } from '@sentropic/design-system-svelte';
  import type { Locale } from '@/lib/content';
  import {
    diagramLabels,
    getDiagramScene,
    shippedSceneBindings,
    shippedSceneRegistry,
  } from '@/lib/diagrams';
  import { language, translate } from '@/i18n/config';
  import { keynoteEmbedUrl } from '@/lib/keynote';
  import type { InlineSegment, MarkdownBlock, MarkdownListItem } from '@/lib/markdown';
  import { bindSnippet } from '@/lib/snippets';
  import InlineText from './InlineText.svelte';

  // The keynote URL names the article's language; the figure labels follow it.
  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);

  // The keynote is the owner's own site: scripts and storage run inside the
  // frame, and its own controls may open a window or go fullscreen. The URL
  // itself (autoplay=0&sound=0) keeps an embedded view from playing sound.
  const KEYNOTE_SANDBOX = 'allow-scripts allow-same-origin allow-popups allow-forms';
  const KEYNOTE_ALLOW = 'fullscreen; autoplay';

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
    {:else if block.type === 'keynote'}
      <Stack gap={2}>
        <Embed
          src={keynoteEmbedUrl(block.view, currentLanguage)}
          title={block.caption || $translate('keynote.frameTitle')}
          loading="lazy"
          sandbox={KEYNOTE_SANDBOX}
          allow={KEYNOTE_ALLOW}
        />
        {#if block.caption}
          <Typography variant="caption" tone="muted">{block.caption}</Typography>
        {/if}
      </Stack>
    {:else if block.type === 'diagram'}
      {@const scene = getDiagramScene(block.id, currentLanguage)}
      {#if scene}
        <Stack gap={2}>
          <DiagramSceneFigure
            {...dossierDiagramPreset}
            document={scene.document}
            presentation={scene.presentation}
            hints={scene.hints}
            registry={shippedSceneRegistry}
            bindings={shippedSceneBindings}
            title={block.caption || $translate('diagram.title')}
            labels={diagramLabels((key) => $translate(key))}
            locale={currentLanguage === 'fr' ? 'fr-CA' : 'en'}
          />
          {#if block.caption}
            <Typography variant="caption" tone="muted">{block.caption}</Typography>
          {/if}
        </Stack>
      {/if}
    {:else if block.type === 'quote'}
      <Quote><InlineText segments={block.segments} /></Quote>
    {:else if block.type === 'hr'}
      <Divider />
    {/if}
  {/each}
</Stack>
