import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { detectUrgency, suggestTags } from '../services/aiEngine'
import { useApp } from '../hooks/useApp'
import { addRequest } from '../services/requestService'
import { createNotificationForUser } from '../services/notificationService'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input, Select, Textarea } from '../components/ui/Field'

const categories = [
  'Web Development',
  'Design',
  'Career',
  'Data',
  'General',
]

export default function Create() {
  const navigate = useNavigate()
  const { firebaseUser, profile } = useApp()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Web Development')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const urgency = useMemo(
    () => detectUrgency(`${title}\n${description}`),
    [title, description],
  )
  const tags = useMemo(
    () => suggestTags(category, `${title}\n${description}`),
    [category, title, description],
  )
  const readiness = [
    title.trim().length > 8,
    description.trim().length > 24,
    category.trim().length > 0,
  ]
  const readyCount = readiness.filter(Boolean).length
  const myUid = firebaseUser?.uid ?? profile?.id

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!myUid) {
      setError('Please sign in — only authenticated members can publish to the shared queue.')
      return
    }

    if (!title.trim()) {
      setError('Add a short title so helpers can scan the queue quickly.')
      return
    }

    setPending(true)
    try {
      await addRequest({
        title: title.trim(),
        description: description.trim(),
        category,
        urgency,
        tags,
        authorId: myUid,
        authorName: profile?.name ?? 'Member',
      })
      await createNotificationForUser({
        userId: myUid,
        fromUserId: myUid,
        title: 'Your request is now live',
        subtitle: `Request • ${category}`,
        type: 'request',
      })
      navigate('/explore')
    } catch (err) {
      setError(err.message ?? 'Could not publish.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="shadow-card"
      >
        <Card className="p-8 md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          Create request
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-charcoal md:text-3xl">
          Describe what you need
        </h1>
        <p className="mt-3 text-sm text-charcoal/65">
          The preview panel updates as you type — urgency and tags are suggested from your text.
          {!myUid && (
            <span className="mt-2 block font-medium text-teal-primary">
              Sign in to publish this request.
            </span>
          )}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <Field label="Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Portfolio responsive pass before Friday"
            />
          </Field>

          <Field label="Category">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="Context, blockers, links, and what “done” looks like."
            />
          </Field>

          <Button
            type="submit"
            loading={pending}
            disabled={pending}
            className="w-full"
          >
            Publish request
          </Button>
        </form>
        </Card>
      </motion.section>

      <motion.aside
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="sticky top-32 rounded-xl-custom bg-charcoal p-8 text-white shadow-soft md:p-10"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-primary/20">
            <Sparkles className="h-5 w-5 text-teal-primary" strokeWidth={1.75} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-primary">
              Live preview
            </p>
            <p className="text-lg font-semibold tracking-tight">Urgency & tags</p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/50">
              Detected urgency
            </p>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-teal-primary" aria-hidden />
              {urgency}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/50">
              Suggested category
            </p>
            <p className="mt-2 text-base font-semibold">{category}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/50">
              Smart tags
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((t) => (
                <Badge key={t} tone="neutral" className="border-0 bg-white/10 text-white/90 ring-white/10">
                  {t}
                </Badge>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-white/50">
              Publish readiness
            </p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {[
                ['Clear title for helpers', readiness[0]],
                ['Enough context to diagnose', readiness[1]],
                ['Relevant category selected', readiness[2]],
              ].map(([label, ok]) => (
                <li key={label} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-4 w-4 ${ok ? 'text-teal-primary' : 'text-white/25'}`}
                    aria-hidden
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-white/55">
              {readyCount}/3 signals ready for a high-quality publish.
            </p>
          </div>
        </div>
      </motion.aside>
    </div>
  )
}
