import type { Firestore, Transaction } from 'firebase/firestore'
import { Injectable } from '@angular/core'
import { COLLECTIONS, SITE_DOCS } from '../../lib/content'
import { ContentGateway, Write } from './content-gateway'
import { firebaseApp, firebaseConfigured } from './firebase-app'

type Sdk = typeof import('firebase/firestore')

@Injectable()
export class FirebaseGateway extends ContentGateway {
  readonly configured = firebaseConfigured
  private connection?: Promise<{ sdk: Sdk, db: Firestore }>

  private connect(): Promise<{ sdk: Sdk, db: Firestore }> {
    this.connection ??= Promise.all([import('firebase/firestore'), firebaseApp()])
      .then(([sdk, app]) => ({ sdk, db: sdk.getFirestore(app) }))
    return this.connection
  }

  /** Uses the light version of the SDK, which does not slow down the first view of a page. */
  async read(): Promise<unknown> {
    const [{ collection, doc, getDoc, getDocs, getFirestore }, app] = await Promise.all([import('firebase/firestore/lite'), firebaseApp()])
    const db = getFirestore(app)
    const parts = await Promise.all([
      ...SITE_DOCS.map(async id => [id, (await getDoc(doc(db, 'site', id))).data()] as const),
      ...COLLECTIONS.map(async name => [name, (await getDocs(collection(db, name))).docs.map(d => ({ ...d.data(), id: d.id }))] as const),
    ])
    return Object.fromEntries(parts)
  }

  async listen(onData: (raw: unknown) => void, onError: (e: Error) => void): Promise<() => void> {
    const { sdk, db } = await this.connect()
    const parts: string[] = [...SITE_DOCS, ...COLLECTIONS]
    const state: Record<string, unknown> = {}
    const ready = new Set<string>()
    let stops: (() => void)[] = []
    const stop = (): void => stops.splice(0).forEach(s => s())
    const update = (part: string, value: unknown, fromCache: boolean): void => {
      // Offline, the SDK answers with an empty cache: that is not the content of the site.
      if (fromCache && !ready.has(part)) { return }
      state[part] = value
      ready.add(part)
      if (ready.size === parts.length) { onData({ ...state }) }
    }
    const failed = (e: Error): void => {
      stop()
      onError(e)
    }
    const options = { includeMetadataChanges: true }
    stops = [
      ...SITE_DOCS.map(id => sdk.onSnapshot(sdk.doc(db, 'site', id), options, s => update(id, s.data(), s.metadata.fromCache), failed)),
      ...COLLECTIONS.map(name => sdk.onSnapshot(sdk.collection(db, name), options, s =>
        update(name, s.docs.map(d => ({ ...d.data(), id: d.id })), s.metadata.fromCache), failed)),
    ]
    return stop
  }

  /**
   * Writes go through a transaction because it fails when there is no connection. A plain write would wait
   * in silence and be sent later, after the page has already said that something went wrong.
   */
  private async commit(work: (sdk: Sdk, db: Firestore, t: Transaction) => void): Promise<void> {
    if (!navigator.onLine) { throw Object.assign(new Error('Offline'), { code: 'unavailable' }) }
    const { sdk, db } = await this.connect()
    await sdk.runTransaction(db, async t => work(sdk, db, t))
  }

  save(path: string, data: object): Promise<void> {
    return this.saveMany([{ path, data }])
  }

  saveMany(writes: Write[]): Promise<void> {
    return this.commit((sdk, db, t) => {
      for (const w of writes) { t.set(sdk.doc(db, w.path), w.data) }
    })
  }

  remove(path: string): Promise<void> {
    return this.commit((sdk, db, t) => { t.delete(sdk.doc(db, path)) })
  }

  newId(collection: string): string {
    return `${collection}-${crypto.randomUUID().slice(0, 8)}`
  }
}
