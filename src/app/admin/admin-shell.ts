import { Component, DestroyRef, effect, inject, InjectionToken, signal } from '@angular/core'
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router'
import { AuthGateway } from '../core/auth.service'
import { ContentStore } from '../core/content-store'
import { SeoService } from '../core/seo.service'
import { UnsavedChanges } from './unsaved'

/** Milliseconds before saying that the content is not arriving: the database client itself retries in silence. */
export const LOADING_PATIENCE = new InjectionToken('LOADING_PATIENCE', { providedIn: 'root', factory: () => 15_000 })

const PAGES = ['profile', 'research', 'publications', 'topics', 'news', 'service', 'teaching', 'metrics', 'theme']

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header>
      <p class="h3">Edit the site</p>
      <div class="actions">
        <a class="btn" routerLink="/">View the site</a>
        <button type="button" class="btn" (click)="signOut()">Sign out</button>
      </div>
    </header>
    <nav aria-label="Sections">
      @for (p of pages; track p) {
        <a [routerLink]="'/admin/' + p" routerLinkActive ariaCurrentWhenActive="page">{{ p[0].toUpperCase() + p.slice(1) }}</a>
      }
    </nav>
    @if (store.live() === 'error') {
      <p role="alert">The connection to the content was lost. Check the network, copy any text you have not saved, then reload the page.</p>
    }
    @if (opened()) {
      <router-outlet />
    } @else if (store.live() === 'empty') {
      <p>The database is still empty. Fill it with the initial content by running <code>pnpm seed:upload</code>, as explained in the README.</p>
    } @else if (store.live() === 'static') {
      @if (late()) {
        <p role="alert">The content is not arriving. Check the network and any ad blocker, then reload the page. If it still does not work, the free daily limit of Firebase may have been reached: try again tomorrow.</p>
      } @else {
        <p role="status">Loading the content…</p>
      }
    }
  `,
  styles: `
    :host { display: grid; gap: 24px; padding-bottom: 80px; }
    header, .actions, nav { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    header { justify-content: space-between; }
    nav { gap: 0 20px; padding: 4px 0; border-block: 2px solid var(--ink); }
    nav a { display: inline-flex; align-items: center; min-height: 44px; color: var(--ink); font: 700 17px/1.2 var(--font-head); }
    nav a[aria-current] { color: var(--pen); }
    [role='alert'] { padding: 12px 16px; border: 2px solid #B3261E; background: var(--white); color: #B3261E; font-weight: 700; }
  `,
  host: { '(window:beforeunload)': 'beforeUnload($event)' },
})
export class AdminShell {
  protected readonly store = inject(ContentStore)
  private readonly auth = inject(AuthGateway)
  private readonly router = inject(Router)
  private readonly unsaved = inject(UnsavedChanges)
  protected readonly late = signal(false)
  protected readonly pages = PAGES
  /** Forms open only on content read from the database: saving over an old copy would undo later changes. */
  protected readonly opened = signal(false)

  constructor() {
    inject(SeoService).set({ title: 'Edit the site – Simona Nisticò', description: 'Editing area of the site.', path: '/admin/', index: false })
    void this.store.start()
    const timer = setTimeout(() => this.late.set(true), inject(LOADING_PATIENCE))
    inject(DestroyRef).onDestroy(() => clearTimeout(timer))
    effect(() => {
      if (this.store.live() === 'live') { this.opened.set(true) }
    })
  }

  protected beforeUnload(event: Event): void {
    if (this.unsaved.any()) { event.preventDefault() }
  }

  protected async signOut(): Promise<void> {
    if (!this.unsaved.mayLeave()) { return }
    await this.auth.signOut()
    await this.router.navigateByUrl('/admin/login')
  }
}
