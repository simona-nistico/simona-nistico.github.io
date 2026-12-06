import { describe, expect, it } from 'vitest';
import { profile } from '../src/data/profile';

describe('profile', () => {
  it('has every profile link as a valid https URL', () => {
    const links = Object.values(profile.links);
    expect(links).toHaveLength(7);
    for (const link of links) {
      const url = new URL(link);
      expect(url.protocol).toBe('https:');
    }
  });

  it('spells the name with a precomposed ò', () => {
    expect(profile.name).toBe('Simona Nisticò');
    expect(profile.name.normalize('NFC')).toBe(profile.name);
  });
});
