import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, MessageSquareText, Send } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import {
  addRequestReply,
  getRequestById,
  markRequestSolved,
  subscribeRequestReplies,
} from '../services/requestService'
import { createNotificationForUser } from '../services/notificationService'
import { normalizeRequestRow } from '../lib/requestAnalytics'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Textarea } from '../components/ui/Field'

function formatDate(value) {
  if (!value) return 'Just now'
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return 'Just now'
  return d.toLocaleString()
}

export default function RequestDetail() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const { profile, firebaseUser } = useApp()
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [replyBody, setReplyBody] = useState('')
  const [replying, setReplying] = useState(false)
  const [replies, setReplies] = useState([])
  const [error, setError] = useState('')

  const me = profile
  const myUid = firebaseUser?.uid ?? profile?.id ?? ''
  const normalized = useMemo(
    () => (request ? normalizeRequestRow(request) : null),
    [request],
  )
  const isOwner = Boolean(normalized?.authorId && myUid && normalized.authorId === myUid)

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      const row = await getRequestById(requestId)
      if (!alive) return
      setRequest(row)
      setLoading(false)
    }
    load()
    return () => {
      alive = false
    }
  }, [requestId])

  useEffect(() => {
    if (!requestId) return undefined
    return subscribeRequestReplies(requestId, setReplies, () => setReplies([]))
  }, [requestId])

  async function handleReply(e) {
    e.preventDefault()
    setError('')
    if (!replyBody.trim()) {
      setError('Apna jawab ya solution likhein.')
      return
    }
    if (!myUid || !me) {
      setError('Reply karne ke liye sign in zaroori hai.')
      return
    }

    setReplying(true)
    try {
      await addRequestReply({
        requestId,
        authorId: myUid,
        authorName: me.name ?? 'Member',
        text: replyBody,
      })
      if (normalized?.authorId && normalized.authorId !== myUid) {
        try {
          await createNotificationForUser({
            userId: normalized.authorId,
            fromUserId: myUid,
            title: `${me.name ?? 'A member'} replied to your request`,
            subtitle: normalized.title,
            type: 'reply',
          })
        } catch {
          /* non-blocking */
        }
      }
      setReplyBody('')
      const row = await getRequestById(requestId)
      setRequest(row)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reply send nahi ho saka.')
    } finally {
      setReplying(false)
    }
  }

  async function handleSolved(nextSolved) {
    if (!requestId) return
    await markRequestSolved(requestId, nextSolved)
    const row = await getRequestById(requestId)
    setRequest(row)
  }

  if (loading) {
    return <Card className="p-10">Loading request...</Card>
  }

  if (!normalized) {
    return (
      <EmptyState
        title="Request not found"
        description="Yeh request available nahi hai ya delete ho chuki hai."
        action={
          <Link to="/explore">
            <Button>Back to explore</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-8 shadow-card md:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-primary">
                  Community request
                </p>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-charcoal md:text-3xl">
                  {normalized.title}
                </h1>
                <p className="mt-3 text-sm text-charcoal/60">
                  Posted by {normalized.authorName} • {formatDate(normalized.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="teal">{normalized.category}</Badge>
                <Badge tone={normalized.urgency.toLowerCase()}>{normalized.urgency}</Badge>
                {normalized.solved && <Badge tone="low">Solved</Badge>}
              </div>
            </div>

            <p className="mt-6 text-sm leading-7 text-charcoal/80">
              {normalized.description || 'No extra description added.'}
            </p>

            {normalized.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {normalized.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {!isOwner && normalized.authorId && (
                <Button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/messages?peer=${encodeURIComponent(normalized.authorId)}&text=${encodeURIComponent(`Salam ${normalized.authorName}, main aapki request "${normalized.title}" ke hawale se baat karna chahta hun.`)}`,
                    )
                  }
                >
                  <MessageSquareText className="h-4 w-4" />
                  Start chat
                </Button>
              )}
              {isOwner && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleSolved(!normalized.solved)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {normalized.solved ? 'Mark as open' : 'Mark as solved'}
                </Button>
              )}
            </div>
          </Card>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
        >
          <Card className="p-8 shadow-card md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-primary">
              Community answers
            </p>
            <h2 className="mt-2 text-2xl font-bold text-charcoal">
              Replies ({replies.length})
            </h2>

            {replies.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title="No replies yet"
                  description="Sab se pehla helpful answer aap de sakte hain."
                />
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {replies.map((reply) => (
                  <li
                    key={reply.id}
                    className="rounded-2xl border border-charcoal/8 bg-cream-soft p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-charcoal">
                        {String(reply.authorName ?? 'Member')}
                      </p>
                      <p className="text-xs text-charcoal/50">
                        {formatDate(reply.createdAt?.toDate?.() ?? reply.createdAt)}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-charcoal/75">
                      {String(reply.text ?? '')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </motion.section>
      </div>

      <motion.aside
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
        className="lg:sticky lg:top-32"
      >
        <Card className="p-8 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-primary">
            Give an answer
          </p>
          <h2 className="mt-2 text-2xl font-bold text-charcoal">Help this person</h2>
          <form onSubmit={handleReply} className="mt-6 space-y-5">
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </p>
            )}
            <Field label="Your answer">
              <Textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={7}
                placeholder="Problem ka solution, steps, ya useful advice likhein..."
              />
            </Field>
            <Button type="submit" loading={replying} disabled={replying} className="w-full">
              <Send className="h-4 w-4" />
              Post reply
            </Button>
          </form>
        </Card>
      </motion.aside>
    </div>
  )
}

