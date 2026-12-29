<script lang="ts">
  import {
    Card,
    Grid,
    Inline,
    Link,
    LoadingState,
    Section,
    Stack,
    Tag,
    Typography,
  } from '@sentropic/design-system-svelte';
  import IconChip from '@/components/IconChip.svelte';
  import { language, translate } from '@/i18n/config';
  import { CASE_GROUPS, loadBusinessCases, toUrlList, type BusinessCase, type Locale } from '@/lib/content';
  import { parseInline, segmentsToText } from '@/lib/markdown';
  import { formatUrlLabel } from '@/lib/navigation';

  // Cases are grouped under one sub-heading per group (not Tabs): every case
  // card stays in the DOM, so `#case-<id>` deep links from the hero and the
  // Solutions section always resolve, and crawlers index all cases.

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let cases = $state<BusinessCase[]>([]);
  let loading = $state(true);

  const groups = $derived(
    CASE_GROUPS.map((group) => ({ id: group, cases: cases.filter((item) => item.group === group) })).filter(
      (group) => group.cases.length > 0,
    ),
  );

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadBusinessCases(locale)
      .then((items) => {
        if (!cancelled) cases = items;
      })
      .catch((error) => {
        console.error('Error loading business cases:', error);
        if (!cancelled) cases = [];
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });
</script>

<Section id="cases" tone="subtle" title={$translate('cases.title')} lead={$translate('cases.subtitle')}>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else}
    <Stack gap={12}>
      {#each groups as group (group.id)}
        <Stack gap={6} id={`cases-${group.id}`}>
          <Typography variant="h3">{$translate(`cases.groups.${group.id}`)}</Typography>
          <Grid minItemWidth="20rem" gap={6}>
            {#each group.cases as item (item.id)}
              <Card id={`case-${item.id}`}>
                <Stack gap={3}>
                  <IconChip name={item.icon} />
                  <Typography variant="h4">{item.title}</Typography>
                  {#if item.subtitle}
                    <Typography variant="body-sm" tone="muted" weight="medium">{item.subtitle}</Typography>
                  {/if}
                  <Typography variant="body-sm">{segmentsToText(parseInline(item.description ?? ''))}</Typography>
                  <Inline gap={3} wrap align="center">
                    {#if item.offer}
                      <Tag size="sm" tone="info">{$translate(`offers.labels.${item.offer}`)}</Tag>
                    {/if}
                    {#each toUrlList(item.url) as url (url)}
                      <Link href={url} external>{formatUrlLabel(url)}</Link>
                    {/each}
                  </Inline>
                </Stack>
              </Card>
            {/each}
          </Grid>
        </Stack>
      {/each}
    </Stack>
  {/if}
</Section>
