import { Routes } from '@angular/router'
import { AuthGateway } from '../core/auth.service'
import { FirebaseAuth } from '../core/firebase-auth'
import { AdminShell } from './admin-shell'
import { adminGuard } from './admin.guard'
import { CollectionsPage } from './collections-page'
import { CONFIGS } from './configs'
import { MetricsView, ProfileView, TeachingView } from './document-pages'
import { Login } from './login'
import { PublicationsView } from './publications-view'
import { ThemeView } from './theme-view'
import { unsavedGuard } from './unsaved'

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
        { path: '', pathMatch: 'full', redirectTo: 'profile' },
        { path: 'profile', component: ProfileView, canDeactivate: [unsavedGuard] },
        { path: 'publications', component: PublicationsView, canDeactivate: [unsavedGuard] },
        { path: 'teaching', component: TeachingView, canDeactivate: [unsavedGuard] },
        { path: 'metrics', component: MetricsView, canDeactivate: [unsavedGuard] },
        { path: 'theme', component: ThemeView, canDeactivate: [unsavedGuard] },
        { path: 'research', component: CollectionsPage, canDeactivate: [unsavedGuard], data: { title: 'Research', configs: [CONFIGS.research] } },
        { path: 'topics', component: CollectionsPage, canDeactivate: [unsavedGuard], data: { title: 'Topics', configs: [CONFIGS.topics] } },
        { path: 'news', component: CollectionsPage, canDeactivate: [unsavedGuard], data: { title: 'News', configs: [CONFIGS.news] } },
        { path: 'service', component: CollectionsPage, canDeactivate: [unsavedGuard], data: { title: 'Service', configs: [CONFIGS.workshops, CONFIGS.committees, CONFIGS.reviewing] } },
        { path: '**', redirectTo: 'profile' },
      ],
    },
  ],
}]
