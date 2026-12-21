import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { SeoService } from '../../core/seo.service'

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="page-head" aria-labelledby="missing-title">
      <p class="hand" aria-hidden="true">this page fell out of the notebook</p>
      <h1 id="missing-title" class="h1">Page not found</h1>
      <p class="lead">There is nothing at this address. It may have moved when the site was redone.</p>
      <a class="btn btn-primary" routerLink="/">Go to the homepage</a>
    </section>
  `,
  styles: `.btn { margin: 28px 0 80px; }`,
})
export class NotFound {
  constructor() {
    inject(SeoService).set({ title: 'Page not found – Simona Nisticò', description: 'There is nothing at this address.', path: '/404/', index: false })
  }
}
