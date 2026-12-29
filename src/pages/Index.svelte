<script lang="ts">
  import { onDestroy } from 'svelte';
  import HomeHero from '@/components/HomeHero.svelte';
  import Offers from '@/components/Offers.svelte';
  import Cases from '@/components/Cases.svelte';
  import Solutions from '@/components/Solutions.svelte';
  import About from '@/components/About.svelte';
  import Blog from '@/components/Blog.svelte';
  import Contact from '@/components/Contact.svelte';
  import { location } from '@/lib/router';

  // Height of the fixed site header (AppShell `hero-transparent`, 5rem).
  const HEADER_OFFSET = 80;
  // Sections load their content asynchronously: wait up to ~2 s for the target.
  const MAX_FRAMES = 120;

  let rafId: number | undefined;
  let isFirstScroll = true;
  let realignTimer: number | undefined;

  $: hash = $location.hash;
  $: if (hash) scheduleHashScroll(decodeURIComponent(hash.replace('#', '')));

  function scheduleHashScroll(targetId: string) {
    if (typeof window === 'undefined' || !targetId) return;
    if (rafId !== undefined) cancelAnimationFrame(rafId);

    let frames = 0;
    const attempt = () => {
      const element = document.getElementById(targetId);
      if (!element && frames < MAX_FRAMES) {
        frames += 1;
        rafId = requestAnimationFrame(attempt);
        return;
      }

      rafId = undefined;
      if (!element) return;

      const top = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(top, 0), behavior: isFirstScroll ? 'auto' : 'smooth' });

      if (isFirstScroll) {
        // On a deep link, sections above the target may still be loading:
        // realign once their content has settled.
        isFirstScroll = false;
        realignTimer = window.setTimeout(() => {
          const settled = document.getElementById(targetId);
          if (!settled) return;
          const settledTop = settled.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
          window.scrollTo({ top: Math.max(settledTop, 0), behavior: 'auto' });
        }, 500);
      }
    };

    rafId = requestAnimationFrame(attempt);
  }

  onDestroy(() => {
    if (rafId !== undefined) cancelAnimationFrame(rafId);
    if (realignTimer !== undefined) clearTimeout(realignTimer);
  });
</script>

<HomeHero />
<Offers />
<Cases />
<Solutions />
<About />
<Blog />
<Contact />
