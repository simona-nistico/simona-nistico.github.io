import Link from 'next/link'
import { loadPublications } from '@/lib/publications'
import SidebarSection from './SidebarSection'

/** Publications marked `featured = {true}` in the BibTeX file (or the five most recent). */
const SelectedPublications = () => {
  const all = loadPublications()
  const featured = all.filter(p => p.featured)
  const items = featured.length > 0 ? featured : all.slice(0, 5)

  return (
    <SidebarSection id="heading-publications" title="Selected publications" eyebrow="research output">
      <ul className="space-y-4">
        {items.map(p => (
          <li key={p.key} data-pub className="text-sm">
            <Link href={`/publications/#${p.key}`} className="font-semibold text-foreground hover:text-primary">
              {p.title}
            </Link>
            <p className="text-muted-foreground">
              {p.authors.map((a, i) => (
                <span key={a}>
                  {i > 0 && ', '}
                  {a.includes('Nisticò') ? <span className="font-semibold text-foreground">{a}</span> : a}
                </span>
              ))}
            </p>
            <p className="italic text-foreground/80">{`${p.venue} · ${p.year}`}</p>
          </li>
        ))}
      </ul>
      <Link href="/publications/" className="mt-4 inline-block text-sm font-medium text-primary underline-interactive">
        All publications →
      </Link>
    </SidebarSection>
  )
}

export default SelectedPublications
