import { ICON_NAMES, type IconName } from '@sentropic/design-system-svelte';

const FALLBACK_ICON: IconName = 'circle-dashed';
const KNOWN_ICONS = new Set<string>(ICON_NAMES);

/**
 * Convert a content icon name (PascalCase lucide name such as `Building2`,
 * `FlaskConical` or `AlertTriangle`, or an already kebab-cased name) to its
 * kebab-case form (`building-2`, `flask-conical`, `alert-triangle`).
 */
export function toKebabIconName(rawName: string | undefined | null): string {
  if (!rawName) return '';

  return String(rawName)
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])([0-9])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/** Resolve a content icon name to a DS `Icon` name, with a neutral fallback. */
export function toDsIconName(rawName: string | undefined | null): IconName {
  const kebab = toKebabIconName(rawName);
  return KNOWN_ICONS.has(kebab) ? (kebab as IconName) : FALLBACK_ICON;
}
