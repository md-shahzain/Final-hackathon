import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

/** Trim + strip accidental quotes/commas from .env paste mistakes */
function envStr(key) {
  const raw = import.meta.env[key]
  if (raw == null || typeof raw !== 'string') return ''
  return raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/,$/, '')
    .trim()
}

const firebaseConfig = {
  apiKey: envStr('VITE_FIREBASE_API_KEY'),
  authDomain: envStr('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: envStr('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: envStr('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: envStr('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: envStr('VITE_FIREBASE_APP_ID'),
}

/**
 * All six web app keys must be set in `.env.local` (Vite only loads env at startup — restart dev server after edits).
 */
export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.storageBucket &&
      firebaseConfig.messagingSenderId &&
      firebaseConfig.appId,
  )
}

if (import.meta.env.DEV && typeof globalThis !== 'undefined') {
  if (!isFirebaseConfigured()) {
    console.info(
      '[HelpHub] Firebase not configured — Firestore/Auth disabled. Add `.env.local` with all VITE_FIREBASE_* values from Firebase Console → Project settings → Your apps, then restart `npm run dev`. Data will use browser local storage only until then.',
    )
  }
}

function getOrInitApp() {
  if (!isFirebaseConfigured()) {
    return null
  }
  if (getApps().length) {
    return getApps()[0]
  }
  return initializeApp(firebaseConfig)
}

const app = getOrInitApp()

export const firebaseApp = app
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
