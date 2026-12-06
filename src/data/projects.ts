export type Project = {
  title: string;
  acronym?: string;
  funder?: string;
  unit?: string;
  role?: string;
  workPackages?: string[];
  period?: string;
  url?: string;
  related?: string;
  status: 'ongoing' | 'past';
};

/** Role, work packages and period of FAIR: to be filled in by Simona. */
export const projects: Project[] = [
  {
    title: 'FAIR – Future Artificial Intelligence Research',
    acronym: 'FAIR',
    unit: 'Spoke 9 – Green-Aware AI',
    url: 'https://fondazione-fair.it/',
    related: 'Green federated learning, Green-Aware 2025 workshop',
    status: 'ongoing',
  },
];
