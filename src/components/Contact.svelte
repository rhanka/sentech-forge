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
  import { loadContactContent, type Locale } from '@/lib/content';
  import { toDsIconName } from '@/lib/icons';
  import type { ParsedMarkdownSection } from '@/lib/markdownLoader';

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let sections = $state<ParsedMarkdownSection[]>([]);
  let loading = $state(true);

  const byOrder = (a: ParsedMarkdownSection, b: ParsedMarkdownSection) =>
    Number(a.metadata.order ?? 99) - Number(b.metadata.order ?? 99);

  const mainSection = $derived(sections.find((section) => section.id === 'contact'));
  const channels = $derived(sections.filter((section) => ['email', 'phone'].includes(section.id)).sort(byOrder));
  const socials = $derived(
    sections.filter((section) => ['send', 'linkedin', 'github'].includes(section.id)).sort(byOrder),
  );

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadContactContent(locale)
      .then((items) => {
        if (!cancelled) sections = items;
      })
      .catch((error) => {
        console.error('Error loading contact content:', error);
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
  id="contact"
  tone="inverse"
  width="lg"
  title={mainSection?.metadata.title ?? $translate('nav.contact')}
  lead={mainSection?.metadata.subtitle}
>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else}
    <Stack gap={6}>
      <Grid minItemWidth="20rem" gap={6}>
        {#each channels as channel (channel.id)}
          <Card>
            <Inline gap={4} align="center">
              <IconChip name={String(channel.metadata.icon ?? '')} />
              <Stack gap={1}>
                <Typography variant="body-sm" tone="muted">{channel.metadata.label}</Typography>
                {#if channel.metadata.link}
                  <Link href={String(channel.metadata.link)} variant="standalone">{channel.metadata.value}</Link>
                {:else}
                  <Typography variant="body" weight="semibold">{channel.metadata.value}</Typography>
                {/if}
                {#if channel.metadata.valueSecondary}
                  <Typography variant="body-sm">{channel.metadata.valueSecondary}</Typography>
                {/if}
              </Stack>
            </Inline>
          </Card>
        {/each}
      </Grid>

      <Card>
        <Stack gap={4} align="center">
          {#if mainSection?.metadata.location}
            <Inline gap={2} align="center">
              <Icon name="map-pin" size={18} />
              <Typography variant="body">{mainSection.metadata.location}</Typography>
            </Inline>
          {/if}
          <Inline gap={6} wrap justify="center" align="center">
            {#each socials as social (social.id)}
              {@const external = social.id !== 'send'}
              <Link href={String(social.metadata.link)} {external} variant="standalone">
                <Inline gap={2} align="center" as="span">
                  <Icon name={toDsIconName(String(social.metadata.icon ?? ''))} size={18} />
                  {social.metadata.label}
                </Inline>
              </Link>
            {/each}
          </Inline>
        </Stack>
      </Card>
    </Stack>
  {/if}
</Section>
