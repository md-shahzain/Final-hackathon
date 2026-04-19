import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from './firebase'

export async function signInWithEmail(email, password) {
  if (!auth) throw new Error('Firebase Auth is not configured.')
  return signInWithEmailAndPassword(auth, email, password)
}

export async function registerWithEmail(email, password) {
  if (!auth) throw new Error('Firebase Auth is not configured.')
  return createUserWithEmailAndPassword(auth, email, password)
}

export async function signOutUser() {
  if (!auth) return
  await signOut(auth)
}
