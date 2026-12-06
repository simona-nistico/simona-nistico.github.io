import { Gtag } from 'angular-gtag';
import { Component, OnInit } from '@angular/core';

export interface ThesisSupervision {
  phdStudents?: { name: string; topic?: string; years?: string }[];
  summary: string;
};


export interface TeachingPageComponent{
  supervision: ThesisSupervision;
}

type RoleLabel = 'T' | 'TA';


type Course = {
  name: string;
  degree: string;
  institution: string;
  role: RoleLabel;
  clink: string;
  academicYears: string[]; // e.g. ["2024–2025", "2023–2024"]
};

@Component({
  selector: 'app-teaching',
  templateUrl: './teaching.component.html',
  styleUrls: ['./teaching.component.scss']
})
export class TeachingComponent implements OnInit {

  constructor(private gtag: Gtag) {
    this.gtag.event('screen_view', {
      'app_name': 'simona-nistico',
      'screen_name': 'Teaching'
    });
  }

  ngOnInit(): void {
  }
  

  teaching: TeachingPageComponent = {
    supervision: {
    // Add specific PhD students here if you want (optional)
    phdStudents: [
      // { name: 'Student Name', topic: 'Topic', years: '2025–present' },
      {
        name: 'Jamsher Bhanbhro',
        topic: 'Federated Learning',
      }
    ],
    summary:'I am co-supervising the following PhD students:',
    }
  };

  courses: Course[] = [
    {
      name: 'Elements of Computational Mathematics',
      degree: 'BSc in Computer Engineering',
      institution: 'DIMES, University of Calabria',
      role: 'T',
      clink: 'https://www.unical.it/storage/cds/47758/activities/203465/?lang=en',
      academicYears: ['2025–2026'],
    },
    {
      name: 'Advanced Architecture of Processing and Programming Systems',
      degree: 'MSc in Computer Engineering',
      institution: 'DIMES, University of Calabria',
      role: 'TA',
      clink: 'https://www.unical.it/storage/cds/33547/activities/149891/',
      academicYears: ['2024–2025', '2023–2024'],
    },
    {
      name: 'Fundamentals of Programming I',
      degree: 'BSc in Computer Engineering',
      institution: 'DIMES, University of Calabria',
      role: 'TA',
      clink: 'https://www.unical.it/storage/cds/32349/activities/149743/',
      academicYears: ['2024–2025', '2023–2024'],
    },
    {
      name: 'Theoretical Computer Science',
      degree: 'MSc in Computer Engineering',
      institution: 'DIMES, University of Calabria',
      role: 'TA',
      clink: 'https://www.unical.it/storage/cds/18746/activities/119032/',
      academicYears: ['2023–2024'],
    },
    {
      name: 'Logic Circuits and Computer Organization',
      degree: 'BSc in Computer Engineering',
      institution: 'DIMES, University of Calabria',
      role: 'TA',
      clink: 'https://www.unical.it/storage/cds/12325/activities/99128/',
      academicYears: ['2022–2023', '2021–2022', '2020–2021'],
    },
  ];

  get academicYears(): string[] {
    // Unique, sorted (descending)
    const years = Array.from(new Set(this.courses.flatMap((c) => c.academicYears)));
    return years.sort((a, b) => (a < b ? 1 : -1));
  }

  coursesForYear(year: string): Course[] {
    return this.courses
      .filter((c) => c.academicYears.includes(year))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

}
