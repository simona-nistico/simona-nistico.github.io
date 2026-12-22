import { Signal } from '@angular/core'

export interface AdminUser { uid: string, email: string }

/** Who is signed in. The specs use an in-memory one; the site uses FirebaseAuth. */
export abstract class AuthGateway {
  abstract readonly configured: boolean
  /** `undefined` until it is known whether a session is still open. */
  abstract readonly user: Signal<AdminUser | null | undefined>
  abstract signIn(email: string, password: string): Promise<void>
  abstract signOut(): Promise<void>
}
