import { Component, computed, inject } from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router, RouterLink } from '@angular/router'
import { filter, map } from 'rxjs'
import { ContentStore } from '../core/content-store'

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  template: `
    @if (page() !== '/admin') {
      <header>
        <a class="name" routerLink="/">{{ profile().siteTitle }}</a>
        <nav aria-label="Main">
          @if (page() === '/') {
            <a routerLink="/" fragment="work">Work</a>
          } @else {
            <a routerLink="/">Home</a>
          }
          @for (l of pages; track l.path) {
            <a [routerLink]="l.path" [attr.aria-current]="page() === l.path ? 'page' : null">{{ l.label }}</a>
          }
          @if (page() === '/') {
            @if (hasNews()) {
              <a routerLink="/" fragment="news">News</a>
            }
            <a routerLink="/" fragment="contact">Contact</a>
          } @else {
            <a [href]="'mailto:' + profile().links.email">Contact</a>
          }
        </nav>
      </header>
    }
  `,
  styles: `
    header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; }
    a { display: inline-flex; align-items: center; min-height: 44px; color: var(--ink); }
    a:hover, a[aria-current] { color: var(--pen); }
    .name { font: 800 22px/1.2 var(--font-head); text-decoration: none; }
    nav { display: flex; flex-wrap: wrap; gap: 0 24px; font: 700 17px/1.2 var(--font-head); }
    @media (max-width: 700px) { nav { gap: 0 18px; } }
  `,
})
export class SiteHeader {
  private readonly router = inject(Router)
  private readonly content = inject(ContentStore).content
  protected readonly pages = [
    { path: '/publications', label: 'Publications' },
    { path: '/teaching', label: 'Teaching' },
    { path: '/service', label: 'Service' },
  ]

  protected readonly profile = computed(() => this.content().profile)
  protected readonly hasNews = computed(() => this.content().news.length > 0)
  private readonly url = toSignal(this.router.events.pipe(
    filter(e => e instanceof NavigationEnd),
    map(e => e.urlAfterRedirects),
  ), { initialValue: this.router.url })

  /** First part of the address: "/", "/publications", "/admin"… */
  protected readonly page = computed(() => `/${this.url().split(/[?#]/)[0].split('/')[1] ?? ''}`)
}
