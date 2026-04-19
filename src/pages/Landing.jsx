import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  MessageCircle,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'

export default function Landing() {
  return (
    <div className="space-y-16 md:space-y-24">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl-custom border border-charcoal/5 bg-charcoal p-10 text-white shadow-soft md:p-14"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          HelpHub AI
        </p>
        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight md:text-4xl lg:text-[2.75rem] lg:leading-tight">
          The calmest way to run a high-trust helper community
        </h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
          Pair requesters with the right mentors, route urgency before it escalates,
          and ship a polished operator experience — messaging, rankings, and requests
          wired to one Firestore backbone.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-full bg-teal-primary px-7 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-teal-primary/90"
          >
            Start free
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold text-white/90 transition hover:bg-white/10"
          >
            View live feed
          </Link>
        </div>
        <div className="mt-12 grid gap-4 border-t border-white/10 pt-10 sm:grid-cols-3">
          {[
            { label: 'Modules shipped', value: '9+', hint: 'dashboard to messaging' },
            { label: 'Realtime surfaces', value: '5', hint: 'Firestore listeners' },
            { label: 'Smart hints', value: '3', hint: 'urgency, tags, summaries' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/5 px-5 py-4">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-teal-primary/90">
                {s.label}
              </p>
              <p className="mt-2 text-xs text-white/50">{s.hint}</p>
            </div>
          ))}
        </div>
      </motion.section>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'Risk-aware triage',
            body: 'Keyword intelligence highlights what needs executive attention without blasting every helper.',
            icon: Shield,
          },
          {
            title: 'Reputation in context',
            body: 'Trust scores, badges, and contributions stay visible from leaderboard to profile.',
            icon: Sparkles,
          },
          {
            title: 'Moments that close loops',
            body: 'Direct messaging keeps matches from going cold once someone picks up a thread.',
            icon: MessageCircle,
          },
        ].map((item, i) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="rounded-xl-custom border border-charcoal/8 bg-white p-8 shadow-soft"
          >
            <item.icon
              className="h-5 w-5 text-teal-primary"
              strokeWidth={1.75}
              aria-hidden
            />
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-charcoal">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{item.body}</p>
          </motion.article>
        ))}
      </section>

      <section className="rounded-xl-custom border border-charcoal/8 bg-white p-10 shadow-soft md:p-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Platform map
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-charcoal md:text-3xl">
            Everything a serious community desk expects
          </h2>
          <p className="mt-4 text-sm text-charcoal/60">
            Each route is intentionally scoped — combine them for demos, pilots, or
            production rollouts.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BarChart3,
              title: 'Dashboard',
              body: 'Operational metrics fed from the same request stream as the feed.',
            },
            {
              icon: Users,
              title: 'Explore & Create',
              body: 'Publish help threads with live preview on urgency and suggested tags.',
            },
            {
              icon: Zap,
              title: 'Leaderboard',
              body: 'Trust-weighted standings backed by Firestore user profiles.',
            },
            {
              icon: MessageCircle,
              title: 'Messages',
              body: '1:1 threads with previews, history, and recipient-aware delivery.',
            },
            {
              icon: Shield,
              title: 'Onboarding & profile',
              body: 'Structured intake flows so new voices appear complete on day one.',
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.04 * i }}
              className="rounded-2xl border border-charcoal/6 bg-cream/60 p-6"
            >
              <item.icon className="h-5 w-5 text-teal-primary" strokeWidth={1.75} />
              <h3 className="mt-4 font-semibold text-charcoal">{item.title}</h3>
              <p className="mt-2 text-sm text-charcoal/60">{item.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 rounded-xl-custom bg-charcoal p-10 text-white md:grid-cols-2 md:items-center md:p-14">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Ready when your Firebase project is
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Drop keys into <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env.local</code>,
            deploy security rules once, and the interface switches from preview data to
            your org&apos;s production signals.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Link
            to="/auth"
            className="inline-flex justify-center rounded-full bg-teal-primary px-8 py-3.5 text-center text-sm font-semibold text-white shadow-soft"
          >
            Launch workspace
          </Link>
          <Link
            to="/explore"
            className="inline-flex justify-center rounded-full border border-white/25 px-8 py-3.5 text-center text-sm font-semibold text-white/90 hover:bg-white/5"
          >
            Browse requests
          </Link>
        </div>
      </section>
    </div>
  )
}
