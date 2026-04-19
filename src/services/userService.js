import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import { SEED_LEADERBOARD } from '../data/seedCommunity'

/**
 * @param {import('firebase/auth').User} fbUser
 * @param {Record<string, unknown> | null | undefined} data
 */
export function mergeProfile(fbUser, data) {
  const d = data || {}
  return {
    id: fbUser.uid,
    name:
      d.name ??
      fbUser.displayName ??
      (fbUser.email ? fbUser.email.split('@')[0] : 'Member'),
    email: fbUser.email ?? '',
    role: d.role ?? 'both',
    location: d.location ?? '—',
    skills: Array.isArray(d.skills) ? d.skills : ['General'],
    trustScore: typeof d.trustScore === 'number' ? d.trustScore : 100,
    contributions: typeof d.contributions === 'number' ? d.contributions : 0,
    badges: Array.isArray(d.badges) ? d.badges : ['Community Member'],
    interests: typeof d.interests === 'string' ? d.interests : '',
    onboardingDone: Boolean(d.onboardingDone),
  }
}

export async function fetchUserProfile(uid) {
  if (!db) return null
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

/**
 * @param {string} uid
 * @param {string | null} email
 * @param {{ name: string; role: string; location?: string; skills?: string[] }} profile
 */
export async function ensureUserProfile(uid, email, profile) {
  if (!db) return
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (snap.exists()) return
  await setDoc(ref, {
    email: email ?? '',
    name: profile.name,
    role: profile.role,
    location: profile.location ?? 'Karachi',
    skills: profile.skills ?? ['General'],
    interests: profile.interests ?? '',
    onboardingDone: profile.onboardingDone ?? false,
    trustScore: 100,
    contributions: 0,
    badges: ['Community Member'],
    updatedAt: serverTimestamp(),
  })
}

/**
 * @param {string} uid
 * @param {Record<string, unknown>} partial
 */
export async function updateUserProfile(uid, partial) {
  if (!db) return
  await updateDoc(doc(db, 'users', uid), {
    ...partial,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Top helpers for leaderboard (ordered by contributions).
 * @param {(rows: Array<{ id: string } & Record<string, unknown>>) => void} onData
 * @param {(err: Error) => void} [onError]
 * @param {number} [max]
 * @returns {() => void}
 */
export function subscribeTopHelpers(onData, onError, max = 40) {
  if (!db) {
    onData(SEED_LEADERBOARD.slice(0, max))
    return () => {}
  }
  const q = query(
    collection(db, 'users'),
    orderBy('contributions', 'desc'),
    limit(max),
  )
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      onData(rows)
    },
    (err) => {
      console.error('[Helplytics] leaderboard subscription', err)
      if (onError) onError(err)
    },
  )
}
