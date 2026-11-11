<script lang="ts">
  import { CodeSnippet, Link } from '@sentropic/design-system-svelte';
  import type { InlineSegment } from '@/lib/markdown';
  import { handleInternalLinkClick } from '@/lib/navigation';

  let { segments }: { segments: InlineSegment[] } = $props();
</script>

{#each segments as segment}{#if segment.type === 'text'}{segment.text}{:else if segment.type === 'strong'}<strong>{segment.text}</strong>{:else if segment.type === 'em'}<em>{segment.text}</em>{:else if segment.type === 'code'}<CodeSnippet inline code={segment.text} />{:else if segment.external}<Link href={segment.href} external>{segment.text}</Link>{:else}<Link href={segment.href} onclick={(event) => handleInternalLinkClick(event, segment.href)}>{segment.text}</Link>{/if}{/each}
