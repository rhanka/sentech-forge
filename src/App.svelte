<script lang="ts">
  import { AppShell, Stack, type SiteConfig } from '@sentropic/design-system-svelte';
  import { location } from '@/lib/router';
  import Index from '@/pages/Index.svelte';
  import NotFound from '@/pages/NotFound.svelte';
  import BlogPost from '@/pages/BlogPost.svelte';
  import SiteFooter from '@/components/SiteFooter.svelte';
  import { language, syncLanguageFromPath, t } from '@/i18n/config';
  import { applySeo } from '@/lib/seo';
  import { navigate } from '@/lib/router';

  function isEnglishPath(pathname: string): boolean {
    return pathname === '/en' || pathname === '/en/' || pathname.startsWith('/en/');
  }

  function isFrenchPath(pathname: string): boolean {
    return pathname === '/fr' || pathname === '/fr/' || pathname.startsWith('/fr/');
  }

  function redirectFromFrenchPrefix(pathname: string, search: string, hash: string) {
    if (!isFrenchPath(pathname)) return;

    const nextPath = pathname.replace(/^\/fr(?=\/|$)/, '') || '/';
    const nextLocation = `${nextPath}${search}${hash}`;
    const currentLocation = `${pathname}${search}${hash}`;

    if (nextLocation !== currentLocation) {
      navigate(nextLocation, true);
    }
  }

  function convertPathToLanguage(pathname: string, languageRoute: 'fr' | 'en'): string {
    const normalizedPath = pathname || '/';

    if (languageRoute === 'en') {
      if (isEnglishPath(normalizedPath)) return normalizedPath;
      if (normalizedPath === '/' || normalizedPath === '') return '/en/';
      if (isFrenchPath(normalizedPath)) {
        if (normalizedPath === '/fr' || normalizedPath === '/fr/') return '/en/';
        return normalizedPath.replace(/^\/fr(?=\/|$)/, '/en');
      }

      return `/en${normalizedPath}`;
    }

    if (isFrenchPath(normalizedPath)) return normalizedPath;
    if (isEnglishPath(normalizedPath)) {
      const withoutEnglish = normalizedPath.replace(/^\/en(?=\/|$)/, '') || '/';
      return withoutEnglish === '' ? '/' : withoutEnglish;
    }

    return normalizedPath;
  }

  function redirectFromLanguageQuery(pathname: string, search: string, hash: string) {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(search);
    const requestedLang = params.get('lang');
    if (requestedLang !== 'en' && requestedLang !== 'fr') return;

    params.delete('lang');
    const nextSearch = params.toString();
    const query = nextSearch ? `?${nextSearch}` : '';
    const nextPath = convertPathToLanguage(pathname, requestedLang);
    const nextLocation = `${nextPath}${query}${hash}`;
    const currentLocation = `${pathname}${search}${hash}`;

    if (nextLocation !== currentLocation) {
      navigate(nextLocation, true);
    }
  }

  let pathname = '/';
  let slug: string | null = null;

  let rawPathname = '/';
  let rawSearch = '';
  let rawHash = '';

  $: rawPathname = $location.pathname || '/';
  $: rawSearch = $location.search || '';
  $: rawHash = $location.hash || '';
  $: void syncLanguageFromPath(rawPathname);
  $: if (typeof window !== 'undefined') {
    redirectFromFrenchPrefix(rawPathname, rawSearch, rawHash);
    redirectFromLanguageQuery(rawPathname, rawSearch, rawHash);
  }

  $: {
    const normalizedPathname =
      rawPathname.replace(/^\/en(?=\/|$)/, '').replace(/^\/fr(?=\/|$)/, '') || '/';
    pathname = normalizedPathname === '' ? '/' : normalizedPathname;
    pathname = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;

    const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/);
    slug = blogMatch ? decodeURIComponent(blogMatch[1]) : null;

  }

  function changeLanguage(code: string) {
    if (code !== 'fr' && code !== 'en') return;
    const nextPath = convertPathToLanguage(rawPathname, code);
    const currentPath = rawPathname || '/';
    if (nextPath !== currentPath) {
      navigate(`${nextPath}${rawSearch}${rawHash}`);
    }
  }

  let siteConfig: SiteConfig;

  $: {
    void $language;
    const currentLocale: 'fr' | 'en' = isEnglishPath(rawPathname) ? 'en' : 'fr';
    const homePath = currentLocale === 'en' ? '/en/' : '/';
    const sectionLinks: Array<[string, string]> = [
      ['offers', 'nav.offers'],
      ['cases', 'nav.cases'],
      ['solutions', 'nav.solutions'],
      ['about', 'nav.about'],
      ['blog', 'nav.blog'],
      ['contact', 'nav.contact'],
    ];

    siteConfig = {
      schemaVersion: 1,
      brand: { name: 'SENT-tech', logoSrc: '/SENT-logo.png', href: homePath, label: 'SENT-tech' },
      nav: sectionLinks.map(([id, key]) => ({ label: t(key), href: `${homePath}#${id}` })),
      navLabel: t('header.navigation'),
      theming: { themes: [], theme: 'forge' },
      locale: {
        current: currentLocale,
        available: [
          { code: 'fr', label: 'FR' },
          { code: 'en', label: 'EN' },
        ],
        mode: 'callback',
        onChange: changeLanguage,
        label: t('header.language'),
      },
      headerBackground: { mode: 'hero-transparent' },
      mobileMenu: { enabled: true, label: t('header.menu'), title: t('header.menu') },
    };
  }

  $: {
    const routeLocale: 'fr' | 'en' = isEnglishPath(rawPathname) ? 'en' : 'fr';

    const isBlogPage = slug !== null;
    const baseTitle = isBlogPage
      ? `SENT-tech | Blog ${slug ? `- ${slug}` : ''}`
      : `SENT-tech | ${routeLocale === 'en' ? 'Expert IT, Data & IA' : 'Expert IT, Data & IA'}`;
    const description =
      routeLocale === 'en'
        ? 'Expert IT, data and AI consulting: practical strategy, architecture, software development and innovation for ambitious teams.'
        : 'Conseil IT, données et IA: stratégie, architecture, développement, gouvernance et innovation pour entreprises ambitieuses.';

    applySeo({
      path: routeLocale === 'en' ? `/en${pathname}` : pathname,
      locale: routeLocale,
      title: baseTitle,
      description,
      type: isBlogPage ? 'article' : 'website',
      noIndex: false,
    });
  }
</script>

<AppShell variant="site" config={siteConfig} />

<Stack as="main" id="main" gap={0}>
  {#if pathname === '/' || pathname === '/blog'}
    <Index />
  {:else if slug}
    <BlogPost {slug} />
  {:else}
    <NotFound />
  {/if}
</Stack>

<SiteFooter />
