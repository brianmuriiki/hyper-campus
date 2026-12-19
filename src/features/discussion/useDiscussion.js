import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getOrCreateAutoRoom, listRooms, createRoom, closeRoom, deleteRoom,
  listMessages, sendRoomMessage, deleteRoomMessage, muteUser, unmuteUser,
  listCohortMembers, addRoomMembers,
  listPendingInvites, respondToInvite,
  startCallRecord, endCallRecord, listActiveCalls, getActiveCallForRoom,
} from './api'
import { useAuthStore } from '../../store/authStore'
import { listPresence, touchPresence } from './api'

export function useAutoRoom(enabled = true) {
  return useQuery({
    queryKey: ['autoRoom'],
    queryFn: getOrCreateAutoRoom,
    staleTime: Infinity,
    enabled,
    retry: false,
  })
}

export function useRooms(year, course) {
  return useQuery({
    queryKey: ['discussionRooms', year, course],
    queryFn: () => listRooms(year, course),
    enabled: !!year && !!course,
  })
}

export function useCreateRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ name, year, course, memberIds }) => createRoom({ name, year, course, memberIds }),
    onSuccess: (room) => queryClient.invalidateQueries({ queryKey: ['discussionRooms', room.year, room.course] }),
  })
}

export function useCloseRoom(year, course) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: closeRoom,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['discussionRooms', year, course] }),
  })
}

export function useDeleteRoom(year, course) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['discussionRooms', year, course] }),
  })
}

export function useRoomMessages(roomId) {
  const query = useQuery({
    queryKey: ['roomMessages', roomId],
    queryFn: () => listMessages(roomId),
    enabled: !!roomId,
    refetchInterval: 3000,
  })

  return query
}

export function useSendRoomMessage(roomId) {
  return useMutation({
    mutationFn: (content) => sendRoomMessage({ roomId, content }),
  })
}

export function useDeleteRoomMessage(roomId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRoomMessage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomMessages', roomId] }),
  })
}

export function useMuteUser(roomId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (targetUserId) => muteUser({ roomId, userId: targetUserId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomMutes', roomId] }),
  })
}

export function useUnmuteUser(roomId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (targetUserId) => unmuteUser({ roomId, userId: targetUserId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomMutes', roomId] }),
  })
}

export function usePresence(roomId, currentUser) {
  const query = useQuery({ queryKey: ['roomPresence', roomId], queryFn: () => listPresence(roomId), enabled: !!roomId && !!currentUser, refetchInterval: 15000 })
  useEffect(() => {
    if (!roomId || !currentUser) return
    touchPresence(roomId).catch(() => {})
    const timer = setInterval(() => touchPresence(roomId).catch(() => {}), 30000)
    return () => clearInterval(timer)
  }, [roomId, currentUser])
  return query.data || []
}

export function useCohortMembers(year, course) {
  return useQuery({
    queryKey: ['cohortMembers', year, course],
    queryFn: () => listCohortMembers(year, course),
    enabled: !!year && !!course,
  })
}

export function useAddRoomMembers() {
  return useMutation({ mutationFn: addRoomMembers })
}

export function usePendingInvites(userId) {
  const query = useQuery({
    queryKey: ['roomInvites', userId],
    queryFn: () => listPendingInvites(userId),
    enabled: !!userId,
    refetchInterval: 15000,
  })

  return query
}

export function useRespondToInvite(userId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: respondToInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomInvites', userId] }),
  })
}

export function useActiveCalls(userId) {
  const query = useQuery({
    queryKey: ['activeCalls', userId],
    queryFn: listActiveCalls,
    enabled: !!userId,
    refetchInterval: 10000,
  })

  return query
}

export function useActiveCallForRoom(roomId) {
  const query = useQuery({
    queryKey: ['roomCall', roomId],
    queryFn: () => getActiveCallForRoom(roomId),
    enabled: !!roomId,
    refetchInterval: 10000,
  })

  return query
}

export function useStartCall(roomId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (meetUrl) => startCallRecord({ roomId, meetUrl }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomCall', roomId] }),
  })
}

export function useEndCall(roomId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => endCallRecord(roomId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roomCall', roomId] }),
  })
}
