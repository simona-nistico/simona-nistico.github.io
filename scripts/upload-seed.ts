// Fills an empty Firestore with the initial content: pnpm seed:upload
// If there is content already it stops, unless --force is given (which overwrites edits made in the admin area).
import type { SiteContent } from '../src/lib/content'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { doc, getDoc, writeBatch } from 'firebase/firestore/lite'
import { firebaseConfig } from '../src/firebase.config'
import { COLLECTIONS, normalizeContent, SITE_DOCS } from '../src/lib/content'
import { askAccount, openSession, run } from './firebase-session'

export function planUpload({ exists, force, seed }: { exists: boolean, force: boolean, seed: SiteContent }): { path: string, data: object }[] {
  if (exists && !force) {
    throw new Error('The database already has content. Uploading would overwrite the changes made in the admin area; add --force if that is what you want.')
  }
  return [
    ...SITE_DOCS.map(id => ({ path: `site/${id}`, data: seed[id] })),
    ...COLLECTIONS.flatMap(name => seed[name].map(({ id, ...data }) => ({ path: `${name}/${id}`, data }))),
  ]
}

async function main(): Promise<void> {
  if (!firebaseConfig) { throw new Error('Firebase is not configured yet. Follow the setup steps in the README.') }
  const account = await askAccount('the admin account')
  if (!account) { throw new Error('The admin account is needed to upload the content.') }
  const session = await openSession('upload', account)
  try {
    const writes = planUpload({
      exists: (await getDoc(doc(session.db, 'site/profile'))).exists(),
      force: process.argv.includes('--force'),
      seed: normalizeContent(JSON.parse(readFileSync('src/data/seed.json', 'utf8'))),
    })
    const batch = writeBatch(session.db)
    for (const w of writes) { batch.set(doc(session.db, w.path), w.data) }
    await batch.commit()
    console.log(`Uploaded ${writes.length} documents.`)
  }
  finally {
    await session.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { run(main) }
