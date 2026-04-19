import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../hooks/useApp'

export default function Profile() {
  const {
    profile,
    firebaseEnabled,
    firebaseUser,
    authLoading,
    updateProfile,
    signOut,
  } = useApp()

  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [skills, setSkills] = useState('')
  const [interests, setInterests] = useState('Mentoring, UI craft, career prep')

  /* eslint-disable react-hooks/set-state-in-effect -- sync local form state when profile loads from Firebase */
  useEffect(() => {
    if (!profile) return
    setName(profile.name)
    setLocation(profile.location)
    setSkills(profile.skills.join(', '))
    setInterests(profile.interests || '')
  }, [profile])
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleSave(e) {
    e.preventDefault()
    if (!profile) return
    const nextSkills = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    await updateProfile({
      name: name.trim() || profile.name,
      location: location.trim() || profile.location,
      skills: nextSkills.length ? nextSkills : profile.skills,
      interests: interests.trim(),
    })
  }

  if (firebaseEnabled && !authLoading && !firebaseUser) {
    return (
      <div className="rounded-xl-custom border border-charcoal/8 bg-white p-12 text-center shadow-soft">
        <p className="text-lg font-semibold text-charcoal">Sign in to view your profile</p>
        <p className="mt-2 text-sm text-charcoal/60">
          Firebase is enabled — use the auth page to continue.
        </p>
        <Link
          to="/auth"
          className="mt-6 inline-block rounded-full bg-teal-primary px-6 py-3 text-sm font-semibold text-white"
        >
          Go to sign in
        </Link>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="rounded-xl-custom border border-charcoal/8 bg-white p-12 text-center shadow-soft">
        <p className="text-charcoal/70">Loading profile…</p>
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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
              Profile
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-[2rem]">
              {profile.name}
            </h1>
            <p className="mt-2 text-sm text-white/65">
              {profile.role} • {profile.location}
            </p>
          </div>
          {firebaseUser && (
            <button
              type="button"
              onClick={() => signOut()}
              className="rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              Sign out
            </button>
          )}
        </div>
      </motion.section>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl-custom border border-charcoal/8 bg-white p-8 shadow-soft md:p-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Public profile
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal">
            Skills and reputation
          </h2>

          <div className="mt-8 divide-y divide-charcoal/10">
            <div className="flex items-center justify-between py-4 text-sm">
              <span className="text-charcoal/70">Trust score</span>
              <span className="text-lg font-bold text-charcoal">
                {profile.trustScore}%
              </span>
            </div>
            <div className="flex items-center justify-between py-4 text-sm">
              <span className="text-charcoal/70">Contributions</span>
              <span className="text-lg font-bold text-charcoal">
                {profile.contributions}
              </span>
            </div>
          </div>

          {profile.interests ? (
            <div className="mt-8">
              <p className="text-xs font-semibold text-charcoal/60">Interests</p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                {profile.interests}
              </p>
            </div>
          ) : null}

          <div className="mt-8">
            <p className="text-xs font-semibold text-charcoal/60">Skills</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-teal-primary/10 px-3 py-1 text-xs font-medium text-teal-primary"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <p className="text-xs font-semibold text-charcoal/60">Badges</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-medium text-emerald-900"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-xl-custom border border-charcoal/8 bg-white p-8 shadow-soft md:p-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
            Edit profile
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal">
            Update your identity
          </h2>

          <form onSubmit={handleSave} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-charcoal/80">
                Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white py-3 px-4 text-sm outline-none ring-teal-primary/25 focus:ring-2"
                />
              </label>
              <label className="block text-xs font-medium text-charcoal/80">
                Location
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white py-3 px-4 text-sm outline-none ring-teal-primary/25 focus:ring-2"
                />
              </label>
            </div>
            <label className="block text-xs font-medium text-charcoal/80">
              Skills
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white py-3 px-4 text-sm outline-none ring-teal-primary/25 focus:ring-2"
              />
            </label>
            <label className="block text-xs font-medium text-charcoal/80">
              Interests
              <input
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white py-3 px-4 text-sm outline-none ring-teal-primary/25 focus:ring-2"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-teal-primary to-teal-700 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:opacity-95"
            >
              Save profile
            </button>
          </form>
        </motion.section>
      </div>
    </div>
  )
}
