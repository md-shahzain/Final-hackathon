import { useLocation } from 'react-router-dom'

/**
 * Marketing-style nav on landing + auth; app nav elsewhere.
 */
export function useRouteVariant() {
  const { pathname } = useLocation()
  if (pathname === '/' || pathname === '/auth') return 'marketing'
  return 'app'
}
