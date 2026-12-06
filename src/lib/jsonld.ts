import type { Profile } from '../data/profile';

/** schema.org Person for the home page. */
export function buildPersonJsonLd(p: Profile, siteUrl: string): Record<string, unknown> {
  const site = siteUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    honorificSuffix: p.honorific,
    jobTitle: p.jobTitle,
    email: `mailto:${p.email}`,
    url: `${site}/`,
    image: new URL(p.image, `${site}/`).href,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: p.affiliation.name,
      department: { '@type': 'Organization', name: p.affiliation.department },
      url: p.affiliation.url,
    },
    sameAs: Object.values(p.links),
  };
}
