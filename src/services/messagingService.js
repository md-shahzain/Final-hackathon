import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'
import { SEED_LEADERBOARD } from '../data/seedCommunity'

const CHATS_KEY = 'helphub:chats'
const CHAT_EVENT = 'helphub:chats:changed'

function parseJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readLocalChats() {
  if (typeof window === 'undefined') return []
  return parseJson(window.localStorage.getItem(CHATS_KEY), [])
}

function writeLocalChats(rows) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(CHATS_KEY, JSON.stringify(rows))
  window.dispatchEvent(new Event(CHAT_EVENT))
}

function toMs(v) {
  if (!v) return 0
  if (typeof v === 'object' && typeof v.toDate === 'function') {
    try {
      return v.toDate().getTime()
    } catch {
      return 0
    }
  }
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? 0 : d.getTime()
}

/** Deterministic id for a 1:1 chat between two UIDs. */
export function chatIdForMembers(a, b) {
  return [a, b].sort().join('--')
}

/**
 * @param {(threads: Array<Record<string, unknown> & { id: string }>) => void} onData
 */
export function subscribeMyThreads(myUid, onData, onError) {
  if (!db) {
    const publish = () => {
      const rows = readLocalChats()
        .filter((chat) => Array.isArray(chat.memberIds) && chat.memberIds.includes(myUid))
        .sort((a, b) => toMs(b.lastAt) - toMs(a.lastAt))
      onData(rows)
    }
    publish()
    if (typeof window === 'undefined') return () => {}
    window.addEventListener(CHAT_EVENT, publish)
    return () => window.removeEventListener(CHAT_EVENT, publish)
  }
  const q = query(
    collection(db, 'chats'),
    where('memberIds', 'array-contains', myUid),
    orderBy('lastAt', 'desc'),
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
      console.error('[HelpHub] chats', err)
      if (onError) onError(err)
      onData([])
    },
  )
}

/**
 * @param {(rows: Array<Record<string, unknown> & { id: string }>) => void} onData
 */
export function subscribeChatMessages(chatId, onData, onError) {
  if (!db) {
    const publish = () => {
      const chat = readLocalChats().find((row) => row.id === chatId)
      const messages = Array.isArray(chat?.messages) ? chat.messages : []
      onData(messages.sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt)))
    }
    publish()
    if (typeof window === 'undefined') return () => {}
    window.addEventListener(CHAT_EVENT, publish)
    return () => window.removeEventListener(CHAT_EVENT, publish)
  }
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc'),
  )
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
      console.error('[HelpHub] messages', err)
      if (onError) onError(err)
      onData([])
    },
  )
}

/**
 * Ensure chat doc exists, then append message and bump last preview.
 */
export async function sendDirectMessage({
  myUid,
  peerUid,
  myName,
  peerName,
  text,
}) {
  if (!db) {
    const cid = chatIdForMembers(myUid, peerUid)
    const now = new Date().toISOString()
    const rows = readLocalChats()
    const idx = rows.findIndex((row) => row.id === cid)
    const seedPeer = SEED_LEADERBOARD.find((row) => row.id === peerUid)
    const nextMessage = {
      id: `local-message-${Date.now()}`,
      senderId: myUid,
      text: text.trim().slice(0, 4000),
      createdAt: now,
    }

    if (idx === -1) {
      rows.unshift({
        id: cid,
        memberIds: [myUid, peerUid],
        memberNames: {
          [myUid]: myName,
          [peerUid]: peerName || seedPeer?.name || 'Member',
        },
        lastText: text.trim().slice(0, 280),
        lastAt: now,
        createdAt: now,
        messages: [nextMessage],
      })
    } else {
      const row = rows[idx]
      rows[idx] = {
        ...row,
        lastText: text.trim().slice(0, 280),
        lastAt: now,
        memberNames: {
          ...(row.memberNames ?? {}),
          [myUid]: myName,
          [peerUid]: peerName || seedPeer?.name || 'Member',
        },
        messages: [...(Array.isArray(row.messages) ? row.messages : []), nextMessage],
      }
      rows.sort((a, b) => toMs(b.lastAt) - toMs(a.lastAt))
    }

    writeLocalChats(rows)
    return
  }
  const cid = chatIdForMembers(myUid, peerUid)
  const chatRef = doc(db, 'chats', cid)
  const snap = await getDoc(chatRef)
  if (!snap.exists()) {
    await setDoc(chatRef, {
      memberIds: [myUid, peerUid],
      memberNames: { [myUid]: myName, [peerUid]: peerName },
      lastText: text.trim().slice(0, 280),
      lastAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    })
  } else {
    await updateDoc(chatRef, {
      lastText: text.trim().slice(0, 280),
      lastAt: serverTimestamp(),
      memberNames: {
        ...(snap.data()?.memberNames ?? {}),
        [myUid]: myName,
        [peerUid]: peerName,
      },
    })
  }
  await addDoc(collection(db, 'chats', cid, 'messages'), {
    senderId: myUid,
    text: text.trim().slice(0, 4000),
    createdAt: serverTimestamp(),
  })
}
