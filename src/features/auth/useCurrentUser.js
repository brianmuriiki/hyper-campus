import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useAuthStore } from '../../store/authStore'

async function fetchCurrentUser() {
  const { user } = await api('/users/me')
  return user
}

export function useCurrentUser() {
  const userId = useAuthStore((s) => s.session?.user?.id)

  return useQuery({
    queryKey: ['currentUser', userId],
    queryFn: fetchCurrentUser,
    enabled: !!userId,
  })
}
