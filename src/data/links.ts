import { profile } from './profile';

export type ProfileLink = { id: string; label: string; href: string; icon: string };

/** Profile links shown in the sidebar, drawer and mobile home, in display order. */
export const profileLinks: ProfileLink[] = [
  { id: 'scholar', label: 'Scholar', href: profile.links.scholar, icon: 'school' },
  { id: 'orcid', label: 'ORCID', href: profile.links.orcid, icon: 'orcid' },
  { id: 'dblp', label: 'DBLP', href: profile.links.dblp, icon: 'dblp' },
  { id: 'scopus', label: 'Scopus', href: profile.links.scopus, icon: 'scopus' },
  { id: 'github', label: 'GitHub', href: profile.links.github, icon: 'code' },
  { id: 'linkedin', label: 'LinkedIn', href: profile.links.linkedin, icon: 'work' },
];

export const CV_PATH = '/cv/Nistico_CV.pdf';
