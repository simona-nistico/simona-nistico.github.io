import { Routes } from '@angular/router'

export const routes: Routes = [
  // Loaded apart like the other pages: starting the app and showing the page stay two short tasks, not one long one.
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home').then(m => m.Home) },
  { path: 'publications', loadComponent: () => import('./pages/publications/publications').then(m => m.Publications) },
  { path: 'service', loadComponent: () => import('./pages/service/service').then(m => m.Service) },
  { path: 'teaching', loadComponent: () => import('./pages/teaching/teaching').then(m => m.Teaching) },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then(m => m.adminRoutes) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound) },
]
