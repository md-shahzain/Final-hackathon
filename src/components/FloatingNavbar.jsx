import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  Medal,
  MessageSquareText,
  PlusSquare,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useApp } from '../hooks/useApp'

const marketingLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/leaderboard', label: 'Leaderboard', icon: Medal },
]

const appLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/create', label: 'Create', icon: PlusSquare },
  { to: '/messages', label: 'Messages', icon: MessageSquareText },
  { to: '/leaderboard', label: 'Ranks', icon: Medal },
  { to: '/onboarding', label: 'Onboarding', icon: Sparkles },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

function navClass({ isActive }) {
  return [
    'whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm',
    isActive
      ? 'bg-teal-primary/15 text-charcoal shadow-sm'
      : 'text-charcoal/72 hover:bg-charcoal/5 hover:text-charcoal',
  ].join(' ')
}

export function FloatingNavbar({ variant = 'app' }) {
  const navigate = useNavigate()
  const { firebaseEnabled, firebaseUser, authLoading, profile, signOut } = useApp()
  const links = variant === 'marketing' ? marketingLinks : appLinks
  const isAuthed = firebaseEnabled ? Boolean(firebaseUser) : Boolean(profile)
  const showAppSignIn =
    variant === 'app' &&
    firebaseEnabled &&
    !authLoading &&
    !firebaseUser

  async function handleLogout() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 flex justify-center px-3 pt-5 sm:px-4 sm:pt-6">
      <motion.nav
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto flex w-full max-w-6xl flex-col gap-3 rounded-[28px] border border-white/60 bg-white/75 px-3 py-2.5 shadow-nav backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:px-4"
      >
        <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-primary text-sm font-bold text-white">
            H
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-charcoal">
            HelpHub AI
          </span>
        </NavLink>

        <div className="-mx-1 flex max-w-[calc(100vw-2rem)] flex-wrap items-center justify-end gap-1 overflow-x-auto pb-1 sm:mx-0 sm:justify-end sm:pb-0">
          {links.map((link) => (
            <NavLink key={link.to + link.label} to={link.to} className={navClass}>
              <span className="inline-flex items-center gap-1.5">
                <link.icon className="h-3.5 w-3.5" aria-hidden />
                {link.label}
              </span>
            </NavLink>
          ))}
          {((variant === 'marketing' && !isAuthed) || showAppSignIn) && (
            <NavLink
              to="/auth"
              className={({ isActive }) =>
                [
                  'ml-1 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  isActive
                    ? 'bg-teal-primary text-white'
                    : 'bg-teal-primary text-white hover:bg-teal-primary/90',
                ].join(' ')
              }
            >
              Sign in
            </NavLink>
          )}
          {isAuthed && !authLoading && (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-charcoal/12 bg-white/90 px-3 py-2 text-xs font-semibold text-charcoal/85 shadow-sm transition hover:bg-cream-soft sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Log out
            </button>
          )}
        </div>
      </motion.nav>
    </header>
  )
}
