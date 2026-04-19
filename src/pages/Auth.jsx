import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ChevronDown, Lock, Mail, User } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import { formatAuthError } from '../services/authErrors'
import { signInWithEmail, registerWithEmail, signOutUser } from '../services/authService'
import { ensureUserProfile } from '../services/userService'
import { Button } from '../components/ui/Button'
import { Field, Input, Select } from '../components/ui/Field'

export default function Auth() {
  const navigate = useNavigate()
  const { setProfile, firebaseEnabled, firebaseUser } = useApp()
  const [mode, setMode] = useState('signin')
  const [step, setStep] = useState(1)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [fullName, setFullName] = useState('')
  const [location, setLocation] = useState('Karachi')
  const [role, setRole] = useState('both')
  const [skillsLine, setSkillsLine] = useState('General')
  const [interestsLine, setInterestsLine] = useState('')

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [pending, setPending] = useState(false)
  const passwordStrength =
    password.length >= 10 ? 'Strong' : password.length >= 6 ? 'Good' : 'Weak'

  useEffect(() => {
    if (firebaseEnabled && firebaseUser) {
      navigate('/dashboard', { replace: true })
    }
  }, [firebaseEnabled, firebaseUser, navigate])

  const skillsArray = skillsLine
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  async function submitLocalProfile() {
    setProfile({
      id: 'local-member',
      name: fullName.trim() || email.split('@')[0] || 'Member',
      email: email.trim() || 'community@helphub.ai',
      role,
      location: location.trim() || '—',
      skills: skillsArray.length ? skillsArray : ['General'],
      interests: interestsLine.trim(),
      onboardingDone: true,
      trustScore: 100,
      contributions: 0,
      badges: ['Community Member'],
    })
    navigate('/dashboard')
  }

  async function handleSignIn(e) {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    if (!email.trim()) {
      setError('Enter your work email.')
      return
    }
    if (!password) {
      setError('Enter your password.')
      return
    }

    if (!firebaseEnabled) {
      await submitLocalProfile()
      return
    }

    setPending(true)
    try {
      await signInWithEmail(email.trim(), password)
      navigate('/dashboard')
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setPending(false)
    }
  }

  async function handleSignUpStep1(e) {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Enter your work email.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!firebaseEnabled) {
      setStep(2)
      return
    }
    setStep(2)
  }

  async function handleSignUpComplete(e) {
    e.preventDefault()
    setError('')
    if (!fullName.trim()) {
      setError('Add your display name.')
      return
    }

    if (!firebaseEnabled) {
      setPassword('')
      setConfirmPassword('')
      setMode('signin')
      setStep(1)
      setSuccessMessage(
        'Details save ho gayin. Ab Sign in dabayein — phir dashboard khulega (demo mode).',
      )
      return
    }

    if (!password) {
      setError('Password missing — go back to step 1.')
      return
    }

    setPending(true)
    try {
      const cred = await registerWithEmail(email.trim(), password)
      await ensureUserProfile(cred.user.uid, cred.user.email, {
        name: fullName.trim(),
        role,
        location: location.trim() || '—',
        skills: skillsArray.length ? skillsArray : ['General'],
        interests: interestsLine.trim(),
        onboardingDone: false,
      })
      // Firebase keeps the user signed in after register; sign out so they must sign in explicitly.
      await signOutUser()
      setPassword('')
      setConfirmPassword('')
      setMode('signin')
      setStep(1)
      setSuccessMessage(
        'Account created. Ab apna email aur password se Sign in karein — phir dashboard khulega.',
      )
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 pb-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.section
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center rounded-xl-custom bg-charcoal p-10 text-white shadow-soft lg:min-h-[560px] lg:p-12"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Community access
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-[2rem]">
            Enter the support network.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70 md:text-[15px]">
            {firebaseEnabled
              ? 'Email-based accounts with encrypted passwords, Firestore profiles, and session continuity across HelpHub.'
              : 'Preview the full sign-up journey locally. Add Firebase keys to persist accounts in the cloud.'}
          </p>
          <ul className="mt-10 space-y-4 text-sm text-white/75">
            {[
              'Role-based entry for Need help, Can help, or Both.',
              'Direct path into dashboard, requests, and community feed.',
              firebaseEnabled
                ? 'Secure authentication backed by Firebase Identity Platform.'
                : 'Connect VITE_FIREBASE_* env vars to enable persistent sessions.',
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-primary" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-5 text-xs leading-relaxed text-white/60">
            By continuing you agree to treat community data respectfully. For
            production, layer your own terms and privacy policy.
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl-custom border border-charcoal/8 bg-white p-8 shadow-soft md:p-12 lg:min-h-[560px]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Login / signup
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-charcoal md:text-[1.75rem]">
            Authenticate your community profile
          </h2>
          <p className="mt-3 text-sm text-charcoal/55">
            {mode === 'signup' && step === 2
              ? 'Step 2 of 2 — tell us how you want to participate.'
              : mode === 'signup'
                ? 'Step 1 of 2 — secure your account.'
                : 'Welcome back — use the email tied to your workspace.'}
          </p>

          {mode === 'signup' && (
            <div className="mt-6 flex items-center gap-3">
              {[1, 2].map((n) => (
                <div key={n} className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                      step >= n
                        ? 'bg-teal-primary text-white'
                        : 'bg-charcoal/6 text-charcoal/45'
                    }`}
                  >
                    {n}
                  </span>
                  {n === 1 ? <div className="h-px w-8 bg-charcoal/10" /> : null}
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex gap-2 rounded-full bg-cream p-1">
            {[
              { id: 'signin', label: 'Sign in' },
              { id: 'signup', label: 'Create account' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id)
                  setStep(1)
                  setError('')
                  setSuccessMessage('')
                }}
                aria-pressed={mode === tab.id}
                className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
                  mode === tab.id ? 'bg-white text-charcoal shadow-soft' : 'text-charcoal/55'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {mode === 'signin' && (
              <motion.form
                key="signin"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                onSubmit={handleSignIn}
                className="mt-10 space-y-6"
              >
                {successMessage && (
                  <p className="rounded-xl border border-teal-primary/25 bg-teal-primary/8 px-4 py-3 text-sm text-charcoal">
                    {successMessage}
                  </p>
                )}
                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                  </p>
                )}
                <Field label="Work email">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@company.com"
                  />
                </Field>
                <Field label="Password">
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </Field>
                <Button
                  type="submit"
                  loading={pending}
                  disabled={pending}
                  className="w-full"
                >
                  Sign in & open dashboard
                </Button>
              </motion.form>
            )}

            {mode === 'signup' && step === 1 && (
              <motion.form
                key="su1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSignUpStep1}
                className="mt-10 space-y-6"
              >
                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                  </p>
                )}
                <Field label="Email">
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@company.com"
                  />
                </Field>
                <Field label="Password (min 6 characters)">
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
                <p className="text-xs text-charcoal/55">Password strength: {passwordStrength}</p>
                <Field label="Confirm password">
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
                <Button type="submit" className="w-full">
                  Continue
                </Button>
              </motion.form>
            )}

            {mode === 'signup' && step === 2 && (
              <motion.form
                key="su2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSignUpComplete}
                className="mt-10 space-y-6"
              >
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-charcoal/70 hover:text-charcoal"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  Back to credentials
                </button>
                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                  </p>
                )}
                <Field label="Display name">
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="How you appear to the community"
                  />
                </Field>
                <Field label="Home base">
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, timezone, or Remote"
                  />
                </Field>
                <Field label="Primary role">
                  <div className="relative mt-2">
                    <Select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="need">Need help</option>
                      <option value="help">Can help</option>
                      <option value="both">Both</option>
                    </Select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
                  </div>
                </Field>
                <Field label="Skills (comma separated)">
                  <Input
                    value={skillsLine}
                    onChange={(e) => setSkillsLine(e.target.value)}
                    placeholder="e.g. Figma, React, public speaking"
                  />
                </Field>
                <Field label="Interests (optional)">
                  <Input
                    value={interestsLine}
                    onChange={(e) => setInterestsLine(e.target.value)}
                    placeholder="What you want to learn or champion"
                  />
                </Field>
                <Button
                  type="submit"
                  loading={pending}
                  disabled={pending}
                  className="w-full"
                >
                  Create account
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.section>
      </div>
    </div>
  )
}
