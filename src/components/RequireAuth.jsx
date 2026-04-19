import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../hooks/useApp'

export function RequireAuth() {
  const { firebaseEnabled, firebaseUser, authLoading, profile } = useApp()
  const location = useLocation()

  const authed = firebaseEnabled ? Boolean(firebaseUser) : Boolean(profile)

  if (firebaseEnabled && authLoading) {
    return null
  }

  if (!authed) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

