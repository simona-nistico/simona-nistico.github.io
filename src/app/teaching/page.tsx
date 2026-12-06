import type { Metadata } from 'next'
import ListCard from '@/components/common/ListCard'
import PageSection from '@/components/common/PageSection'
import { teaching } from '@/data/teaching'
import { EnjuConfig } from '@/enju.config'
import { buildMetadata } from '@/lib'

const title = `Teaching | ${EnjuConfig.subTitle}`
const description = 'Courses taught by Simona Nisticò at DIMES, University of Calabria, as instructor and teaching assistant, and thesis supervision.'

export const metadata: Metadata = buildMetadata({ title, description, keywords: ['teaching'], urlPath: '/teaching/' })

const courseLink = (name: string, link?: string) =>
  link ? <a href={link} target="_blank" rel="noopener noreferrer" className="underline-interactive">{name}</a> : name

export default function TeachingPage() {
  const instructor = teaching.courses.filter(c => c.role === 'Instructor')
  const assistant = teaching.courses.filter(c => c.role === 'Teaching Assistant')
  const { bachelor, master, phd } = teaching.supervision
  const stats = [
    { value: bachelor, label: 'Bachelor theses co-supervised' },
    { value: master, label: 'Master theses co-supervised' },
    { value: String(phd.length), label: phd.length === 1 ? 'PhD student co-supervised' : 'PhD students co-supervised' },
  ]

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-4">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2">Teaching</h1>
        <p className="text-base sm:text-lg font-medium text-secondary-500">
          Courses at the Department of Computer Engineering, Modelling, Electronics and Systems (DIMES), University of Calabria, and thesis supervision.
        </p>
      </header>

      <PageSection id="instructor" title="Courses as instructor">
        <ListCard rows={instructor.map(c => ({ key: c.name, title: courseLink(c.name, c.link), detail: c.degree, aside: c.academicYears.join(', ') }))} />
      </PageSection>

      <PageSection id="assistant" title="Teaching assistant">
        <ListCard rows={assistant.map(c => ({ key: c.name, title: courseLink(c.name, c.link), detail: c.degree, aside: c.academicYears.join(', ') }))} />
      </PageSection>

      <PageSection id="supervision" title="Thesis supervision">
        <dl className="grid gap-3 sm:grid-cols-3">
          {stats.map(s => (
            <div key={s.label} className="rounded-xl border border-border/60 bg-background/70 p-4 shadow-sm">
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className="text-3xl font-serif font-semibold text-primary-600 dark:text-primary-300">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4">
          <ListCard rows={phd.map(p => ({ key: p.name, title: p.name, detail: `PhD student, co-supervised${p.topic ? ` · ${p.topic}` : ''}`, aside: p.years }))} />
        </div>
        <p className="mt-4 text-foreground">
          Past theses covered Explainable AI, audio super-resolution and machine learning. Students interested in a Bachelor or Master thesis are welcome to
          {' '}
          <a href={`mailto:${EnjuConfig.socialLinks.email}`} className="underline-interactive">write to me</a>
          .
        </p>
      </PageSection>
    </main>
  )
}
