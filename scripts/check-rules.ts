// Tries the security rules on the real Firebase project, using only documents named "rules-check".
// Run it before uploading the content: pnpm check:rules
import type { Session } from './firebase-session'
import { pathToFileURL } from 'node:url'
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore/lite'
import { firebaseConfig } from '../src/firebase.config'
import { COLLECTIONS } from '../src/lib/content'
import { askAccount, openSession, run } from './firebase-session'

type Who = 'anonymous' | 'admin' | 'other'
export interface RuleCheck { who: Who, op: 'read' | 'write' | 'delete', path: string, allowed: boolean }

export function rulesChecks(collections: readonly string[]): RuleCheck[] {
  const open = ['site', ...collections].flatMap((name): RuleCheck[] => {
    const path = `${name}/rules-check`
    return [
      { who: 'admin', op: 'write', path, allowed: true },
      { who: 'anonymous', op: 'read', path, allowed: true },
      { who: 'anonymous', op: 'write', path, allowed: false },
      { who: 'anonymous', op: 'delete', path, allowed: false },
      { who: 'other', op: 'write', path, allowed: false },
      { who: 'other', op: 'delete', path, allowed: false },
      { who: 'admin', op: 'delete', path, allowed: true },
    ]
  })
  const closed = (['anonymous', 'other', 'admin'] as const).flatMap(who =>
    (['read', 'write', 'delete'] as const).map((op): RuleCheck => ({ who, op, path: 'private/rules-check', allowed: false })))
  return [...open, ...closed]
}

/** True if the operation went through, false if the rules refused it; other failures are errors. */
async function attempt({ db }: Session, { op, path }: RuleCheck): Promise<boolean> {
  const ref = doc(db, path)
  try {
    if (op === 'read') { await getDoc(ref) }
    else if (op === 'write') { await setDoc(ref, { visible: false, note: 'Temporary document of pnpm check:rules' }) }
    else { await deleteDoc(ref) }
    return true
  }
  catch (e) {
    if ((e as { code?: string }).code === 'permission-denied') { return false }
    throw e
  }
}

async function main(): Promise<void> {
  if (!firebaseConfig) { throw new Error('Firebase is not configured yet. Follow the setup steps in the README.') }
  const account = await askAccount('the admin account')
  if (!account) { throw new Error('The admin account is needed to try the rules.') }
  const second = await askAccount('a second, temporary account (press Enter to skip)')
  const sessions: Partial<Record<Who, Session>> = {}
  let failed = 0
  try {
    sessions.anonymous = await openSession('anonymous')
    sessions.admin = await openSession('admin', account)
    if (second) { sessions.other = await openSession('other', second) }
    for (const check of rulesChecks(COLLECTIONS)) {
      const session = sessions[check.who]
      if (!session) { continue }
      const ok = await attempt(session, check) === check.allowed
      if (!ok) { failed++ }
      console.log(`${ok ? 'ok    ' : 'FAILED'} ${check.who} ${check.op} ${check.path}: should be ${check.allowed ? 'allowed' : 'refused'}`)
    }
  }
  finally {
    const { admin } = sessions
    if (admin) { await Promise.allSettled(['site', ...COLLECTIONS].map(name => deleteDoc(doc(admin.db, `${name}/rules-check`)))) }
    await Promise.allSettled(Object.values(sessions).map(s => s.close()))
  }
  if (!second) { console.log('SKIPPED the checks with a second account.') }
  if (failed) { throw new Error(`${failed} check(s) failed: do not put the site online until the rules are fixed.`) }
  console.log('The rules work as expected.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { run(main) }
