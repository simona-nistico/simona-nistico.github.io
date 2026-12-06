export type Course = {
  name: string;
  degree: string;
  institution: string;
  role: 'Instructor' | 'Teaching Assistant';
  link?: string;
  academicYears: string[];
};

export type Supervision = {
  bachelor: string;
  master: string;
  phd: { name: string; topic?: string; years?: string }[];
};

const DIMES = 'DIMES, University of Calabria';

export const teaching: { courses: Course[]; supervision: Supervision } = {
  courses: [
    {
      name: 'Elements of Computational Mathematics',
      degree: 'BSc in Computer Engineering',
      institution: DIMES,
      role: 'Instructor',
      link: 'https://www.unical.it/storage/cds/47758/activities/203465/?lang=en',
      academicYears: ['2025–26', '2026–27'],
    },
    {
      name: 'Advanced Architecture of Processing and Programming Systems',
      degree: 'MSc in Computer Engineering',
      institution: DIMES,
      role: 'Teaching Assistant',
      link: 'https://www.unical.it/storage/cds/33547/activities/149891/',
      academicYears: ['2023–24', '2024–25'],
    },
    {
      name: 'Fundamentals of Programming I',
      degree: 'BSc in Computer Engineering',
      institution: DIMES,
      role: 'Teaching Assistant',
      link: 'https://www.unical.it/storage/cds/32349/activities/149743/',
      academicYears: ['2023–24', '2024–25'],
    },
    {
      name: 'Theoretical Computer Science',
      degree: 'MSc in Computer Engineering',
      institution: DIMES,
      role: 'Teaching Assistant',
      link: 'https://www.unical.it/storage/cds/18746/activities/119032/',
      academicYears: ['2023–24'],
    },
    {
      name: 'Logic Circuits and Computer Organization',
      degree: 'BSc in Computer Engineering',
      institution: DIMES,
      role: 'Teaching Assistant',
      link: 'https://www.unical.it/storage/cds/12325/activities/99128/',
      academicYears: ['2020–21', '2021–22', '2022–23'],
    },
  ],
  supervision: {
    bachelor: '10+',
    master: '8',
    phd: [{ name: 'Jamsher Bhanbhro', topic: 'Federated Learning' }],
  },
};
