import { describe, expect, it } from 'vitest';
import { selectFeatured } from '../src/lib/publications';
import type { Publication } from '../src/lib/bibtex';

const pub = (key: string, year: number, featured = false): Publication => ({
  key, title: key, authors: ['S. Nisticò'], venue: 'V', year, type: 'Journal', featured, bibtex: '',
});

describe('selectFeatured', () => {
  it('returns featured publications in their given order', () => {
    const pubs = [pub('a', 2025), pub('b', 2025, true), pub('c', 2024, true)];
    expect(selectFeatured(pubs).map((p) => p.key)).toEqual(['b', 'c']);
  });

  it('falls back to the five most recent when none is featured', () => {
    const pubs = [2019, 2025, 2021, 2024, 2023, 2022].map((y) => pub(`p${y}`, y));
    expect(selectFeatured(pubs).map((p) => p.year)).toEqual([2025, 2024, 2023, 2022, 2021]);
  });
});

describe('research themes', () => {
  it('link only to publications that exist', async () => {
    const { researchThemes } = await import('../src/data/research');
    const { publications } = await import('../src/data/publications');
    const keys = new Set(publications.map((p) => p.key));
    const linked = researchThemes.flatMap((t) => t.topics).flatMap((t) => (t.paper ? [t.paper.key] : []));
    expect(linked.length).toBeGreaterThan(0);
    for (const k of linked) expect(keys).toContain(k);
  });
});
