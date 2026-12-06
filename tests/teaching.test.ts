import { describe, expect, it } from 'vitest';
import { teaching } from '../src/data/teaching';

describe('teaching data', () => {
  it('lists Elements of Computational Mathematics as the only instructor course', () => {
    const instructor = teaching.courses.filter((c) => c.role === 'Instructor');
    expect(instructor.map((c) => c.name)).toEqual(['Elements of Computational Mathematics']);
    expect(instructor[0].academicYears).toEqual(['2025–26', '2026–27']);
  });

  it('keeps Theoretical Computer Science as teaching assistant only, 2023–24', () => {
    const tcs = teaching.courses.find((c) => c.name === 'Theoretical Computer Science');
    expect(tcs?.role).toBe('Teaching Assistant');
    expect(tcs?.academicYears).toEqual(['2023–24']);
  });

  it('reports thesis supervision from the report (C3)', () => {
    expect(teaching.supervision.bachelor).toBe('10+');
    expect(teaching.supervision.master).toBe('8');
    expect(teaching.supervision.phd).toEqual([{ name: 'Jamsher Bhanbhro', topic: 'Federated Learning' }]);
  });

  it('uses https course links', () => {
    for (const c of teaching.courses) if (c.link) expect(c.link).toMatch(/^https:\/\//);
  });
});
