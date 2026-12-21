import type { FirebaseApp } from 'firebase/app'
import { firebaseConfig } from '../../firebase.config'

export const firebaseConfigured = firebaseConfig !== null

let app: Promise<FirebaseApp> | undefined

/** The Firebase SDK is loaded on first use, so it never weighs on the first view of a page. */
export function firebaseApp(): Promise<FirebaseApp> {
  if (!firebaseConfig) { return Promise.reject(new Error('Firebase is not configured')) }
  const config = firebaseConfig
  app ??= import('firebase/app').then(m => m.initializeApp(config))
  return app
}
