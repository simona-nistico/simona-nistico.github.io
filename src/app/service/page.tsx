import type { Metadata } from 'next'
import ListCard from '@/components/common/ListCard'
import PageSection from '@/components/common/PageSection'
import { service } from '@/data/service'
import { EnjuConfig } from '@/enju.config'
import { buildMetadata } from '@/lib'
import { serviceSections } from '@/lib/service'

const title = `Service | ${EnjuConfig.subTitle}`
const description = 'Scientific service of Simona Nisticò: organisation of workshops on green-aware and cooperative AI, program committees, reviewing and editorial roles.'

export const metadata: Metadata = buildMetadata({ title, description, keywords: ['service'], urlPath: '/service/' })

export default function ServicePage() {
  const sections = serviceSections(service)
  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-4">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2">Service</h1>
        <p className="text-base sm:text-lg font-medium text-secondary-500">
          Organisation of scientific events, program committees, reviewing and editorial activities.
        </p>
      </header>
      {sections.map(sec => (
        <PageSection key={sec.id} id={sec.id} title={sec.title}>
          <ListCard
            rows={sec.rows.map(r => ({
              key: r.title,
              title: r.title,
              detail: r.detail,
              aside: r.url
                ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline-interactive">{r.urlLabel}</a>
                : r.aside,
            }))}
          />
        </PageSection>
      ))}
    </main>
  )
}
