export type Profile = {
  name: string;
  honorific: 'PhD';
  jobTitle: string;
  affiliation: { name: string; department: string; url: string };
  lab: string;
  email: string;
  image: string;
  researchStatement: string;
  links: {
    scholar: string;
    orcid: string;
    dblp: string;
    scopus: string;
    github: string;
    linkedin: string;
    dimes: string;
  };
};

export const profile: Profile = {
  name: 'Simona Nisticò',
  honorific: 'PhD',
  jobTitle: 'Post-doctoral Researcher',
  affiliation: {
    name: 'University of Calabria',
    department: 'DIMES',
    url: 'https://www.dimes.unical.it/',
  },
  lab: 'AIDA Lab',
  email: 'simona.nistico@dimes.unical.it',
  image: '/img/avatar.jpg',
  researchStatement:
    'My work focuses on explainability, anomaly understanding, privacy-preserving learning, and selected deep-learning applications, with the goal of making machine learning systems more transparent and reliable.',
  links: {
    scholar: 'https://scholar.google.com/citations?user=-tgD5i8AAAAJ&hl=en',
    orcid: 'https://orcid.org/0000-0002-7386-2512',
    dblp: 'https://dblp.org/pid/240/9394.html',
    scopus: 'https://www.scopus.com/authid/detail.uri?authorId=57208836255',
    github: 'https://github.com/simona-nistico',
    linkedin: 'https://www.linkedin.com/in/simona-nistic%C3%B2-950314176/',
    dimes: 'https://people.dimes.unical.it/simonanistico',
  },
};
