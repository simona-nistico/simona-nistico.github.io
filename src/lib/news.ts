export type DatePrecision = 'month' | 'year';

export type NewsEntry = { data: { date: Date; draft: boolean } };

/** Published entries (no drafts), newest first, cut to `limit` when given. */
export function selectNews<T extends NewsEntry>(entries: T[], limit?: number): T[] {
  const sorted = entries.filter((e) => !e.data.draft).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return limit === undefined ? sorted : sorted.slice(0, limit);
}

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatNewsDate(date: Date, precision: DatePrecision = 'month'): string {
  return precision === 'year' ? String(date.getUTCFullYear()) : monthYear.format(date);
}

/** Text to show for an entry without Markdown body: its title, linked when `link` is set. */
export function newsFallback(
  data: { title: string; link?: string },
  body: string | undefined,
): { text: string; link?: string } | null {
  if (body && body.trim()) return null;
  return { text: data.title, link: data.link };
}
