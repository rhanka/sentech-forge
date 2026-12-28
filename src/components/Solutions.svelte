<script lang="ts">
  import {
    Card,
    Collapsible,
    DiagramSceneFigure,
    Inline,
    Link,
    LoadingState,
    Section,
    Stack,
    Typography,
    dossierDiagramPreset,
  } from '@sentropic/design-system-svelte';
  import IconChip from '@/components/IconChip.svelte';
  import MarkdownBlocks from '@/components/markdown/MarkdownBlocks.svelte';
  import { language, translate } from '@/i18n/config';
  import {
    loadBusinessCases,
    loadSolutions,
    toUrlList,
    type BusinessCase,
    type Locale,
    type Solution,
  } from '@/lib/content';
  import {
    diagramLabels,
    getDiagramScene,
    shippedSceneBindings,
    shippedSceneRegistry,
  } from '@/lib/diagrams';
  import { parseMarkdown } from '@/lib/markdown';
  import { formatUrlLabel } from '@/lib/navigation';

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);

  // The foldable toolset diagram the articles embed, as the overview figure.
  const scene = $derived(getDiagramScene('sentropic-tools', currentLanguage));
  let solutions = $state<Solution[]>([]);
  let caseTitles = $state<Record<string, string>>({});
  let loading = $state(true);

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    Promise.all([loadSolutions(locale), loadBusinessCases(locale)])
      .then(([items, cases]) => {
        if (cancelled) return;
        solutions = items;
        caseTitles = Object.fromEntries(cases.map((item: BusinessCase) => [item.id, item.title]));
      })
      .catch((error) => {
        console.error('Error loading solutions:', error);
        if (!cancelled) solutions = [];
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });
</script>

<Section id="solutions" tone="default" title={$translate('solutions.title')} lead={$translate('solutions.subtitle')}>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else}
    <Stack gap={8}>
      <Card>
        <Stack gap={3}>
          {#if scene}
            <DiagramSceneFigure
              {...dossierDiagramPreset}
              document={scene.document}
              presentation={scene.presentation}
              hints={scene.hints}
              registry={shippedSceneRegistry}
              bindings={shippedSceneBindings}
              title={$translate('solutions.overviewAlt')}
              labels={diagramLabels((key) => $translate(key))}
              locale={currentLanguage === 'fr' ? 'fr-CA' : 'en'}
            />
          {/if}
          <Typography variant="caption" tone="muted">{$translate('solutions.overviewCaption')}</Typography>
        </Stack>
      </Card>

      <Stack gap={4}>
        {#each solutions as solution (solution.id)}
          <Card id={`solution-${solution.id}`}>
            <Stack gap={3}>
              <Inline gap={4} align="center">
                <IconChip name={solution.icon} />
                <Stack gap={1}>
                  <Typography variant="h3">{solution.title}</Typography>
                  <Typography variant="body-sm" tone="muted">{solution.subtitle}</Typography>
                </Stack>
              </Inline>
              <Collapsible title={$translate('solutions.details')}>
                <Stack gap={4}>
                  <MarkdownBlocks blocks={parseMarkdown(solution.body)} headingShift={1} gap={3} />
                  {#if toUrlList(solution.url).length}
                    <Inline gap={4} wrap align="center">
                      <Typography variant="body-sm" weight="semibold" as="span">{$translate('solutions.links')}</Typography>
                      {#each toUrlList(solution.url) as url (url)}
                        <Link href={url} external>{formatUrlLabel(url)}</Link>
                      {/each}
                    </Inline>
                  {/if}
                  {#if solution.cases?.length}
                    <Inline gap={4} wrap align="center">
                      <Typography variant="body-sm" weight="semibold" as="span">{$translate('solutions.relatedCases')}</Typography>
                      {#each solution.cases as caseId (caseId)}
                        <Link href={`#case-${caseId}`}>{caseTitles[caseId] ?? caseId}</Link>
                      {/each}
                    </Inline>
                  {/if}
                </Stack>
              </Collapsible>
            </Stack>
          </Card>
        {/each}
      </Stack>
    </Stack>
  {/if}
</Section>
