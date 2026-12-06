import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponentComponent } from './pages/home-component/home-component.component';
import { PublicationsComponent } from './pages/publications/publications.component';
import { ResearchComponent } from './pages/research/research.component';
import { AccservicesComponent } from './pages/accservices/accservices.component';
import { TeachingComponent } from './pages/teaching/teaching.component';

const routes: Routes = [
  { path: 'home', component: HomeComponentComponent, title: 'Home | Simona Nisticò',},
  { path: 'publications', component: PublicationsComponent, title: 'Publications | Simona Nisticò',},
  { path: 'research', component: ResearchComponent, title: 'Research | Simona Nisticò',},
  { path: 'service', component:AccservicesComponent, title: 'Services | Simona Nisticò',},
  { path: 'teaching', component:TeachingComponent, title: 'Teaching | Simona Nisticò',},
  // Test
  { path: '', redirectTo: 'home', pathMatch: 'full',},
  // Deploy
  //{ path: '/', redirectTo: 'home', pathMatch: 'full',},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
