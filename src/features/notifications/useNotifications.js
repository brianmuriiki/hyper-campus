import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listNotifications, markRead } from './api'
import { useAuthStore } from '../../store/authStore'

export function useNotifications() {
  const userId = useAuthStore((s) => s.session?.user?.id)
  const query = useQuery({
    queryKey: ['notifications', userId],
    queryFn: listNotifications,
    enabled: !!userId,
    refetchInterval: 15000,
  })

  return query
}

export function useMarkRead() {
  const userId = useAuthStore((s) => s.session?.user?.id)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (notificationId) => markRead(notificationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', userId] }),
  })
}
