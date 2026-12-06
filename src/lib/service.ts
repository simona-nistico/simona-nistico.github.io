import type { Service } from '../data/service'

export interface ServiceRow { title: string, detail?: string, aside?: string, url?: string, urlLabel?: string }
export interface ServiceSection { id: keyof Service, title: string, icon: string, rows: ServiceRow[] }

/** Service sections ready to render; sections without entries are left out. */
export function serviceSections(s: Service): ServiceSection[] {
  const sections: ServiceSection[] = [
    {
      id: 'organization',
      title: 'Event organisation',
      icon: 'event',
      rows: s.organization.map(o => ({ title: o.name, detail: o.note, url: o.url, urlLabel: o.urlLabel ?? 'Website' })),
    },
    {
      id: 'programCommittees',
      title: 'Program committees',
      icon: 'groups',
      rows: s.programCommittees.map(p => ({ title: p.name, detail: String(p.year), aside: 'PC member' })),
    },
    {
      id: 'reviewer',
      title: 'Reviewing',
      icon: 'rate_review',
      rows: s.reviewer.map(r => ({ title: r.venue, detail: r.publisher, aside: r.since && `Since ${r.since}` })),
    },
    {
      id: 'editorial',
      title: 'Editorial roles',
      icon: 'edit_note',
      rows: s.editorial.map(e => ({ title: e.role, detail: e.venue, aside: `Since ${e.since}` })),
    },
  ]
  return sections.filter(sec => sec.rows.length > 0)
}
