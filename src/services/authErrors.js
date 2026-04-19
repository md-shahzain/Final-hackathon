/** @param {unknown} err */
export function formatAuthError(err) {
  const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : ''
  const map = {
    'auth/email-already-in-use': 'This email is already registered. Try signing in instead.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/invalid-credential':
      'Email or password is incorrect. Check your details or reset your password in Firebase Console.',
    'auth/user-not-found': 'No account found for this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/weak-password': 'Use at least 6 characters for your password.',
    'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  }
  if (code && map[code]) return map[code]
  if (err instanceof Error && err.message) return err.message
  return 'Something went wrong. Please try again.'
}
