import { EnjuConfig } from '@/enju.config'

/** Meta descriptions, kept under 160 characters for search results. */
const clip = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`)

export const HomePageDescription = EnjuConfig.description
  ?? `${EnjuConfig.author}: research, publications, teaching and CV.`

export const ResearchPageDescription = 'Research lines of Simona Nisticò: post-hoc explanations, outlier and anomaly explanation, reliable and green federated learning, audio super-resolution.'

export const ProjectsPageDescription = 'Funded research projects Simona Nisticò contributes to, including FAIR – Future Artificial Intelligence Research, Spoke 9 on Green-Aware AI.'

export const CVPageDescription = 'Curriculum vitae of Simona Nisticò, Post-doctoral Researcher at DIMES, University of Calabria: positions, publications, teaching and service (PDF).'

export const SingleResearchProjectPageDescription = (
  title: string,
  _pageType: PageType,
  abstract?: string,
) => clip(abstract?.trim() || title)
