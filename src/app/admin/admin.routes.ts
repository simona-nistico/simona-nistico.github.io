import { Routes } from '@angular/router'
import { AuthGateway } from '../core/auth.service'
import { FirebaseAuth } from '../core/firebase-auth'
import { AdminShell } from './admin-shell'
import { adminGuard } from './admin.guard'
import { CollectionsPage } from './collections-page'
import { CONFIGS } from './configs'
import { Login } from './login'

export const adminRoutes: Routes = [{
  path: '',
  providers: [{ provide: AuthGateway, useClass: FirebaseAuth }],
  children: [
    { path: 'login', component: Login },
    {
      path: '',
      component: AdminShell,
      canActivateChild: [adminGuard],
      children: [
        { path: '', pathMatch: 'full', redirectTo: 'news' },
        { path: 'research', component: CollectionsPage, data: { title: 'Research', configs: [CONFIGS.research] } },
        { path: 'topics', component: CollectionsPage, data: { title: 'Topics', configs: [CONFIGS.topics] } },
        { path: 'news', component: CollectionsPage, data: { title: 'News', configs: [CONFIGS.news] } },
        { path: 'service', component: CollectionsPage, data: { title: 'Service', configs: [CONFIGS.workshops, CONFIGS.committees, CONFIGS.reviewing] } },
        { path: '**', redirectTo: 'news' },
      ],
    },
  ],
}]
