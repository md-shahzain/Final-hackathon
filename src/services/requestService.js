import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import { SEED_REQUESTS, SEED_DEMO_REPLIES } from '../data/seedCommunity'

const REQUESTS_KEY = 'helphub:requests'
const REQUEST_REPLIES_KEY = 'helphub:requestReplies'
const REQUESTS_EVENT = 'helphub:requests:changed'

function parseJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readLocalRequests() {
  if (typeof window === 'undefined') return []
  const saved = parseJson(window.localStorage.getItem(REQUESTS_KEY), [])
  return [...SEED_REQUESTS, ...saved]
}

function writeLocalRequests(rows) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(rows))
  window.dispatchEvent(new Event(REQUESTS_EVENT))
}

function readLocalRepliesMap() {
  if (typeof window === 'undefined') return {}
  return parseJson(window.localStorage.getItem(REQUEST_REPLIES_KEY), {})
}

function writeLocalRepliesMap(map) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(REQUEST_REPLIES_KEY, JSON.stringify(map))
  window.dispatchEvent(new Event(REQUESTS_EVENT))
}

function sortByCreatedDesc(rows) {
  return [...rows].sort((a, b) => {
    const at = new Date(a.createdAt ?? 0).getTime()
    const bt = new Date(b.createdAt ?? 0).getTime()
    return bt - at
  })
}

function sortByCreatedAsc(rows) {
  return [...rows].sort((a, b) => {
    const at = new Date(a.createdAt ?? 0).getTime()
    const bt = new Date(b.createdAt ?? 0).getTime()
    return at - bt
  })
}

/**
 * @param {(rows: Array<{ id: string } & Record<string, unknown>>) => void} onData
 * @param {(err: Error) => void} [onError]
 * @returns {() => void}
 */
export function subscribeRequests(onData, onError) {
  if (!db) {
    const publish = () => onData(sortByCreatedDesc(readLocalRequests()))
    publish()
    if (typeof window === 'undefined') return () => {}
    window.addEventListener(REQUESTS_EVENT, publish)
    return () => window.removeEventListener(REQUESTS_EVENT, publish)
  }
  const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'))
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
      console.error('[Helplytics] requests subscription', err)
      if (onError) onError(err)
    },
  )
}

/** @param {Record<string, unknown> & { authorId: string; authorName: string }} payload */
export async function addRequest(payload) {
  if (!db) {
    const saved = parseJson(
      typeof window === 'undefined' ? null : window.localStorage.getItem(REQUESTS_KEY),
      [],
    )
    const next = [
      {
        id: `local-request-${Date.now()}`,
        ...payload,
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        solved: false,
        replyCount: 0,
        createdAt: new Date().toISOString(),
      },
      ...saved,
    ]
    writeLocalRequests(next)
    return
  }
  await addDoc(collection(db, 'requests'), {
    ...payload,
    solved: false,
    replyCount: 0,
    createdAt: serverTimestamp(),
  })
}

export async function getRequestById(requestId) {
  if (!db) {
    return readLocalRequests().find((row) => row.id === requestId) ?? null
  }
  const snap = await getDoc(doc(db, 'requests', requestId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

export function subscribeRequestReplies(requestId, onData, onError) {
  if (!requestId) {
    onData([])
    return () => {}
  }

  if (!db) {
    const publish = () => {
      const map = readLocalRepliesMap()
      const userReplies = Array.isArray(map[requestId]) ? map[requestId] : []
      const seedReplies = SEED_DEMO_REPLIES[requestId] ?? []
      const merged = new Map()
      for (const r of [...seedReplies, ...userReplies]) {
        if (r && r.id) merged.set(r.id, r)
      }
      onData(sortByCreatedAsc([...merged.values()]))
    }
    publish()
    if (typeof window === 'undefined') return () => {}
    window.addEventListener(REQUESTS_EVENT, publish)
    return () => window.removeEventListener(REQUESTS_EVENT, publish)
  }

  const q = query(collection(db, 'requests', requestId, 'replies'), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })),
      )
    },
    (err) => {
      console.error('[HelpHub] request replies', err)
      if (onError) onError(err)
      onData([])
    },
  )
}

export async function addRequestReply({ requestId, authorId, authorName, text }) {
  const trimmed = text.trim()
  if (!trimmed) return

  if (!db) {
    const map = readLocalRepliesMap()
    const nextReplies = [
      ...(Array.isArray(map[requestId]) ? map[requestId] : []),
      {
        id: `local-reply-${Date.now()}`,
        authorId,
        authorName,
        text: trimmed,
        createdAt: new Date().toISOString(),
      },
    ]
    writeLocalRepliesMap({ ...map, [requestId]: nextReplies })

    const saved = parseJson(
      typeof window === 'undefined' ? null : window.localStorage.getItem(REQUESTS_KEY),
      [],
    )
    const updated = saved.map((row) =>
      row.id === requestId ? { ...row, replyCount: (row.replyCount ?? 0) + 1 } : row,
    )
    writeLocalRequests(updated)
    return
  }

  await addDoc(collection(db, 'requests', requestId, 'replies'), {
    authorId,
    authorName,
    text: trimmed,
    createdAt: serverTimestamp(),
  })
}

export async function markRequestSolved(requestId, solved) {
  if (!db) {
    const saved = parseJson(
      typeof window === 'undefined' ? null : window.localStorage.getItem(REQUESTS_KEY),
      [],
    )
    writeLocalRequests(saved.map((row) => (row.id === requestId ? { ...row, solved } : row)))
    return
  }
  await updateDoc(doc(db, 'requests', requestId), { solved })
}
