import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { api, readStoredSession } from '../lib/api'

const INITIAL_TIMEOUT_MS = 4000

export function useAuthListener() {
  const setSession = useAuthStore((s) => s.setSession)
  const setLoading = useAuthStore((s) => s.setLoading)

  useEffect(() => {
    let active = true
    const stored = readStoredSession()
    setSession(stored)
    if (!stored) setLoading(false)
    const timeout = setTimeout(() => { if (active) setLoading(false) }, INITIAL_TIMEOUT_MS)
    if (stored?.refreshToken) {
      api('/users/me').then(({ user }) => {
        if (active) setSession({ ...readStoredSession(), user })
      }).catch(() => {}).finally(() => { if (active) setLoading(false) })
    }
    const handleAuthChange = () => setSession(readStoredSession())
    window.addEventListener('hc-auth-change', handleAuthChange)
    window.addEventListener('storage', handleAuthChange)

    return () => {
      clearTimeout(timeout)
      active = false
      window.removeEventListener('hc-auth-change', handleAuthChange)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [setSession, setLoading])
}
