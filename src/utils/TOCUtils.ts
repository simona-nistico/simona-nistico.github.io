import { readFileContent } from './fileUtils'
import { generateHierarchicalSlug } from './tocSlug'

const headingRegex = /^(#{2,6})\s+(\S.*)$/gm
const rawTitleRegex = /[*`]/g

export const generateTOC = async (
  pageType: PageType,
  slug: string,
): Promise<TocItems[]> => {
  const content = await readFileContent(slug, pageType)

  const toc: TocItems[] = []
  const headingLevels = { h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 }

  let match: RegExpExecArray | null
  while (true) {
    match = headingRegex.exec(content)
    if (match === null) {
      break
    }
    const [, hashes, rawTitle] = match
    const level = `h${hashes.length}` as keyof typeof headingLevels

    // Remove markdown formatting from title and trim whitespace
    const title = rawTitle.replace(rawTitleRegex, '').trim()
    const slug = generateHierarchicalSlug(level, headingLevels)

    toc.push({ slug, title, level: Number.parseInt(level.slice(1), 10) })
  }

  return toc
}
