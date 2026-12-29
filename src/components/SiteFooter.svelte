<script lang="ts">
  import { Footer, Stack, Typography } from '@sentropic/design-system-svelte';
  import { translate } from '@/i18n/config';
</script>

<Footer label={$translate('footer.label')} copyright={`${$translate('footer.rights')} · ${$translate('footer.location')}`}>
  {#snippet brand()}
    <Stack gap={1}>
      <Typography variant="h4" as="p">SENT-tech</Typography>
      <Typography variant="body-sm" tone="muted">{$translate('footer.tagline')}</Typography>
    </Stack>
  {/snippet}
</Footer>
