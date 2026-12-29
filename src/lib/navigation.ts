import { navigate } from '@/lib/router';

const hasModifier = (event: MouseEvent) =>
  event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;

/** Same-origin path (not a fragment, not an external URL). */
export function isInternalPath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

/** Route an internal link click through the SPA router. */
export function handleInternalLinkClick(event: MouseEvent, href: string) {
  if (!isInternalPath(href)) return;
  if (event.defaultPrevented || event.button !== 0 || hasModifier(event)) return;

  event.preventDefault();
  navigate(href);
}

/**
 * Short readable label for an external URL: the host, plus the first path
 * segment when it is short (e.g. `github.com/rhanka`). Long paths are dropped
 * so labels never overflow a card.
 */
export function formatUrlLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const firstSegment = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return firstSegment && firstSegment.length <= 24 && !firstSegment.includes('.')
      ? `${host}/${firstSegment}`
      : host;
  } catch {
    return url;
  }
}
