/**
 * Embeddable views of the Dev-mtl keynote (dev-mtl-keynote-2026.sent-tech.ca).
 *
 * The catalog of `chapter/view` ids mirrors the keynote site's deck catalog
 * (`deck-catalog.js`, `window.DECK_CATALOG`); a `!vue` markdown block is
 * accepted only when its target is one of these ids.
 */

/** Chapter/view ids the keynote site can address with `?at=`. */
export const KEYNOTE_VIEWS: ReadonlySet<string> = new Set([
  'ouverture/conf',
  'ouverture/titre',
  'ouverture/qui',
  'bio/1994',
  'bio/2002',
  'bio/2008',
  'bio/2016',
  'bio/2022',
  'bio/2025',
  'bio/2026',
  'usine/y22',
  'usine/y25',
  'usine/y26',
  'usine/y27',
  'usine/brk',
  'usine/seg',
  'usine/small25',
  'usine/small26',
  'usine/small27',
  'usine/startup25',
  'usine/startup26',
  'usine/startup27',
  'usine/svc25',
  'usine/svc26',
  'usine/svc27',
  'usine/mfg25',
  'usine/mfg26',
  'usine/mfg27',
  'usine/mfg27b',
  'usine/mfg27c',
  'connaissance/inf',
  'connaissance/y26',
  'connaissance/bpmn',
  'connaissance/bpmn2',
  'connaissance/field',
  'connaissance/zones',
  'connaissance/people',
  'connaissance/scen',
  'connaissance/scenb',
  'connaissance/robots',
  'connaissance/collab',
  'connaissance/onto',
  'connaissance/layers',
  'connaissance/roles',
  'connaissance/fin',
  'decision/blind',
  'decision/decide',
  'decision/count',
  'decision/arch',
  'decision/spec',
  'decision/build',
  'delegation/frame',
  'delegation/graph',
  'delegation/two',
  'delegation/manage',
  'delegation/dry',
  'delegation/org',
  'journee/timeline',
  'journee/concepts',
  'journee/graph',
  'journee/founding',
  'journee/studies',
  'journee/people',
  'journee/bios',
  'journee/linkedin',
  'journee/companies',
  'journee/talks',
  'journee/agenda',
]);

const KEYNOTE_BASE_URL = 'https://dev-mtl-keynote-2026.sent-tech.ca/';

/** Whether the keynote site can open `view` (`chapter/view`). */
export function isKeynoteView(view: string): boolean {
  return KEYNOTE_VIEWS.has(view);
}

/**
 * Embed URL of one keynote view, with the article's language.
 *
 * `autoplay=0` stops the deck from starting narration after the first visitor
 * gesture (deck.js only auto-plays without it) and `sound=0` pins the
 * voice-off muted on load (it would otherwise default to on). An embedded
 * view therefore never plays sound on its own.
 */
export function keynoteEmbedUrl(view: string, lang: 'fr' | 'en'): string {
  return `${KEYNOTE_BASE_URL}?at=${view}&lang=${lang}&autoplay=0&sound=0`;
}
