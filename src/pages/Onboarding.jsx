import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import { Button } from '../components/ui/Button'
import { Field, Input, Select } from '../components/ui/Field'

export default function Onboarding() {
  const navigate = useNavigate()
  const { profile, firebaseUser, firebaseEnabled, authLoading, updateProfile } = useApp()
  const [skills, setSkills] = useState('')
  const [interests, setInterests] = useState('')
  const [location, setLocation] = useState('')
  const [role, setRole] = useState('both')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  /* eslint-disable react-hooks/set-state-in-effect -- hydrate form when Firestore profile arrives */
  useEffect(() => {
    if (!profile) return
    setSkills(profile.skills.join(', '))
    setLocation(profile.location || '')
    setRole(typeof profile.role === 'string' ? profile.role : 'both')
    setInterests(profile.interests || '')
  }, [profile])
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!profile) {
      setError('Profile not ready.')
      return
    }
    const nextSkills = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    setPending(true)
    try {
      await updateProfile({
        skills: nextSkills.length ? nextSkills : profile.skills,
        interests: interests.trim(),
        location: location.trim() || profile.location,
        role,
        onboardingDone: true,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setPending(false)
    }
  }

  if (firebaseEnabled && !authLoading && !firebaseUser) {
    return (
      <div className="rounded-xl-custom border border-charcoal/8 bg-white p-12 text-center shadow-soft">
        <p className="font-semibold text-charcoal">Sign in to continue onboarding</p>
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="mt-6 rounded-full bg-teal-primary px-6 py-3 text-sm font-semibold text-white"
        >
          Go to sign in
        </button>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="rounded-xl-custom border border-charcoal/8 p-12 text-center shadow-soft">
        <p className="text-charcoal/70">Loading…</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl-custom bg-charcoal p-10 text-white shadow-soft md:p-12"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          Onboarding
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-[2rem]">
          Shape how you show up in the community
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-white/70">
          Skills and interests power matching, suggested tags, and leaderboards — invest two
          minutes once and stay aligned everywhere.
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl rounded-xl-custom border border-charcoal/8 bg-white p-8 shadow-soft md:p-10"
      >
        <div className="flex items-start gap-3 rounded-2xl border border-teal-primary/20 bg-teal-primary/5 px-4 py-3 text-sm text-charcoal/80">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-primary" />
          <span>
            You can revisit this anytime from the profile page. Saving marks your
            onboarding as complete.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <Field label="Primary role">
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="need">Need help</option>
              <option value="help">Can help</option>
              <option value="both">Both</option>
            </Select>
          </Field>

          <Field label="City or region">
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Karachi, Berlin, Remote"
            />
          </Field>

          <Field label="Skills (comma separated)">
            <Input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Figma, React, public speaking…"
            />
          </Field>

          <Field label="Interests">
            <Input
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="Hackathons, accessibility, career switching…"
            />
          </Field>

          <Button
            type="submit"
            loading={pending}
            disabled={pending}
            className="w-full"
          >
            Finish onboarding
          </Button>
        </form>
      </motion.section>
    </div>
  )
}
