import { DOCUMENT, inject, Injectable } from '@angular/core'
import { Meta, Title } from '@angular/platform-browser'

export const SITE_URL = 'https://simona-nistico.github.io'

export interface PageInfo {
  title: string
  description: string
  /** Address of the page with its final slash, for example "/service/". */
  path: string
  index?: boolean
  jsonLd?: object
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title)
  private readonly meta = inject(Meta)
  private readonly doc = inject(DOCUMENT)

  set({ title, description, path, index = true, jsonLd }: PageInfo): void {
    const text = description.length > 160 ? `${description.slice(0, 159).replace(/\s+\S*$/, '')}…` : description
    const url = SITE_URL + path
    this.title.setTitle(title)
    this.meta.updateTag({ name: 'description', content: text })
    for (const [property, content] of Object.entries({
      'og:type': 'website',
      'og:site_name': 'Simona Nisticò',
      'og:title': title,
      'og:description': text,
      'og:url': url,
      'og:image': `${SITE_URL}/og-image.png`,
    })) { this.meta.updateTag({ property, content }) }
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' })

    this.doc.head.querySelector('link[rel="canonical"]')?.remove()
    if (index) {
      this.meta.removeTag('name="robots"')
      this.append('link', { rel: 'canonical', href: url })
    }
    else {
      this.meta.updateTag({ name: 'robots', content: 'noindex' })
    }

    this.doc.head.querySelector('script[type="application/ld+json"]')?.remove()
    if (jsonLd) {
      this.append('script', { type: 'application/ld+json' }).textContent = JSON.stringify(jsonLd).replaceAll('<', '\\u003c')
    }
  }

  private append(tag: string, attributes: Record<string, string>): HTMLElement {
    const el = this.doc.createElement(tag)
    for (const [k, v] of Object.entries(attributes)) { el.setAttribute(k, v) }
    this.doc.head.appendChild(el)
    return el
  }
}
