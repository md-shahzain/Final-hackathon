import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpDown, Filter, MessageSquareText, Search } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import { isFirebaseConfigured } from '../services/firebase'
import { subscribeRequests } from '../services/requestService'
import { normalizeRequestRow } from '../lib/requestAnalytics'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Select } from '../components/ui/Field'
import { Skeleton } from '../components/ui/Skeleton'

function FeedSkeleton() {
  return (
    <ul className="grid gap-4">
      {[0, 1, 2].map((k) => (
        <Card key={k} className="p-6 shadow-card">
          <Skeleton className="h-4 w-[70%] max-w-md" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </Card>
      ))}
    </ul>
  )
}

export default function Explore() {
  const { profile, firebaseUser } = useApp()
  const [category, setCategory] = useState('all')
  const [urgency, setUrgency] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const cloud = isFirebaseConfigured()
  const [remote, setRemote] = useState(null)

  useEffect(() => {
    return subscribeRequests(
      (rows) => setRemote(rows),
      () => setRemote([]),
    )
  }, [])

  const source = useMemo(() => {
    if (remote === null) return []
    return remote.map((r) => normalizeRequestRow({ ...r, id: r.id }))
  }, [remote])

  const filtered = useMemo(() => {
    const rows = source.filter((r) => {
      if (category !== 'all' && r.category !== category) return false
      if (urgency !== 'all' && r.urgency !== urgency) return false
      return true
    })
    return [...rows].sort((a, b) => {
      if (sortBy === 'priority') {
        const order = { High: 0, Medium: 1, Low: 2 }
        return (order[a.urgency] ?? 3) - (order[b.urgency] ?? 3)
      }
      const at = a.createdAt?.getTime?.() ?? 0
      const bt = b.createdAt?.getTime?.() ?? 0
      return bt - at
    })
  }, [source, category, urgency, sortBy])

  const loadingRemote = remote === null
  const myUid = firebaseUser?.uid ?? profile?.id

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,260px)_1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit"
      >
        <Card className="p-6 shadow-card">
        <div className="flex items-center gap-2 text-charcoal">
          <Filter className="h-4 w-4 text-teal-primary" strokeWidth={2} />
          <h2 className="text-sm font-semibold tracking-tight">Refine the feed</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-charcoal/55">
          Slice the queue by category and urgency. Priority badges mirror the live
          urgency engine.
        </p>

        <Field label="Category" compact className="mt-6">
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All</option>
            <option value="Web Development">Web Development</option>
            <option value="Design">Design</option>
            <option value="Career">Career</option>
          </Select>
        </Field>

        <Field label="Urgency" compact className="mt-4">
          <Select
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
          >
            <option value="all">All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </Select>
        </Field>

        <Field label="Sort" compact className="mt-4">
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="priority">High urgency first</option>
          </Select>
        </Field>

        <div className="mt-6 flex items-start gap-2 rounded-xl border border-teal-primary/15 bg-teal-primary/5 px-3 py-2.5 text-xs leading-relaxed text-charcoal/70">
          <Search className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-primary" aria-hidden />
          <span>
            Ayesha / Sara jaise cards <strong className="font-semibold text-charcoal">demo sample</strong>{' '}
            hain — un par seed replies sirf preview ke liye. Asli jawab jab community members{' '}
            <strong className="font-semibold text-charcoal">reply</strong> ya{' '}
            <strong className="font-semibold text-charcoal">Messages</strong> se baat karte hain.
          </span>
        </div>
        </Card>
      </motion.aside>

      <div className="space-y-6">
        <div className="rounded-xl-custom bg-charcoal p-8 text-white shadow-soft md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Explore
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Community requests
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/70">
            Scan what people need, how hot each thread is, and where you can jump in
            first.
          </p>
        </div>

        {loadingRemote && <FeedSkeleton />}

        {cloud && remote?.length === 0 && !loadingRemote && (
          <EmptyState
            title="The queue is clear"
            description="Publish the first request and your teammates will see it here in real time."
            action={
              <Link to="/create">
                <Button>Create request</Button>
              </Link>
            }
          />
        )}

        {!loadingRemote && (
          <ul className="grid gap-4">
            {filtered.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                whileHover={{ y: -2 }}
                className="transition-shadow"
              >
                <Card className="p-6 shadow-card transition-shadow hover:shadow-soft">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-base font-semibold leading-6 text-charcoal">{r.title}</p>
                    <ArrowUpDown className="mt-0.5 h-4 w-4 shrink-0 text-charcoal/25" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/58">
                    {r.description ||
                      'This thread fits members with recent contributions and matching category expertise.'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge tone="teal">{r.category}</Badge>
                    <Badge tone={r.urgency.toLowerCase()}>{r.urgency}</Badge>
                    {r.replyCount > 0 && <Badge tone="neutral">{r.replyCount} replies</Badge>}
                    {r.solved && <Badge tone="low">Solved</Badge>}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link to={`/requests/${r.id}`}>
                      <Button variant="secondary">Open request</Button>
                    </Link>
                    {r.authorId && r.authorId !== myUid && (
                      <Link
                        to={`/messages?peer=${encodeURIComponent(r.authorId)}&text=${encodeURIComponent(`Salam ${r.authorName}, main aapki request "${r.title}" ke hawale se help karna chahta hun.`)}`}
                      >
                        <Button>
                          <MessageSquareText className="h-4 w-4" />
                          Chat with requester
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
