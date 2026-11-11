<script lang="ts">
  import {
    Badge,
    Card,
    EmptyState,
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
  import { loadBlogContent, type BlogPostItem, type Locale } from '@/lib/content';
  import { formatDate, isDraft } from '@/lib/dates';
  import { parseInline, segmentsToText } from '@/lib/markdown';
  import { handleInternalLinkClick } from '@/lib/navigation';

  const currentLanguage = $derived(($language === 'en' ? 'en' : 'fr') as Locale);
  let posts = $state<BlogPostItem[]>([]);
  let loading = $state(true);

  $effect(() => {
    const locale = currentLanguage;
    let cancelled = false;
    loading = true;

    loadBlogContent(locale)
      .then((items) => {
        if (!cancelled) posts = items;
      })
      .catch((error) => {
        console.error('Error loading blog content:', error);
        if (!cancelled) posts = [];
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  function postHref(post: BlogPostItem): string {
    if (post.url && post.url !== '#') return post.url;
    return currentLanguage === 'en' ? `/en/blog/${post.id}` : `/blog/${post.id}`;
  }
</script>

<Section id="blog" tone="subtle" title={$translate('blog.title')} lead={$translate('blog.subtitle')}>
  {#if loading}
    <Stack align="center"><LoadingState label={$translate('common.loading')} /></Stack>
  {:else if posts.length === 0}
    <EmptyState title={$translate('blog.empty')} />
  {:else}
    <Grid minItemWidth="20rem" gap={8}>
      {#each posts as post (post.id)}
        {@const href = postHref(post)}
        {@const external = href.startsWith('http')}
        <Card>
          <Stack gap={4}>
            <IconChip name={post.icon || 'newspaper'} />
            <Inline gap={4} wrap align="center">
              <Inline gap={1} align="center" as="span">
                <Icon name="calendar" size={16} />
                <Typography variant="body-sm" tone="muted" as="span">
                  {post.date ? formatDate(post.date, currentLanguage) : $translate('blog.soon')}
                </Typography>
              </Inline>
              {#if post.readTime}
                <Inline gap={1} align="center" as="span">
                  <Icon name="clock" size={16} />
                  <Typography variant="body-sm" tone="muted" as="span">{post.readTime}</Typography>
                </Inline>
              {/if}
              {#if isDraft(post)}
                <Badge>{$translate('blog.draft')}</Badge>
              {/if}
            </Inline>
            <Typography variant="h3">{post.title}</Typography>
            <Typography variant="body-sm" tone="muted">{segmentsToText(parseInline(post.description ?? ''))}</Typography>
            <Link
              {href}
              {external}
              variant="standalone"
              onclick={external ? undefined : (event) => handleInternalLinkClick(event, href)}
            >
              <Inline gap={2} align="center" as="span">
                {$translate('blog.readArticle')}
                <Icon name="arrow-up-right" size={16} />
              </Inline>
            </Link>
          </Stack>
        </Card>
      {/each}
    </Grid>
  {/if}
</Section>
