import SectionUnderline from './SectionUnderline'

interface PageSectionProps {
  id: string
  title: string
  children: React.ReactNode
}

/** A titled section used on the teaching and service pages. */
const PageSection = ({ id, title, children }: PageSectionProps) => (
  <section aria-labelledby={id} className="mt-10">
    <h2 id={id} className="text-xl sm:text-2xl font-serif font-semibold tracking-tight">{title}</h2>
    <SectionUnderline className="mb-4" />
    {children}
  </section>
)

export default PageSection
