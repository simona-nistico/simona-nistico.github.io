import type { FirebaseOptions } from 'firebase/app'

/**
 * Web configuration of the Firebase project, copied from the Firebase console.
 * It is public by design: what protects the data are the rules in firestore.rules.
 * While it is null the site shows the initial content and the admin area is off.
 */
export const firebaseConfig: FirebaseOptions | null = {
  apiKey: 'AIzaSyCvb6qwVsWTjtSBzpXZUWqexSWiKMwVF2s',
  authDomain: 'personal-website-eda6e.firebaseapp.com',
  projectId: 'personal-website-eda6e',
  appId: '1:604709235307:web:9767c55a4fd0b1dd331f2e',
}
