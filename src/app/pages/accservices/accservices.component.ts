import { Component, OnInit } from '@angular/core';

export interface sciEvent{
  name: string,
  website: string
}

@Component({
  selector: 'app-accservices',
  templateUrl: './accservices.component.html',
  styleUrls: ['./accservices.component.scss']
})
export class AccservicesComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  sciEvents: sciEvent[] =[
    {
      name: '2nd Workshop on Green-Aware Artificial Intelligence (Green-Aware2025), co-located with ECAI 2025 Conference',
      website: 'https://green-aware2025.web.app/'
    },
    {
      name: '1st Workshop on Cooperative AI Models and Applications (CAIMA2025), co-located with ADBIS 2025 Conference',
      website: 'https://events.dimes.unical.it/caima-2025/'
    },
    {
      name: '2nd FAIR Spoke Workshop, Spoke 9 – Green-Aware AI, Rende 24-25 March 2025',
      website: 'https://fondazione-fair.it/wp-content/uploads/2025/03/Fair-workshop-spoke-9-programma.pdf'
    }
  ]

}
