import type { Firestore } from 'firebase/firestore'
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

  async save(path: string, data: object): Promise<void> {
    const { sdk, db } = await this.connect()
    await sdk.setDoc(sdk.doc(db, path), data)
  }

  async saveMany(writes: Write[]): Promise<void> {
    const { sdk, db } = await this.connect()
    const batch = sdk.writeBatch(db)
    for (const w of writes) { batch.set(sdk.doc(db, w.path), w.data) }
    await batch.commit()
  }

  async remove(path: string): Promise<void> {
    const { sdk, db } = await this.connect()
    await sdk.deleteDoc(sdk.doc(db, path))
  }

  newId(collection: string): string {
    return `${collection}-${crypto.randomUUID().slice(0, 8)}`
  }
}
