// Builds the initial content of the site from the data already in the repository.
import type { Research, SiteContent, Topic, Workshop } from '../src/lib/content'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { service } from '../src/data/service'
import { teaching } from '../src/data/teaching'
import { parsePublications } from '../src/lib/bibtex'
import { docIdFromKey } from '../src/lib/content'
import { PALETTES } from '../src/lib/theme'

const NEWS_DIR = 'src/contents/news'
export const SEED_FILE = 'src/data/seed.json'

const TOPICS: Topic[] = [
  { id: 'models', label: 'Explaining models', order: 1 },
  { id: 'anomalies', label: 'Explaining anomalies', order: 2 },
  { id: 'fl', label: 'Reliable FL', order: 3 },
  { id: 'applied', label: 'Applied', order: 4 },
]

const TOPIC_OF: Record<string, string> = {
  angiulli2025llime: 'models',
  angiulli2025semantic: 'models',
  angiulli2024llm: 'models',
  ferragina2024clustering: 'models',
  angiulli2021local: 'models',
  angiulli2021semantic: 'models',
  angiulli2025adversarial: 'anomalies',
  angiulli2025aexad: 'anomalies',
  angiulli2025green: 'anomalies',
  angiulli2024subspace: 'anomalies',
  angiulli2023counterfactuals: 'anomalies',
  angiulli2022masking: 'anomalies',
  bhanbhro2025magaclif: 'fl',
  bhanbhro2024federated: 'fl',
  nistico2023reliable: 'fl',
  scarcello2025ai: 'applied',
  nistico2023audio: 'applied',
  angiulli2022generator: 'applied',
  fassetti2019stuttering: 'applied',
  fassetti2019stream: 'applied',
}

const RESEARCH: Research[] = [
  {
    id: 'explaining-models',
    title: 'Explaining model decisions',
    since: 2021,
    text: 'Which parts of an input drove a classifier\'s decision, and can we say it in words a person understands? From local explanations with self-generated semantic features to LLiMe, which uses large language models to write explanations that stay faithful to the classifier.',
    venues: 'Machine Learning 2025, Neural Computing and Applications 2025, Discovery Science 2021 and 2024',
    illustration: 'explain-models',
    imagePath: '',
    featured: true,
    order: 1,
  },
  {
    id: 'explaining-anomalies',
    title: 'Explaining anomalies',
    since: null,
    text: 'A point is flagged as an outlier: what would have to change for it to look normal? Explanations for single outliers and anomalous groups, and detectors explainable by design.',
    venues: 'Machine Learning, Information Systems Frontiers, Array',
    illustration: 'anomalies',
    imagePath: '',
    featured: false,
    order: 2,
  },
  {
    id: 'federated-learning',
    title: 'Reliable federated learning',
    since: null,
    text: 'Learning across clients whose data differ (non-IID), defending against combined poisoning attacks, and keeping the energy cost of training low.',
    venues: 'Scientific Reports 2024, ADBIS 2025',
    illustration: 'federated',
    imagePath: '',
    featured: false,
    order: 3,
  },
  {
    id: 'applied-deep-learning',
    title: 'Applied deep learning',
    since: null,
    text: 'Deep models for concrete problems: audio super-resolution with vision transformers, and detecting stuttering episodes in speech.',
    venues: 'Journal of Intelligent Information Systems 2023',
    illustration: 'audio',
    imagePath: '',
    featured: false,
    order: 4,
  },
]

/** Titles, dates and roles as in the approved mock-up; addresses come from service.ts, in the same order. */
const WORKSHOPS: Omit<Workshop, 'url' | 'urlLabel' | 'order'>[] = [
  {
    id: 'green-aware-2025',
    title: 'Green-Aware 2025',
    description: '2nd Workshop on Green-Aware Artificial Intelligence, co-located with ECAI 2025.',
    role: 'Co-organiser',
    date: '2025-10-25',
  },
  {
    id: 'caima-2025',
    title: 'CAIMA 2025',
    description: '1st Workshop on Cooperative AI Models and Applications, co-located with ADBIS 2025.',
    role: 'Co-organiser',
    date: '2025-09-23',
  },
  {
    id: 'fair-spoke-9-2025',
    title: 'FAIR Spoke 9 workshop',
    description: '2nd FAIR Spoke Workshop on Green-Aware AI, Rende, 24–25 March 2025.',
    role: '',
    date: '2025-03-24',
  },
]

