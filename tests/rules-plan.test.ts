import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rulesChecks } from '../scripts/check-rules'
import { COLLECTIONS } from '../src/lib/content'

const checks = rulesChecks(COLLECTIONS)
const find = (who: string, op: string, path: string) => checks.filter(c => c.who === who && c.op === op && c.path === path).map(c => c.allowed)

describe('rulesChecks', () => {
  it.each(['site', ...COLLECTIONS])('covers %s for visitors, the admin and other accounts', (name) => {
    const path = `${name}/rules-check`
    expect(find('anonymous', 'read', path)).toEqual([true])
    expect(find('anonymous', 'write', path)).toEqual([false])
    expect(find('anonymous', 'delete', path)).toEqual([false])
    expect(find('other', 'write', path)).toEqual([false])
    expect(find('other', 'delete', path)).toEqual([false])
    expect(find('admin', 'write', path)).toEqual([true])
    expect(find('admin', 'delete', path)).toEqual([true])
  })
  it('expects everything outside the site to be closed, to the admin too', () => {
    const outside = checks.filter(c => c.path === 'private/rules-check')
    expect(new Set(outside.map(c => c.who))).toEqual(new Set(['anonymous', 'other', 'admin']))
    expect(outside.every(c => !c.allowed)).toBe(true)
  })
  it('only ever touches test documents', () => {
    expect(checks.every(c => c.path.endsWith('/rules-check'))).toBe(true)
  })
  it('tries deletions while there is something to delete', () => {
    const news = checks.filter(c => c.path === 'news/rules-check').map(c => `${c.who} ${c.op}`)
    expect(news[0]).toBe('admin write')
    expect(news.at(-1)).toBe('admin delete')
  })
})

describe('firestore.rules', () => {
  const rules = readFileSync('firestore.rules', 'utf8').replace(/\/\/.*$/gm, '')
  it('opens exactly the documents of the site', () => {
    const matched = [...rules.matchAll(/match \/(\w+)\/\{id\}/g)].map(m => m[1])
    expect(matched.sort()).toEqual(['site', ...COLLECTIONS].sort())
  })
  it('lets only the admin write', () => {
    const allows = [...rules.matchAll(/allow ([\w, ]+): if ([^;]+);/g)].map(m => [m[1], m[2]])
    expect(new Set(allows.map(a => a.join(': ')))).toEqual(new Set(['read: true', 'write: isAdmin()']))
    expect(rules).toContain('request.auth.uid == \'REPLACE_WITH_ADMIN_UID\'')
  })
})
