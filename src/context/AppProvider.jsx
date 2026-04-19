import { useCallback, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { AppContext } from './appContext'
import { auth, isFirebaseConfigured } from '../services/firebase'
import { signOutUser } from '../services/authService'
import {
  fetchUserProfile,
  mergeProfile,
  ensureUserProfile,
  updateUserProfile as pushUserProfile,
} from '../services/userService'

export function AppProvider({ children }) {
  const firebaseEnabled = isFirebaseConfigured()
  const [profile, setProfile] = useState(null)
  const [firebaseUser, setFirebaseUser] = useState(null)
  const [authResolved, setAuthResolved] = useState(!firebaseEnabled)

  const authLoading = firebaseEnabled && !authResolved

  const loadProfileForUser = useCallback(async (fbUser) => {
    let data = await fetchUserProfile(fbUser.uid)
    if (!data) {
      await ensureUserProfile(fbUser.uid, fbUser.email, {
        name: fbUser.email?.split('@')[0] ?? 'Member',
        role: 'both',
        location: '—',
        skills: ['General'],
        interests: '',
        onboardingDone: false,
      })
      data = await fetchUserProfile(fbUser.uid)
    }
    setProfile(mergeProfile(fbUser, data))
  }, [])

  useEffect(() => {
    if (!firebaseEnabled || !auth) {
      return undefined
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser)
      if (!fbUser) {
        setProfile(null)
        setAuthResolved(true)
        return
      }
      try {
        await loadProfileForUser(fbUser)
      } catch {
        setProfile(mergeProfile(fbUser, null))
      } finally {
        setAuthResolved(true)
      }
    })
    return () => unsub()
  }, [firebaseEnabled, loadProfileForUser])

  const signOut = useCallback(async () => {
    await signOutUser()
    if (!firebaseEnabled) {
      setProfile(null)
    }
  }, [firebaseEnabled])

  const updateProfile = useCallback(
    async (partial) => {
      if (firebaseUser) {
        await pushUserProfile(firebaseUser.uid, partial)
      }
      setProfile((prev) => (prev ? { ...prev, ...partial } : prev))
    },
    [firebaseUser],
  )

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      firebaseUser,
      firebaseEnabled,
      authLoading,
      signOut,
      updateProfile,
    }),
    [profile, firebaseUser, firebaseEnabled, authLoading, signOut, updateProfile],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
