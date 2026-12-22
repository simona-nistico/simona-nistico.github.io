import type { CollectionName, NewsItem, PublicationItem, SiteContent } from '../../lib/content'
import type { Field } from './fields'
import { monthYear, sortPublications, thesisLevel } from '../../lib/view'

export interface EntityConfig {
  collection: CollectionName
  title: string
  singular: string
  help?: string
  fields: Field[]
  summary: (item: any) => string
  /** Smaller text next to the summary. */
  detail?: (item: any) => string
  sort?: (items: any[]) => any[]
  /** Text the search box looks into; without it there is no search box. */
  search?: (item: any) => string
  /** A checkbox that only one entry at a time can have. */
  exclusive?: string
  /** Why an entry cannot be deleted now, if so. */
  keep?: (item: any, content: SiteContent) => string | null
}

const position: Field = { name: 'order', label: 'Position', kind: 'number', required: true, help: 'Lower numbers come first.' }
const visible: Field = { name: 'visible', label: 'Visible on the site', kind: 'checkbox' }
const hidden = (item: { visible: boolean }): string => (item.visible ? '' : 'Hidden')
const join = (...parts: (string | number)[]): string => parts.filter(Boolean).join(', ')

export const CONFIGS = {
  research: {
    collection: 'research',
    title: 'Research',
    singular: 'research line',
    fields: [
      { name: 'title', label: 'Title', kind: 'text', required: true },
      { name: 'since', label: 'Since (year)', kind: 'number' },
      { name: 'text', label: 'Description', kind: 'textarea', required: true },
      { name: 'venues', label: 'Published in', kind: 'text' },
      { name: 'illustration', label: 'Drawing', kind: 'select', options: [
        { value: '', label: 'None' },
        { value: 'explain-models', label: 'Words pushing a decision' },
        { value: 'anomalies', label: 'The odd one out' },
        { value: 'federated', label: 'Clients and a shared model' },
        { value: 'audio', label: 'Sound getting crisp' },
      ] },
      { name: 'imagePath', label: 'Your own image', kind: 'url', help: 'Replaces the drawing. For a file uploaded to public/images on GitHub, write /images/name.png.' },
      { name: 'featured', label: 'Main line, shown large at the top', kind: 'checkbox' },
      position,
    ],
    summary: r => r.title,
    detail: r => (r.featured ? 'Main line' : ''),
    exclusive: 'featured',
  },
  publications: {
    collection: 'publications',
    title: 'Publications',
    singular: 'publication',
    fields: [
      { name: 'title', label: 'Title', kind: 'text', required: true },
      { name: 'authors', label: 'Authors', kind: 'lines', required: true, help: 'One per line, like F. Angiulli.' },
      { name: 'year', label: 'Year', kind: 'number', required: true },
      { name: 'venue', label: 'Journal or conference', kind: 'text' },
      { name: 'type', label: 'Type', kind: 'select', options: ['Journal', 'Conference', 'Book Chapter', 'Preprint'].map(t => ({ value: t, label: t })) },
      { name: 'topic', label: 'Topic', kind: 'select', options: 'topics' },
      { name: 'doi', label: 'DOI', kind: 'text', help: 'Only the code, like 10.1007/s10994-025-06900-0.' },
      { name: 'url', label: 'Web page', kind: 'url', help: 'Used when there is no DOI.' },
      { name: 'pdf', label: 'PDF', kind: 'url' },
      { name: 'code', label: 'Code', kind: 'url' },
      { name: 'key', label: 'BibTeX key', kind: 'text' },
      { name: 'bibtex', label: 'BibTeX', kind: 'textarea' },
      { name: 'featured', label: 'Selected, shown on the homepage', kind: 'checkbox' },
      visible,
    ],
    summary: p => p.title,
    detail: p => join(p.year, p.venue, p.featured ? 'Selected' : '', hidden(p)),
    sort: (items: PublicationItem[]) => sortPublications(items),
    search: p => [p.title, ...p.authors, p.year].join(' '),
  },
  topics: {
    collection: 'topics',
    title: 'Topics',
    singular: 'topic',
    help: 'The tabs of the Publications page.',
    fields: [{ name: 'label', label: 'Name', kind: 'text', required: true }, position],
    summary: t => t.label,
    keep: (t, content) => {
      const n = content.publications.filter(p => p.topic === t.id).length
      if (!n) { return null }
      return n === 1 ? '1 publication uses this topic. Give it another topic first.' : `${n} publications use this topic. Give them another topic first.`
    },
  },
  news: {
    collection: 'news',
    title: 'News',
    singular: 'news item',
    fields: [
      { name: 'date', label: 'Date', kind: 'date', required: true, help: 'The site shows the month and the year.' },
      { name: 'text', label: 'Text', kind: 'textarea', required: true },
      { name: 'url', label: 'Link', kind: 'url' },
      visible,
    ],
    summary: n => n.text,
    detail: n => join(monthYear(n.date), hidden(n)),
    sort: (items: NewsItem[]) => [...items].sort((a, b) => b.date.localeCompare(a.date)),
  },
  workshops: {
    collection: 'workshops',
    title: 'Workshops',
    singular: 'workshop',
    fields: [
      { name: 'title', label: 'Name', kind: 'text', required: true },
      { name: 'description', label: 'Description', kind: 'textarea' },
      { name: 'role', label: 'Your role', kind: 'text' },
      { name: 'date', label: 'Date', kind: 'date', required: true },
      { name: 'url', label: 'Link', kind: 'url' },
      { name: 'urlLabel', label: 'Text of the link', kind: 'text', help: 'Left empty, it reads “Workshop website”.' },
      position,
    ],
    summary: w => w.title,
    detail: w => monthYear(w.date),
  },
  committees: {
    collection: 'committees',
    title: 'Programme committees',
    singular: 'committee',
    fields: [
      { name: 'venue', label: 'Conference or workshop', kind: 'text', required: true },
      { name: 'years', label: 'Years', kind: 'years', help: 'Separated by commas, for example 2024, 2025.' },
      position,
    ],
    summary: c => c.venue,
    detail: c => c.years.join(', '),
  },
  reviewing: {
    collection: 'reviewing',
    title: 'Reviewing for journals',
    singular: 'journal',
    fields: [
      { name: 'journal', label: 'Journal', kind: 'text', required: true },
      { name: 'publisher', label: 'Publisher', kind: 'text' },
      position,
    ],
    summary: r => r.journal,
    detail: r => r.publisher,
  },
  courses: {
    collection: 'courses',
    title: 'Courses',
    singular: 'course',
    fields: [
      { name: 'name', label: 'Name', kind: 'text', required: true },
      { name: 'degree', label: 'Degree', kind: 'text' },
      { name: 'institution', label: 'Institution', kind: 'text' },
      { name: 'role', label: 'Role', kind: 'select', options: [{ value: 'Teacher', label: 'Teacher' }, { value: 'Teaching Assistant', label: 'Teaching assistant' }] },
      { name: 'academicYears', label: 'Academic years', kind: 'lines', help: 'One per line, like 2025–26.' },
      { name: 'url', label: 'Link', kind: 'url' },
      position,
    ],
    summary: c => c.name,
    detail: c => c.role,
  },
  theses: {
    collection: 'theses',
    title: 'Available thesis topics',
    singular: 'thesis topic',
    help: 'The box of the Teaching page with the topics students can ask for.',
    fields: [
      { name: 'title', label: 'Title', kind: 'text', required: true },
      { name: 'description', label: 'Description', kind: 'textarea' },
      { name: 'level', label: 'Level', kind: 'select', options: [
        { value: '', label: thesisLevel('') },
        { value: 'Bachelor', label: thesisLevel('Bachelor') },
        { value: 'Master', label: thesisLevel('Master') },
      ] },
      visible,
      position,
    ],
    summary: t => t.title,
    detail: t => join(thesisLevel(t.level), hidden(t)),
  },
} satisfies Record<CollectionName, EntityConfig>
