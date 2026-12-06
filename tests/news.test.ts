import { describe, expect, it } from 'vitest';
import { selectNews, formatNewsDate, newsFallback } from '../src/lib/news';

const entry = (day: string, draft = false) => ({ id: day, data: { date: new Date(day), draft } });

describe('selectNews', () => {
  const entries = ['2024-01-10', '2025-05-01', '2023-06-01', '2026-02-01', '2025-09-01', '2022-03-01'].map((d) => entry(d));
  entries.push(entry('2026-11-30', true));

  it('drops drafts, sorts newest first and keeps the limit', () => {
    const out = selectNews(entries, 5);
    expect(out).toHaveLength(5);
    expect(out[0].id).toBe('2026-02-01');
    expect(out.some((e) => e.data.draft)).toBe(false);
  });

  it('returns everything published without a limit', () => {
    expect(selectNews(entries)).toHaveLength(6);
  });

  it('returns an empty list for no entries', () => {
    expect(selectNews([], 5)).toEqual([]);
  });
});

describe('formatNewsDate', () => {
  it('shows month and year by default, or the year alone', () => {
    expect(formatNewsDate(new Date('2025-05-01'))).toBe('May 2025');
    expect(formatNewsDate(new Date('2025-09-01'))).toBe('Sep 2025');
    expect(formatNewsDate(new Date('2025-09-23'), 'year')).toBe('2025');
  });
});

describe('newsFallback (review finding I4)', () => {
  it('uses title and link when the entry has no body text', () => {
    expect(newsFallback({ title: 'Paper accepted', link: 'https://x.org' }, '  \n')).toEqual({ text: 'Paper accepted', link: 'https://x.org' });
    expect(newsFallback({ title: 'Paper accepted' }, undefined)).toEqual({ text: 'Paper accepted', link: undefined });
  });

  it('returns null when the body has text', () => {
    expect(newsFallback({ title: 'T' }, 'Some text.')).toBeNull();
  });
});
