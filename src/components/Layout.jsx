import { Link, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingNavbar } from './FloatingNavbar'
import { useRouteVariant } from '../hooks/useRouteVariant'
import { useApp } from '../hooks/useApp'
import { Button } from './ui/Button'

export function Layout() {
  const { pathname } = useLocation()
  const variant = useRouteVariant()
  const { firebaseEnabled, firebaseUser, authLoading } = useApp()
  const showFirebaseHint =
    firebaseEnabled && !authLoading && !firebaseUser && pathname !== '/auth'
  const showOfflineDataWarning = !firebaseEnabled && pathname !== '/auth'

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-cream">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,161,140,0.08),transparent_30%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.14),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.5),rgba(255,255,255,0))]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-teal-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-lime-200/20 blur-3xl"
        aria-hidden
      />

      <FloatingNavbar variant={variant} />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-32 sm:pt-36">
        {showOfflineDataWarning && (
          <div className="mb-6 rounded-[28px] border border-amber-200/90 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm sm:px-5">
            <p className="font-semibold">Firebase connect nahi hai — Cloud Firestore par data save nahi ho raha</p>
            <p className="mt-1 text-amber-900/85">
              Root folder mein <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">.env.local</code> banayein,
              <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">.env.example</code> se copy karke saari{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">VITE_FIREBASE_*</code> keys paste karein (comma / extra
              quotes na hon). Phir dev server <strong className="font-semibold">band karke dubara</strong>{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">npm run dev</code> chalayein. Abhi data sirf is
              browser ki local storage mein ja raha hai.
            </p>
          </div>
        )}
        {showFirebaseHint && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/60 bg-white/70 px-4 py-3 text-sm text-charcoal shadow-soft backdrop-blur-md sm:px-5">
            <span className="max-w-2xl text-charcoal/75">
              Cloud workspace is ready — sign in to publish requests and sync your
              profile everywhere.
            </span>
            <Link to="/auth">
              <Button className="shrink-0 px-4 py-2 text-xs">Sign in</Button>
            </Link>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
