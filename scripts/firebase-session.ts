// Shared by the scripts Simona runs by hand against the Firebase project.
import type { FirebaseApp } from 'firebase/app'
import type { Firestore } from 'firebase/firestore/lite'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { deleteApp, initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, setLogLevel } from 'firebase/firestore/lite'
import { firebaseConfig } from '../src/firebase.config'

// The scripts report refusals themselves; the log of the SDK would bury their lines.
setLogLevel('silent')

export interface Session { app: FirebaseApp, db: Firestore, close: () => Promise<void> }

export async function openSession(name: string, account?: { email: string, password: string }): Promise<Session> {
  if (!firebaseConfig) { throw new Error('Firebase is not configured yet. Follow the setup steps in the README.') }
  const app = initializeApp(firebaseConfig, name)
  if (account) { await signInWithEmailAndPassword(getAuth(app), account.email, account.password) }
  return { app, db: getFirestore(app), close: () => deleteApp(app) }
}

/** Asks for an account in the terminal. The password is not shown, stored or printed. */
export async function askAccount(who: string): Promise<{ email: string, password: string } | null> {
  let hidden = false
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!hidden) { process.stdout.write(chunk) }
      done()
    },
  })
  const rl = createInterface({ input: process.stdin, output, terminal: true })
  try {
    const email = (await rl.question(`Email of ${who}: `)).trim()
    if (!email) { return null }
    process.stdout.write('Password (not shown): ')
    hidden = true
    const password = await rl.question('')
    process.stdout.write('\n')
    return { email, password }
  }
  finally {
    rl.close()
  }
}

/** Runs a script, reporting problems in one line. */
export function run(main: () => Promise<void>): void {
  main().then(() => process.exit(0), (e: Error) => {
    console.error(e.message)
    process.exit(1)
  })
}
