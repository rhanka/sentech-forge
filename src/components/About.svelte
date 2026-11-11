<script lang="ts">
  import {
    Card,
    Grid,
    Icon,
    Inline,
    Link,
    LoadingState,
    Section,
    Stack,
    Typography,
  } from '@sentropic/design-system-svelte';
  import IconChip from '@/components/IconChip.svelte';
  import { language, translate } from '@/i18n/config';
  import { loadAboutContent, type Locale } from '@/lib/content';
  import type { ParsedMarkdownSection } from '@/lib/markdownLoader';

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let sections = $state<ParsedMarkdownSection[]>([]);
  let loading = $state(true);

  const mainSection = $derived(sections.find((section) => section.id === 'about'));
  const bioParagraphs = $derived(
    (sections.find((section) => section.content.startsWith('# Bio'))?.content ?? '')
      .replace(/^# Bio\s*/, '')
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
  );
  const stats = $derived(
    sections
      .filter((section) => typeof section.metadata.order === 'number')
      .sort((a, b) => Number(a.metadata.order) - Number(b.metadata.order)),
  );
  const background = $derived(
    (
      sections.find((section) => /^# (Background|Notable Background|Parcours notable)/.test(section.content))?.content ??
      ''
    ).replace(/^# [^\n]+\n+/, ''),
  );

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadAboutContent(locale)
      .then((items) => {
        if (!cancelled) sections = items;
      })
      .catch((error) => {
        console.error('Error loading about content:', error);
        if (!cancelled) sections = [];
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });
</script>

<Section
  id="about"
  tone="gradient"
  width="lg"
  title={mainSection?.metadata.title ?? $translate('nav.about')}
  lead={$translate('about.name')}
>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else}
    <Stack gap={8}>
      <Card>
        <Stack gap={4}>
          {#each bioParagraphs as paragraph}
            <Typography variant="body">{paragraph}</Typography>
          {/each}
        </Stack>
      </Card>

      <Grid minItemWidth="17rem" gap={6}>
        {#each stats as stat (stat.id)}
          <Card>
            <Stack gap={3} align="center">
              <IconChip name={String(stat.metadata.icon ?? '')} />
              <Typography variant="h3" align="center">{stat.metadata.value}</Typography>
              <Typography variant="body-sm" tone="muted" align="center">{stat.metadata.label}</Typography>
            </Stack>
          </Card>
        {/each}
      </Grid>

      <Stack gap={4} align="center">
        {#if background}
          <Typography variant="body" tone="muted" align="center">{background}</Typography>
        {/if}
        <Link href="#contact" variant="standalone">
          <Inline gap={2} align="center" as="span">
            <Icon name="mail" size={16} />
            {$translate('about.contactCta')}
          </Inline>
        </Link>
      </Stack>
    </Stack>
  {/if}
</Section>
