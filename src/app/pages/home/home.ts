import { Component, computed, effect, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { highlightSegments, latestNews, linkLabel, monthYear, sortPublications, splitResearch } from '../../../lib/view'
import { ContentStore } from '../../core/content-store'
import { SeoService, SITE_URL } from '../../core/seo.service'
import { CollabBox } from '../../shared/collab-box'
import { NoteLink } from '../../shared/note-link'
import { PublicationList } from '../../shared/publication-list'
import { ResearchFigure } from '../../shared/research-figure'

@Component({
  selector: 'app-home',
  imports: [CollabBox, NoteLink, PublicationList, ResearchFigure, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly content = inject(ContentStore).content
  protected readonly profile = computed(() => this.content().profile)
  protected readonly intro = computed(() => highlightSegments(this.profile().intro, this.profile().highlights))
  protected readonly research = computed(() => splitResearch(this.content().research))
  protected readonly total = computed(() => this.content().publications.length)
  protected readonly selected = computed(() => sortPublications(this.content().publications.filter(p => p.featured)))
  protected readonly news = computed(() => latestNews(this.content().news))
  protected readonly profiles = computed(() => {
    const l = this.profile().links
    return [
      { label: 'Google Scholar', url: l.scholar },
      { label: 'ResearchGate', url: l.researchgate },
      { label: 'DBLP', url: l.dblp },
      { label: 'Scopus', url: l.scopus },
      { label: 'ORCID', url: l.orcid },
      { label: 'LinkedIn', url: l.linkedin },
    ].filter(p => p.url)
  })

  protected readonly monthYear = monthYear
  protected readonly linkLabel = linkLabel

  constructor() {
    const seo = inject(SeoService)
    effect(() => {
      const p = this.profile()
      seo.set({
        title: `${p.name} – Explainable AI researcher, ${p.university}`,
        description: `${p.role} at ${p.department}, ${p.university}. Research on explainable AI, anomaly explanation and reliable federated learning.`,
        path: '/',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Person',
          'name': p.name,
          'jobTitle': p.role,
          'url': `${SITE_URL}/`,
          'image': `${SITE_URL}${p.portraitPath}`,
          'affiliation': { '@type': 'CollegeOrUniversity', 'name': p.university },
          'sameAs': this.profiles().map(x => x.url),
        },
      })
    })
  }
}
