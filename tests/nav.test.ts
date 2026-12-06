import { describe, expect, it } from 'vitest';
import { currentNavId, nav } from '../src/data/nav';

describe('currentNavId', () => {
  it('marks home only on the root path', () => {
    expect(currentNavId('/')).toBe('home');
    expect(currentNavId('/404')).toBeUndefined();
  });

  it('matches section pages with and without trailing slash', () => {
    expect(currentNavId('/teaching')).toBe('teaching');
    expect(currentNavId('/teaching/')).toBe('teaching');
    expect(currentNavId('/publications/')).toBe('publications');
  });

  it('keeps five entries in the mobile bottom bar', () => {
    expect(nav.filter((item) => item.bottom)).toHaveLength(5);
  });
});
