<script lang="ts">
  import {
    Card,
    Collapsible,
    Grid,
    Icon,
    Inline,
    Link,
    LoadingState,
    Section,
    Stack,
    Tag,
    Typography,
    UnorderedList,
  } from '@sentropic/design-system-svelte';
  import IconChip from '@/components/IconChip.svelte';
  import MarkdownBlocks from '@/components/markdown/MarkdownBlocks.svelte';
  import { language, translate } from '@/i18n/config';
  import { loadOffers, type Locale, type Offer } from '@/lib/content';
  import { parseMarkdown } from '@/lib/markdown';

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let offers = $state<Offer[]>([]);
  let loading = $state(true);

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadOffers(locale)
      .then((items) => {
        if (!cancelled) offers = items;
      })
      .catch((error) => {
        console.error('Error loading offers:', error);
        if (!cancelled) offers = [];
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });
</script>

<Section id="offers" tone="default" title={$translate('offers.title')} lead={$translate('offers.subtitle')}>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else}
    <Grid minItemWidth="19rem" gap={6}>
      {#each offers as offer (offer.id)}
        <Card id={`offer-${offer.id}`}>
          <Stack gap={4}>
            <IconChip name={offer.icon} />
            <Stack gap={1}>
              <Typography variant="h3">{offer.title}</Typography>
              <Typography variant="body" tone="muted">{offer.subtitle}</Typography>
            </Stack>
            <Inline gap={2} wrap>
              {#if offer.price}
                <Tag tone="info">{$translate('offers.price')} {offer.price}</Tag>
              {/if}
              {#if offer.duration}
                <Tag>{$translate('offers.duration')} {offer.duration}</Tag>
              {/if}
            </Inline>
            {#if offer.features?.length}
              <UnorderedList items={offer.features} />
            {/if}
            <Collapsible title={$translate('offers.details')}>
              <MarkdownBlocks blocks={parseMarkdown(offer.body)} headingShift={1} gap={3} />
            </Collapsible>
            <Link href="#contact" variant="standalone">
              <Inline gap={2} align="center" as="span">
                {$translate('offers.cta')}
                <Icon name="arrow-up-right" size={16} />
              </Inline>
            </Link>
          </Stack>
        </Card>
      {/each}
    </Grid>
  {/if}
</Section>
