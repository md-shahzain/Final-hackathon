import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronDown, MessageCircle, Search, Send } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import {
  chatIdForMembers,
  sendDirectMessage,
  subscribeChatMessages,
  subscribeMyThreads,
} from '../services/messagingService'
import { subscribeTopHelpers } from '../services/userService'
import { createNotificationForUser } from '../services/notificationService'
import { cn } from '../lib/cn'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Select, Textarea } from '../components/ui/Field'

function tsToDate(ts) {
  if (!ts) return null
  if (typeof ts.toDate === 'function') return ts.toDate()
  if (ts instanceof Date) return ts
  try {
    return new Date(ts)
  } catch {
    return null
  }
}

function formatTime(ts) {
  const d = tsToDate(ts)
  if (!d) return ''
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function initials(name) {
  const s = String(name ?? '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
  return s.toUpperCase().slice(0, 2) || '?'
}

function Avatar({ name, className = '', large }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-primary to-teal-deep font-semibold text-white shadow-md',
        large ? 'h-12 w-12 text-base' : 'h-11 w-11 text-sm',
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}

function ChatTranscript({ chatId, myUid, peerName }) {
  const [lines, setLines] = useState([])

  useEffect(() => {
    if (!chatId) return undefined
    return subscribeChatMessages(chatId, setLines, () => setLines([]))
  }, [chatId])

  return (
    <div className="chat-pattern flex-1 space-y-2 overflow-y-auto px-3 py-4 md:px-5">
      {lines.length === 0 && (
        <p className="py-8 text-center text-sm text-charcoal/45">Abhi koi message nahi — neeche se shuru karein.</p>
      )}
      {lines.map((m) => {
        const mine = m.senderId === myUid
        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn('flex w-full gap-2', mine ? 'justify-end' : 'justify-start')}
          >
            {!mine && <Avatar name={peerName} className="mt-0.5 h-8 w-8 text-[10px]" />}
            <div
              className={cn(
                'max-w-[85%] rounded-[1.25rem] px-4 py-2.5 text-sm leading-relaxed shadow-sm md:max-w-[72%]',
                mine
                  ? 'rounded-br-md bg-gradient-to-br from-teal-primary to-teal-deep text-white'
                  : 'rounded-bl-md border border-charcoal/8 bg-white text-charcoal',
              )}
            >
              {!mine && (
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-charcoal/40">
                  {peerName}
                </p>
              )}
              {String(m.text ?? '')}
              <p
                className={cn(
                  'mt-1 text-[10px]',
                  mine ? 'text-white/70' : 'text-charcoal/40',
                )}
              >
                {formatTime(m.createdAt)}
              </p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

export default function Messages() {
  const { profile, firebaseUser } = useApp()
  const [searchParams] = useSearchParams()
  const requestedPeerUid = searchParams.get('peer') ?? ''
  const requestedText = searchParams.get('text') ?? ''
  const [threads, setThreads] = useState([])
  const [peers, setPeers] = useState([])
  const [openChatId, setOpenChatId] = useState(() =>
    requestedPeerUid
      ? chatIdForMembers(profile?.id ?? firebaseUser?.uid ?? 'local-member', requestedPeerUid)
      : window.localStorage.getItem('helphub:lastChatId'),
  )
  const [threadQuery, setThreadQuery] = useState('')
  const [peerUid, setPeerUid] = useState(requestedPeerUid)
  const [body, setBody] = useState(requestedText)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const myUid = firebaseUser?.uid ?? profile?.id
  const myName = profile?.name ?? 'You'

  useEffect(() => {
    if (!myUid) return undefined
    const u1 = subscribeMyThreads(myUid, setThreads, () => setThreads([]))
    const u2 = subscribeTopHelpers(setPeers, () => setPeers([]), 60)
    return () => {
      u1()
      u2()
    }
  }, [myUid])

  useEffect(() => {
    if (!openChatId) return
    window.localStorage.setItem('helphub:lastChatId', openChatId)
  }, [openChatId])

  const peerOptions = useMemo(() => peers.filter((p) => p.id && p.id !== myUid), [peers, myUid])

  const effectivePeerUid = useMemo(() => {
    if (openChatId && myUid) {
      const t = threads.find((x) => x.id === openChatId)
      const other = t?.memberIds?.find((id) => id !== myUid)
      if (other) return other
    }
    return peerUid
  }, [openChatId, myUid, threads, peerUid])

  const selectedPeer = useMemo(
    () => peerOptions.find((p) => p.id === effectivePeerUid),
    [peerOptions, effectivePeerUid],
  )

  const activePeerName = useMemo(() => {
    if (openChatId && myUid) {
      const t = threads.find((x) => x.id === openChatId)
      const other = t?.memberIds?.find((id) => id !== myUid)
      if (other && t?.memberNames?.[other]) {
        return String(t.memberNames[other])
      }
    }
    return String(selectedPeer?.name ?? 'Member')
  }, [openChatId, myUid, threads, selectedPeer?.name])

  const filteredThreads = useMemo(() => {
    const q = threadQuery.trim().toLowerCase()
    if (!q) return threads
    return threads.filter((t) => {
      const preview = String(t.lastText ?? '').toLowerCase()
      const names = Object.values(t.memberNames ?? {}).join(' ').toLowerCase()
      return preview.includes(q) || names.includes(q)
    })
  }, [threadQuery, threads])

  async function handleSend(e) {
    e.preventDefault()
    setError('')
    if (!myUid || !profile) {
      setError('Sign in to send messages.')
      return
    }
    if (!effectivePeerUid) {
      setError('Pehle chat select karein ya neeche se member choose karein.')
      return
    }
    if (!body.trim()) {
      setError('Message likhein.')
      return
    }
    const peerName = activePeerName
    setSending(true)
    try {
      await sendDirectMessage({
        myUid,
        peerUid: effectivePeerUid,
        myName,
        peerName,
        text: body,
      })
      setOpenChatId(chatIdForMembers(myUid, effectivePeerUid))
      setBody('')
      try {
        await createNotificationForUser({
          userId: effectivePeerUid,
          fromUserId: myUid,
          title: `${myName} messaged you`,
          subtitle: 'Message • Just now',
          type: 'message',
        })
      } catch {
        /* optional */
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send.')
    } finally {
      setSending(false)
    }
  }

  const showMain = Boolean(openChatId && myUid)

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[1.75rem] bg-gradient-to-br from-charcoal via-charcoal-soft to-teal-deep p-6 text-white shadow-card md:p-8"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary/90">
            Messages
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Direct chats — WhatsApp / Instagram style
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Community members ko seedha message karein. Ayesha / Sara jaise naam demo feed ke sample
            profiles hain; asli jawab tab aate hain jab log sign in karke reply ya chat karte hain.
          </p>
        </div>
      </motion.section>

      <div
        className={cn(
          'flex min-h-[min(640px,calc(100svh-11rem))] flex-col overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white shadow-card md:flex-row',
        )}
      >
        {/* Thread list */}
        <aside
          className={cn(
            'flex w-full shrink-0 flex-col border-charcoal/10 bg-cream-soft/95 md:w-[300px] md:border-r',
            openChatId ? 'hidden md:flex' : 'flex',
          )}
        >
          <div className="border-b border-charcoal/8 px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-charcoal">Chats</h2>
              <span className="rounded-full bg-teal-primary/15 px-2 py-0.5 text-[10px] font-semibold text-teal-deep">
                HelpHub
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-3 py-2 shadow-inner">
              <Search className="h-4 w-4 shrink-0 text-charcoal/35" aria-hidden />
              <input
                value={threadQuery}
                onChange={(e) => setThreadQuery(e.target.value)}
                placeholder="Search"
                className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal/35"
              />
            </div>
          </div>
          <ul className="flex-1 space-y-1 overflow-y-auto p-2">
            {filteredThreads.map((t) => {
              const ids = t.memberIds
              const other = Array.isArray(ids) ? ids.find((id) => id !== myUid) : null
              const names = t.memberNames ?? {}
              const them = other ? String(names[other] ?? 'Member') : '…'
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenChatId(t.id)
                      if (other) setPeerUid(other)
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-2xl p-3 text-left transition',
                      openChatId === t.id
                        ? 'bg-white shadow-md ring-1 ring-teal-primary/20'
                        : 'hover:bg-white/80',
                    )}
                  >
                    <Avatar name={them} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-charcoal">{them}</span>
                        <span className="shrink-0 text-[10px] text-charcoal/40">
                          {formatTime(t.lastAt)}
                        </span>
                      </div>
                      <p className="truncate text-xs text-charcoal/50">{String(t.lastText ?? '')}</p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        {/* Conversation */}
        <section
          className={cn(
            'flex min-h-0 min-w-0 flex-1 flex-col bg-gradient-to-b from-[#eef8f6] to-cream-soft/90',
            openChatId ? 'flex' : 'hidden md:flex',
          )}
        >
          {showMain ? (
            <>
              <header className="flex items-center gap-3 border-b border-charcoal/10 bg-white/90 px-3 py-3 backdrop-blur-md md:px-5">
                <button
                  type="button"
                  className="rounded-full p-2 text-charcoal hover:bg-charcoal/5 md:hidden"
                  onClick={() => setOpenChatId(null)}
                  aria-label="Back to chats"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Avatar name={activePeerName} large />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-charcoal">{activePeerName}</p>
                  <p className="text-xs text-teal-primary">On HelpHub · messages sync here</p>
                </div>
              </header>

              <ChatTranscript chatId={openChatId} myUid={myUid} peerName={activePeerName} />

              <form
                onSubmit={handleSend}
                className="border-t border-charcoal/10 bg-white/95 p-3 backdrop-blur md:p-4"
              >
                {error && (
                  <p className="mb-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {error}
                  </p>
                )}
                <div className="flex items-end gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Textarea
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      rows={1}
                      placeholder="Message…"
                      className="min-h-[44px] resize-none rounded-[1.5rem] border-charcoal/10 pr-4"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSend(e)
                        }
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={sending || !body.trim()}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-primary to-teal-deep text-white shadow-lg transition hover:opacity-95 disabled:opacity-40"
                    aria-label="Send"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <EmptyState
                title="Chat select karein"
                description="Left side se conversation choose karein — ya neeche se naya message shuru karein."
              />
              <form className="mt-8 w-full max-w-md text-left" onSubmit={handleSend}>
                <Field label="Kis ko message?">
                  <div className="relative mt-2">
                    <Select value={peerUid} onChange={(e) => setPeerUid(e.target.value)}>
                      <option value="">Member choose karein</option>
                      {peerOptions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {String(p.name ?? 'Member')}
                        </option>
                      ))}
                    </Select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
                  </div>
                </Field>
                <Field label="Pehla message" className="mt-4">
                  <Textarea
                    rows={3}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Hello…"
                  />
                </Field>
                <Button type="submit" className="mt-4 w-full" loading={sending} disabled={sending}>
                  <MessageCircle className="h-4 w-4" />
                  Chat shuru karein
                </Button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
