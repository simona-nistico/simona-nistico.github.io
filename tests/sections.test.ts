import { describe, expect, it } from 'vitest';
import { serviceSections } from '../src/lib/service';
import { publishedTalks } from '../src/lib/talks';
import { service } from '../src/data/service';

describe('serviceSections', () => {
  it('drops sections without entries', () => {
    const sections = serviceSections({
      organization: [{ name: 'W', note: 'n', url: 'https://x.org', year: 2025 }],
      programCommittees: [],
      reviewer: [],
      editorial: [],
    });
    expect(sections.map((s) => s.id)).toEqual(['organization']);
  });

  it('keeps the three organised workshops from the legacy site', () => {
    const org = serviceSections(service).find((s) => s.id === 'organization');
    expect(org?.rows).toHaveLength(3);
    for (const r of org!.rows) expect(r.url).toMatch(/^https:\/\//);
  });
});

describe('publishedTalks', () => {
  it('drops drafts and sorts newest first', () => {
    const talks = publishedTalks([
      { title: 'a', event: 'E', date: new Date('2024-05-01'), draft: false },
      { title: 'b', event: 'E', date: new Date('2025-03-01'), draft: false },
      { title: 'c', event: 'E', date: new Date('2026-01-01'), draft: true },
    ]);
    expect(talks.map((t) => t.title)).toEqual(['b', 'a']);
  });
});