const slug = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** One news file: plain text, with the first link applied to the whole note. */
export function newsFromMdx(source: string): { date: string, text: string, url: string } {
  const [, head = '', body = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? []
  const link = /\[([^\]]+)\]\(([^)]+)\)/g
  return {
    date: /^date:\s*(\S+)/m.exec(head)?.[1] ?? '',
    text: body.replace(link, '$1').replace(/\s+/g, ' ').trim(),
    url: [...body.matchAll(link)][0]?.[2] ?? '',
  }
}

export function buildSeed(): SiteContent {
  const publications = parsePublications(readFileSync('src/data/publications.bib', 'utf8')).map((p) => {
    const topic = TOPIC_OF[p.key]
    if (!topic) { throw new Error(`No topic for publication "${p.key}": add it to TOPIC_OF in scripts/seed.ts`) }
    return {
      id: docIdFromKey(p.key),
      key: p.key,
      year: p.year,
      title: p.title,
      authors: p.authors,
      venue: p.venue,
      type: p.type,
      topic,
      doi: p.doi ?? '',
      url: p.url ?? '',
      pdf: p.pdf ?? '',
      code: p.code ?? '',
      bibtex: p.bibtex,
      featured: p.featured,
      visible: true,
    }
  })
  if (service.organization.length !== WORKSHOPS.length) { throw new Error('service.ts and the workshops in scripts/seed.ts do not match') }
  return {
    profile: {
      name: 'Simona Nisticò',
      siteTitle: 'Simona Nisticò\'s notebook',
      role: 'Post-doctoral researcher',
      department: 'DIMES',
      university: 'University of Calabria',
      lab: 'AIDA Lab',
      heroNote: 'hi, I\'m Simona!',
      headline: 'I make machine learning explain itself.',
      intro: 'Post-doctoral researcher at DIMES, University of Calabria, and member of the AIDA Lab. I work on explainable AI: why a model takes a decision, why a data point is anomalous, and how federated learning stays reliable when data are scattered across clients.',
      highlights: ['explainable AI', 'anomalous', 'federated learning'],
      portraitPath: '/images/profile.jpg',
      cvPath: '/cv/Nistico_CV.pdf',
      collab: {
        title: 'Open to collaborations',
        text: 'Research projects on explainable and trustworthy AI, visiting periods, workshops and editorial work: write to me.',
      },
      links: {
        email: 'simona.nistico@dimes.unical.it',
        scholar: 'https://scholar.google.com/citations?user=-tgD5i8AAAAJ',
        researchgate: '',
        dblp: 'https://dblp.org/pid/240/9394.html',
        scopus: 'https://www.scopus.com/authid/detail.uri?authorId=57208836255',
        orcid: 'https://orcid.org/0000-0002-7386-2512',
        linkedin: 'https://www.linkedin.com/in/simona-nistic%C3%B2-950314176/',
      },
    },
    theme: { palette: 'quaderno', tokens: PALETTES.quaderno.tokens },
    metrics: { citations: null, hIndex: null, source: '', updatedAt: '' },
    supervision: {
      bachelor: teaching.supervision.bachelor,
      master: teaching.supervision.master,
      phd: teaching.supervision.phd.map(p => ({ name: p.name, topic: p.topic ?? '', years: p.years ?? '' })),
    },
    research: RESEARCH,
    publications,
    topics: TOPICS,
    news: readdirSync(NEWS_DIR).sort().map(f => ({
      id: slug(f.replace(/\.mdx$/, '')),
      ...newsFromMdx(readFileSync(join(NEWS_DIR, f), 'utf8')),
      visible: true,
    })),
    workshops: WORKSHOPS.map((w, i) => ({
      ...w,
      url: service.organization[i].url ?? '',
      urlLabel: service.organization[i].urlLabel ?? 'Workshop website',
      order: i + 1,
    })),
    committees: [],
    reviewing: [],
    courses: teaching.courses.map((c, i) => ({
      id: slug(c.name),
      name: c.name,
      degree: c.degree,
      institution: c.institution,
      role: c.role,
      url: c.link ?? '',
      academicYears: c.academicYears,
      order: i + 1,
    })),
    theses: [],
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(SEED_FILE, `${JSON.stringify(buildSeed(), null, 2)}\n`)
  console.log(`Wrote ${SEED_FILE}`)
}
