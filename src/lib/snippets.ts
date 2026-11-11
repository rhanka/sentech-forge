import type { Snippet } from 'svelte';

/**
 * Bind an argument to a one-parameter snippet so it can be handed to a DS
 * component that renders argument-less snippets (e.g. `UnorderedList` items).
 * Svelte snippets are functions `(anchor, ...argGetters)`; this forwards the
 * anchor and supplies the argument getter.
 */
export function bindSnippet<T>(snippet: (arg: T) => unknown, value: T): Snippet {
  const bound = (anchor: unknown) =>
    (snippet as unknown as (anchor: unknown, arg: () => T) => void)(anchor, () => value);
  return bound as unknown as Snippet;
}
