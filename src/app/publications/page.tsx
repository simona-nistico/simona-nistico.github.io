import type { Metadata } from 'next'
import PublicationList from '@/components/Publications/PublicationList'
import { EnjuConfig } from '@/enju.config'
import { buildMetadata, buildWebsiteJsonLd } from '@/lib'
import { loadPublications } from '@/lib/publications'

const title = `Publications | ${EnjuConfig.subTitle}`
const description = 'Journal articles, conference papers and book chapters by Simona Nisticò on explainable AI, anomaly explanation and federated learning, with BibTeX.'

export const metadata: Metadata = buildMetadata({ title, description, keywords: ['publications'], urlPath: '/publications/' })

export default function PublicationsPage() {
  const publications = loadPublications()
  const jsonld = buildWebsiteJsonLd({ title, description, keywords: ['publications'], urlPath: '/publications/' })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld) }} />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2">Publications</h1>
          <p className="text-base sm:text-lg font-medium text-secondary-500">
            {`${publications.length} peer-reviewed works. The complete record is also on `}
            <a href={EnjuConfig.socialLinks.googleScholar} className="underline-interactive">Google Scholar</a>
            {' and '}
            <a href={EnjuConfig.socialLinks.dblp} className="underline-interactive">DBLP</a>
            .
          </p>
        </header>
        <PublicationList items={publications} />
      </main>
    </>
  )
}
