import { afterNextRender, Component, inject } from '@angular/core'
import { Router, RouterOutlet } from '@angular/router'
import { ContentStore } from './core/content-store'
import { ThemeService } from './core/theme.service'
import { SiteHeader } from './shared/site-header'

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader],
  template: `
    <a class="skip" href="#main" (click)="$event.preventDefault(); main.focus()">Skip to content</a>
    <div class="wrap">
      <app-site-header />
      <main id="main" #main tabindex="-1"><router-outlet /></main>
    </div>
  `,
})
export class App {
  constructor() {
    const store = inject(ContentStore)
    const router = inject(Router)
    inject(ThemeService)
    afterNextRender(() => {
      if (router.url.startsWith('/admin') || location.pathname.startsWith('/admin')) { void store.start() }
      else { whenIdle(() => void store.start()) }
    })
  }
}

/** Runs after the page has loaded and the browser has nothing better to do. */
function whenIdle(run: () => void): void {
  const later = (): void => {
    if ('requestIdleCallback' in window) { requestIdleCallback(run, { timeout: 4000 }) }
    else { setTimeout(run, 1500) }
  }
  if (document.readyState === 'complete') { later() }
  else { addEventListener('load', later, { once: true }) }
}
