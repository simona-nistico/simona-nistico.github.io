import type { FirebaseOptions } from 'firebase/app'

/**
 * Web configuration of the Firebase project, copied from the Firebase console.
 * It is public by design: what protects the data are the rules in firestore.rules.
 * While it is null the site shows the initial content and the admin area is off.
 */
export const firebaseConfig: FirebaseOptions | null = null
