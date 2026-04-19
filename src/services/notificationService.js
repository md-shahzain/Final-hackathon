import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc, where } from 'firebase/firestore'
import { db } from './firebase'

const NOTIFICATIONS_KEY = 'helphub:notifications'
const NOTIFICATIONS_EVENT = 'helphub:notifications:changed'

function parseJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readLocalNotifications() {
  if (typeof window === 'undefined') return []
  return parseJson(window.localStorage.getItem(NOTIFICATIONS_KEY), [])
}

function writeLocalNotifications(rows) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(rows))
  window.dispatchEvent(new Event(NOTIFICATIONS_EVENT))
}

/** @param {(rows: Array<Record<string, unknown> & { id: string }>) => void} onData */
export function subscribeNotifications(userId, onData, onError) {
  if (!db || !userId) {
    const publish = () => {
      if (!userId) {
        onData([])
        return
      }
      const rows = readLocalNotifications()
        .filter((row) => row.userId === userId)
        .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
      onData(rows)
    }
    publish()
    if (typeof window === 'undefined') return () => {}
    window.addEventListener(NOTIFICATIONS_EVENT, publish)
    return () => window.removeEventListener(NOTIFICATIONS_EVENT, publish)
  }
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  )
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    (err) => {
      console.error('[HelpHub] notifications', err)
      if (onError) onError(err)
      onData([])
    },
  )
}

export async function markNotificationRead(notificationId) {
  if (!db) {
    const rows = readLocalNotifications().map((row) =>
      row.id === notificationId ? { ...row, read: true } : row,
    )
    writeLocalNotifications(rows)
    return
  }
  await updateDoc(doc(db, 'notifications', notificationId), { read: true })
}

/** Sender creates a row for recipient (used after key events). */
export async function createNotificationForUser({
  userId,
  title,
  subtitle,
  type = 'general',
  fromUserId,
}) {
  if (!db) {
    const rows = readLocalNotifications()
    rows.unshift({
      id: `local-notification-${Date.now()}`,
      userId,
      title,
      subtitle,
      type,
      fromUserId: fromUserId ?? null,
      read: false,
      createdAt: new Date().toISOString(),
    })
    writeLocalNotifications(rows)
    return
  }
  await addDoc(collection(db, 'notifications'), {
    userId,
    title,
    subtitle,
    type,
    fromUserId: fromUserId ?? null,
    read: false,
    createdAt: serverTimestamp(),
  })
}
