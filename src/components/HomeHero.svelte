<script lang="ts">
  import { Card, Grid, Hero, LoadingState, Stack, Typography, UnorderedList } from '@sentropic/design-system-svelte';
  import heroImage from '@/assets/hero-tech.jpg';
  import IconChip from '@/components/IconChip.svelte';
  import { language, translate } from '@/i18n/config';
  import { loadHeroContent, type Locale } from '@/lib/content';
  import type { MarkdownContent, ParsedMarkdownSection } from '@/lib/markdownLoader';
  import { location, navigate } from '@/lib/router';

  interface Quicklink {
    id: string;
    icon: string;
    targetId: string;
    title: string;
    items: string[];
  }

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let main = $state<MarkdownContent | null>(null);
  let quicklinks = $state<Quicklink[]>([]);
  let loading = $state(true);

  function toQuicklink(section: ParsedMarkdownSection): Quicklink {
    const lines = section.content.split('\n').map((line) => line.trim());
    return {
      id: section.id,
      icon: String(section.metadata.icon ?? ''),
      targetId: String(section.metadata.targetId ?? ''),
      title: (lines.find((line) => line.startsWith('# ')) ?? '').replace(/^#\s+/, ''),
      items: lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2)),
    };
  }

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadHeroContent(locale)
      .then((content) => {
        if (cancelled) return;
        main = content.main;
        quicklinks = [...content.quicklinks]
          .sort((a, b) => Number(a.metadata.order ?? 99) - Number(b.metadata.order ?? 99))
          .map(toQuicklink);
      })
      .catch((error) => {
        console.error('Error loading hero content:', error);
        if (!cancelled) {
          main = null;
          quicklinks = [];
        }
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  function scrollToSection(targetId: string) {
    navigate(`${$location.pathname}${$location.search}#${targetId}`);
  }

  function handleKeydown(event: KeyboardEvent, targetId: string) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      scrollToSection(targetId);
    }
  }
</script>

<Hero
  size="full"
  image={heroImage}
  title={loading ? undefined : main?.metadata.title}
  subtitle={loading ? undefined : main?.metadata.subtitle}
  scrollCue
  scrollCueHref="#offers"
  scrollCueLabel={$translate('hero.scrollCue')}
>
  {#if loading}
    <Stack align="center">
      <LoadingState label={$translate('common.loading')} />
    </Stack>
  {:else}
    <Grid minItemWidth="12.5rem" gap={6}>
      {#each quicklinks as link (link.id)}
        <Card
          interactive
          role="button"
          tabindex={0}
          data-qa="hero-quicklink"
          aria-label={link.title}
          onclick={() => scrollToSection(link.targetId)}
          onkeydown={(event) => handleKeydown(event, link.targetId)}
        >
          <Stack gap={3}>
            <IconChip name={link.icon} />
            <Typography variant="h4" as="h2">{link.title}</Typography>
            <Typography variant="body-sm" tone="muted" as="div">
              <UnorderedList items={link.items} />
            </Typography>
          </Stack>
        </Card>
      {/each}
    </Grid>
  {/if}
</Hero>
