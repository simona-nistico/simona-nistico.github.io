import { describe, expect, it } from 'vitest'
import { buildSeed } from '../scripts/seed'
import { planUpload } from '../scripts/upload-seed'
import { COLLECTIONS } from '../src/lib/content'

const seed = buildSeed()

describe('planUpload', () => {
  it('refuses to overwrite a site that already has content', () => {
    expect(() => planUpload({ exists: true, force: false, seed })).toThrow(/--force/)
  })
  it('writes the four site documents and every entry', () => {
    const plan = planUpload({ exists: false, force: false, seed })
    const entries = COLLECTIONS.reduce((n, c) => n + seed[c].length, 0)
    expect(plan).toHaveLength(4 + entries)
    expect(plan.map(w => w.path)).toEqual(expect.arrayContaining(['site/profile', 'site/theme', 'site/metrics', 'site/supervision', 'news/2025-09-caima']))
    expect(plan.every(w => w.path.split('/').length === 2)).toBe(true)
    expect(plan.every(w => !('id' in w.data))).toBe(true)
  })
  it('overwrites when told to', () => {
    expect(planUpload({ exists: true, force: true, seed }).length).toBeGreaterThan(4)
  })
})
