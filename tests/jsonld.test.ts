import { describe, expect, it } from 'vitest';
import { buildPersonJsonLd } from '../src/lib/jsonld';
import { profile } from '../src/data/profile';

const SITE = 'https://simona-nistico.github.io';

describe('buildPersonJsonLd', () => {
  const ld = buildPersonJsonLd(profile, SITE);

  it('describes a schema.org Person', () => {
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('Person');
    expect(ld.name).toBe('Simona Nisticò');
    expect(ld.jobTitle).toBe('Post-doctoral Researcher');
  });

  it('names the University of Calabria as affiliation', () => {
    const aff = ld.affiliation as Record<string, unknown>;
    expect(aff['@type']).toBe('CollegeOrUniversity');
    expect(aff.name).toBe('University of Calabria');
  });

  it('uses absolute URLs for the site and the image', () => {
    expect(ld.url).toBe('https://simona-nistico.github.io/');
    expect(ld.image).toBe('https://simona-nistico.github.io/img/avatar.jpg');
  });

  it('lists exactly the seven profile links in sameAs', () => {
    expect(ld.sameAs).toEqual(Object.values(profile.links));
    expect(ld.sameAs).toHaveLength(7);
  });
});
