function parseDate(rawDate: string) {
  const isoDateMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateMatch) {
    const [, year, month, day] = isoDateMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  return new Date(rawDate);
}

export function formatDate(rawDate: string, locale: string) {
  const parsedDate = parseDate(rawDate);
  if (Number.isNaN(parsedDate.getTime())) return rawDate;

  const formatLocale = locale === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.DateTimeFormat(formatLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsedDate);
}

export function isDraft(value: { draft?: boolean; tags?: string[] }) {
  if (value.draft) return true;
  return Array.isArray(value.tags) && value.tags.some((tag) => tag.toLowerCase() === 'draft');
}
