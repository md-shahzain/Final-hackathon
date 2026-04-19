import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Award, Medal, Star } from 'lucide-react'
import { isFirebaseConfigured } from '../services/firebase'
import { subscribeTopHelpers } from '../services/userService'
import { SEED_LEADERBOARD } from '../data/seedCommunity'

function badgeLabel(row) {
  const b = row.badges
  if (Array.isArray(b) && b.length) return String(b[0])
  return 'Helper'
}

export default function Leaderboard() {
  const cloud = isFirebaseConfigured()
  const [rows, setRows] = useState(() => (cloud ? null : SEED_LEADERBOARD))

  useEffect(() => {
    if (!cloud) return undefined
    return subscribeTopHelpers(
      (list) => setRows(list),
      () => setRows([]),
    )
  }, [cloud])

  const ranked = useMemo(() => {
    const base = rows ?? []
    return base.map((r, i) => ({
      rank: i + 1,
      id: r.id ?? `row-${i}`,
      name: String(r.name ?? 'Member'),
      score: typeof r.trustScore === 'number' ? r.trustScore : 0,
      badge: badgeLabel(r),
      contributions: typeof r.contributions === 'number' ? r.contributions : 0,
    }))
  }, [rows])

  const loading = cloud && rows === null

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl-custom bg-charcoal p-10 text-white shadow-soft md:p-12"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          Leaderboard
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-[2rem]">
          Trust-backed rankings
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-white/70">
          {cloud
            ? 'Ordered by contributions from your Firestore directory — the same profiles members update on their own.'
            : 'Preview layout with sample standings. Connect Firebase to rank your real community.'}
        </p>
      </motion.section>

      <section className="overflow-hidden rounded-xl-custom border border-charcoal/8 bg-white shadow-soft">
        <div className="hidden border-b border-charcoal/8 bg-cream/90 px-8 py-4 text-xs font-semibold uppercase tracking-wide text-charcoal/55 sm:block">
          <div className="flex items-center gap-4">
            <span className="w-12 shrink-0">#</span>
            <span className="min-w-0 flex-1">Member</span>
            <span className="w-16 shrink-0 text-right">Trust</span>
            <span className="w-36 shrink-0">Badge</span>
            <span className="w-28 shrink-0 text-right">Contributions</span>
          </div>
        </div>
        {loading ? (
          <ul className="divide-y divide-charcoal/6 px-4 py-2 sm:px-8">
            {[0, 1, 2, 3].map((k) => (
              <li key={k} className="animate-pulse py-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-2xl bg-charcoal/10" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-32 rounded bg-charcoal/10" />
                    <div className="h-3 w-24 rounded bg-charcoal/5" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : ranked.length === 0 ? (
          <div className="px-8 py-14 text-center">
            <p className="font-medium text-charcoal">No members ranked yet</p>
            <p className="mt-2 text-sm text-charcoal/60">
              As people join and contribute, they appear here automatically.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block rounded-full bg-teal-primary px-6 py-2.5 text-sm font-semibold text-white"
            >
              Invite your team
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-charcoal/6">
            {ranked.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.03 * i }}
                className="flex flex-wrap items-center gap-3 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-charcoal text-sm font-bold text-white">
                  {r.rank === 1 ? (
                    <Medal className="h-5 w-5 text-amber-200" aria-hidden />
                  ) : r.rank === 2 ? (
                    <Award className="h-5 w-5 text-white/80" aria-hidden />
                  ) : (
                    <Star className="h-5 w-5 text-white/70" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1 font-semibold text-charcoal sm:font-semibold">
                  {r.name}
                </span>
                <span className="w-14 shrink-0 text-sm font-bold text-teal-primary sm:w-16 sm:text-right">
                  {r.score}%
                </span>
                <span className="min-w-0 max-w-[10rem] truncate rounded-full bg-teal-primary/10 px-2 py-1 text-xs font-semibold text-teal-primary ring-1 ring-teal-primary/20 sm:max-w-[9rem] sm:px-3">
                  {r.badge}
                </span>
                <span className="ml-auto text-sm font-medium text-charcoal/70 sm:ml-0 sm:w-28 sm:text-right">
                  {r.contributions}
                  <span className="text-charcoal/40 sm:hidden"> pts</span>
                </span>
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
