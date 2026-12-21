import { Routes } from '@angular/router'
import { Home } from './pages/home/home'

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  { path: 'publications', loadComponent: () => import('./pages/publications/publications').then(m => m.Publications) },
  { path: 'service', loadComponent: () => import('./pages/service/service').then(m => m.Service) },
  { path: 'teaching', loadComponent: () => import('./pages/teaching/teaching').then(m => m.Teaching) },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then(m => m.adminRoutes) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound) },
]
