// Writes the content snapshot the site is built with: from Firestore when configured, else from the seed.
// With --strict (deploys) an unreachable Firestore stops the build, so old content is never published over newer.
import type { SiteContent } from '../src/lib/content'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { firebaseConfig } from '../src/firebase.config'
import { COLLECTIONS, normalizeContent, publicContent, SITE_DOCS } from '../src/lib/content'

const OUT = 'src/generated/content.json'
const TIMEOUT_MS = 20_000

interface Options {
  configured: boolean
  strict: boolean
  /** Resolves to null when the database has no profile yet. */
  load: () => Promise<SiteContent | null>
  seed: SiteContent
}

export async function chooseContent({ configured, strict, load, seed }: Options): Promise<SiteContent> {
  if (!configured) { return seed }
  let loaded: SiteContent | null
  try {
    loaded = await load()
  }
  catch (err) {
    const message = `Firestore could not be read: ${(err as Error).message}`
    if (strict) { throw new Error(message) }
    console.warn(`${message}. Building with the initial content.`)
    return seed
  }
  if (loaded) { return loaded }
  console.warn('Firestore is empty. Building with the initial content.')
  return seed
}

async function loadFromFirestore(): Promise<SiteContent | null> {
  const { initializeApp, deleteApp } = await import('firebase/app')
  const { collection, doc, getDoc, getDocs, getFirestore } = await import('firebase/firestore/lite')
  const app = initializeApp(firebaseConfig!)
  const db = getFirestore(app)
  let timer: NodeJS.Timeout | undefined
  try {
    const read = Promise.all([
      Promise.all(SITE_DOCS.map(async id => [id, (await getDoc(doc(db, 'site', id))).data()] as const)),
      Promise.all(COLLECTIONS.map(async name => [name, (await getDocs(collection(db, name))).docs.map(d => ({ ...d.data(), id: d.id }))] as const)),
    ])
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`no answer in ${TIMEOUT_MS / 1000} seconds`)), TIMEOUT_MS)
    })
    const [docs, collections] = await Promise.race([read, timeout])
    const all = Object.fromEntries([...docs, ...collections])
    return all.profile ? normalizeContent(all) : null
  }
  finally {
    clearTimeout(timer)
    await deleteApp(app)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const content = await chooseContent({
    configured: firebaseConfig !== null,
    strict: process.argv.includes('--strict'),
    load: loadFromFirestore,
    seed: normalizeContent(JSON.parse(readFileSync('src/data/seed.json', 'utf8'))),
  })
  mkdirSync('src/generated', { recursive: true })
  // Written aside and renamed, so commands running side by side never read half a file.
  const temp = `${OUT}.${process.pid}`
  writeFileSync(temp, `${JSON.stringify(publicContent(content), null, 2)}\n`)
  renameSync(temp, OUT)
  console.log(`Wrote ${OUT}`)
}
