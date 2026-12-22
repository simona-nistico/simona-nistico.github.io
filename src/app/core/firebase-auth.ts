import type { Auth } from 'firebase/auth'
import { Injectable, signal } from '@angular/core'
import { AdminUser, AuthGateway } from './auth.service'
import { firebaseApp, firebaseConfigured } from './firebase-app'

type Sdk = typeof import('firebase/auth')

/** Provided by the admin routes only: visitors never load it. */
@Injectable()
export class FirebaseAuth extends AuthGateway {
  readonly configured = firebaseConfigured
  private readonly current = signal<AdminUser | null | undefined>(this.configured ? undefined : null)
  readonly user = this.current.asReadonly()
  private connection?: Promise<{ sdk: Sdk, auth: Auth }>

  constructor() {
    super()
    if (this.configured) { this.connect().catch(() => this.current.set(null)) }
  }

  private connect(): Promise<{ sdk: Sdk, auth: Auth }> {
    this.connection ??= Promise.all([import('firebase/auth'), firebaseApp()]).then(([sdk, app]) => {
      const auth = sdk.getAuth(app)
      sdk.onAuthStateChanged(auth, u => this.current.set(u ? { uid: u.uid, email: u.email ?? '' } : null))
      return { sdk, auth }
    }).catch((e) => {
      // Let the next attempt start again, for example once the network is back.
      this.connection = undefined
      throw e
    })
    return this.connection
  }

  async signIn(email: string, password: string): Promise<void> {
    const { sdk, auth } = await this.connect()
    await sdk.signInWithEmailAndPassword(auth, email, password)
  }

  async signOut(): Promise<void> {
    const { sdk, auth } = await this.connect()
    await sdk.signOut(auth)
  }
}
