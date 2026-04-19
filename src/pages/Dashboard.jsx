import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, CalendarRange, Zap } from 'lucide-react'
import { isFirebaseConfigured } from '../services/firebase'
import { subscribeRequests } from '../services/requestService'
import { computeDashboardStats } from '../lib/requestAnalytics'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'

function StatSkeleton() {
  return (
    <Card className="p-8">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-6 h-9 w-16" />
      <Skeleton className="mt-3 h-4 w-full max-w-[200px]" />
    </Card>
  )
}

export default function Dashboard() {
  const cloud = isFirebaseConfigured()
  const [rawRequests, setRawRequests] = useState(null)

  useEffect(() => {
    return subscribeRequests(
      (rows) => setRawRequests(rows),
      () => setRawRequests([]),
    )
  }, [])

  const stats = useMemo(
    () => computeDashboardStats(rawRequests ?? []),
    [rawRequests],
  )

  const loading = rawRequests === null

  const cards = [
    {
      label: 'Open requests',
      value: stats.active,
      hint: 'Total threads currently in the community queue.',
      icon: BarChart3,
    },
    {
      label: 'New this week',
      value: stats.newThisWeek,
      hint: 'Fresh asks opened in the last seven days.',
      icon: CalendarRange,
    },
    {
      label: 'High priority',
      value: stats.highUrgency,
      hint: 'Flagged by the urgency engine for immediate visibility.',
      icon: Zap,
    },
  ]

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl-custom bg-charcoal p-10 text-white shadow-soft md:p-12"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          Dashboard
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-[2rem]">
          Live pulse on community demand
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-[15px]">
          {cloud
            ? 'Numbers update in real time from your Firestore workspace — the same source that powers Explore.'
            : 'Preview metrics from your local workspace. Connect Firebase to unlock the same view for your whole organization.'}
        </p>
      </motion.section>

      <section className="grid gap-6 md:grid-cols-3">
        {loading
          ? [0, 1, 2].map((k) => <StatSkeleton key={k} />)
          : cards.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
              >
                <Card className="p-8 shadow-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-primary">
                    {s.label}
                  </p>
                  <s.icon className="h-5 w-5 text-charcoal/35" strokeWidth={1.75} />
                </div>
                <p className="mt-6 text-3xl font-bold tracking-tight text-charcoal">
                  {s.value}
                </p>
                <p className="mt-2 text-sm text-charcoal/60">{s.hint}</p>
                </Card>
              </motion.div>
            ))}
      </section>
    </div>
  )
}
