import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideClientHydration, withEventReplay } from '@angular/platform-browser'
import { provideRouter, withInMemoryScrolling } from '@angular/router'
import { routes } from './app.routes'
import { ContentGateway } from './core/content-gateway'
import { FirebaseGateway } from './core/firebase-gateway'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })),
    { provide: ContentGateway, useClass: FirebaseGateway },
    provideClientHydration(withEventReplay()),
  ],
}
