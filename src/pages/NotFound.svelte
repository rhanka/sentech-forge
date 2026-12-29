<script lang="ts">
  import { Button, EmptyState, Hero } from '@sentropic/design-system-svelte';
  import heroImage from '@/assets/hero-tech.jpg';
  import { location, navigate } from '@/lib/router';
  import { applySeo } from '@/lib/seo';
  import { language, t } from '@/i18n/config';

  $: pathname = $location.pathname;
  $: if (pathname) {
    console.error('404 Error: User attempted to access non-existent route:', pathname);
  }

  $: locale = ($language === 'en' ? 'en' : 'fr') as 'fr' | 'en';
  $: title = t('notFound.title', locale === 'en' ? 'Page not found' : 'Page introuvable');
  $: message = t(
    'notFound.message',
    locale === 'en'
      ? "The page you're looking for does not exist. Return to the homepage or switch language."
      : "La page que vous recherchez n'existe pas. Retournez à l'accueil ou changez de langue."
  );
  $: homeLabel = t('notFound.home', locale === 'en' ? 'Back to home' : "Retour à l'accueil");
  $: homePath = locale === 'en' ? '/en/' : '/';
  $: description =
    locale === 'en'
      ? 'The requested page does not exist. Visit the home page or use the language switcher.'
      : "Cette page n'existe pas. Retournez à l'accueil ou utilisez le sélecteur de langue.";

  $: {
    applySeo({
      path: '/404',
      locale,
      title: `SENT-tech | ${title}`,
      description,
      noIndex: true,
      type: 'website',
    });
  }
</script>

<Hero size="compact" image={heroImage} contentWidth="md">
  <EmptyState {title} {message}>
    {#snippet action()}
      <Button type="button" variant="primary" onclick={() => navigate(homePath)}>
        {homeLabel}
      </Button>
    {/snippet}
  </EmptyState>
</Hero>
