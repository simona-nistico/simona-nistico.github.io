export type Service = {
  organization: { name: string; note?: string; url?: string; urlLabel?: string; year: number }[];
  programCommittees: { name: string; year: number }[];
  reviewer: { venue: string; publisher?: string; since?: string }[];
  editorial: { role: string; venue: string; since: string }[];
};

/** Program committees, reviewing and editorial roles: to be filled in by Simona. */
export const service: Service = {
  organization: [
    {
      name: '2nd Workshop on Green-Aware Artificial Intelligence (Green-Aware 2025)',
      note: 'Co-located with ECAI 2025',
      url: 'https://green-aware2025.web.app/',
      year: 2025,
    },
    {
      name: '1st Workshop on Cooperative AI Models and Applications (CAIMA 2025)',
      note: 'Co-located with ADBIS 2025',
      url: 'https://events.dimes.unical.it/caima-2025/',
      year: 2025,
    },
    {
      name: '2nd FAIR Spoke Workshop, Spoke 9 – Green-Aware AI',
      note: 'Rende, 24–25 March 2025',
      url: 'https://fondazione-fair.it/wp-content/uploads/2025/03/Fair-workshop-spoke-9-programma.pdf',
      urlLabel: 'Programme',
      year: 2025,
    },
  ],
  programCommittees: [],
  reviewer: [],
  editorial: [],
};
