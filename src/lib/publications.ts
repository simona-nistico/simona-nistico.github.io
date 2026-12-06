import type { Publication } from './bibtex';

/** Publications flagged `featured`, or the five most recent if none is flagged. */
export function selectFeatured(pubs: Publication[]): Publication[] {
  const featured = pubs.filter((p) => p.featured);
  if (featured.length > 0) return featured;
  return [...pubs].sort((a, b) => b.year - a.year).slice(0, 5);
}
