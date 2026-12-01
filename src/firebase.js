// Firebase setup for Kootu
// These keys are safe to have in the code – Firebase is protected by the rules in firestore.rules.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCmGLjfwR_v-DH1_QIbiGU59JC4by8M8q4',
  authDomain: 'kootu-7204b.firebaseapp.com',
  projectId: 'kootu-7204b',
  storageBucket: 'kootu-7204b.firebasestorage.app',
  messagingSenderId: '757503964948',
  appId: '1:757503964948:web:b043379a8b77c257a23401',
  measurementId: 'G-0137CP9CYV',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

// ignoreUndefinedProperties: skip empty fields instead of throwing an error
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
