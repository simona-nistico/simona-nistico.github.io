import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parsePublications } from '../src/lib/bibtex'

const keys = new Set(parsePublications(readFileSync('src/data/publications.bib', 'utf8')).map(p => p.key))

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? mdxFiles(join(dir, e.name)) : e.name.endsWith('.mdx') ? [join(dir, e.name)] : [])
}

describe('links from content to publications', () => {
  it('point only to BibTeX keys that exist', () => {
    const linked = mdxFiles('src/contents').flatMap(f =>
      [...readFileSync(f, 'utf8').matchAll(/\/publications\/#([\w-]+)/g)].map(m => ({ f, key: m[1] })))
    expect(linked.length).toBeGreaterThan(0)
    for (const { f, key } of linked) { expect(keys.has(key), `${f}: ${key}`).toBe(true) }
  })
})
