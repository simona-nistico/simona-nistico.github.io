import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseContent } from '../scripts/fetch-content'
import { normalizeContent } from '../src/lib/content'

const seed = normalizeContent({ profile: { name: 'Seed' } })
const fresh = normalizeContent({ profile: { name: 'Fresh' } })
const fail = () => Promise.reject(new Error('offline'))

describe('chooseContent', () => {
  afterEach(() => { vi.restoreAllMocks() })

  it('uses the seed while Firebase is not configured', async () => {
    const load = vi.fn(fail)
    expect(await chooseContent({ configured: false, strict: true, load, seed })).toBe(seed)
    expect(load).not.toHaveBeenCalled()
  })
  it('uses the database content when it loads', async () => {
    expect(await chooseContent({ configured: true, strict: true, load: async () => fresh, seed })).toBe(fresh)
  })
  it('uses the seed while the database is empty', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await chooseContent({ configured: true, strict: true, load: async () => null, seed })).toBe(seed)
  })
  it('falls back to the seed with a warning in a local build', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await chooseContent({ configured: true, strict: false, load: fail, seed })).toBe(seed)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Firestore'))
  })
  it('stops a deploy build rather than publishing old content', async () => {
    await expect(chooseContent({ configured: true, strict: true, load: fail, seed })).rejects.toThrow(/Firestore.*offline/)
  })
})
