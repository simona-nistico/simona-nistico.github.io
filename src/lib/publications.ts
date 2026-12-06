import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parsePublications } from './bibtex'

/** All publications from src/data/publications.bib, newest first (read at build time). */
export function loadPublications() {
  return parsePublications(fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'publications.bib'), 'utf8'))
}
