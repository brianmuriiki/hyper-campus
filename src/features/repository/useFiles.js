import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteFile, listFiles, uploadFile } from './api'
import { useAuthStore } from '../../store/authStore'
import { ingestionUrl } from '../../lib/ingestionUrl'

export function useFiles(unitId) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['files', unitId],
    queryFn: () => listFiles(unitId),
    enabled: !!unitId,
  })

  // Poll ingestion state while this unit is open.
  useEffect(() => {
    if (!unitId) return
    const timer = setInterval(() => queryClient.invalidateQueries({ queryKey: ['files', unitId] }), 4000)
    return () => clearInterval(timer)
  }, [unitId, queryClient])

  return query
}

export function useUploadFile(unitId) {
  const queryClient = useQueryClient()
  const userId = useAuthStore((s) => s.session?.user?.id)

  const [progress, setProgress] = useState(0)
  const mutation = useMutation({
    mutationFn: async ({ file }) => {
      setProgress(0)
      return uploadFile({ file, unitId, onProgress: setProgress })
    },
    onSuccess: () => {
      setProgress(100)
      queryClient.invalidateQueries({ queryKey: ['files', unitId] })
      queryClient.invalidateQueries({ queryKey: ['units', userId] })
    },
  })

  return { ...mutation, progress }
}

export function useDeleteFile(unitId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', unitId] })
    },
  })
}
