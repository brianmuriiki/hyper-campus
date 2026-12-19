import { api, uploadSignedFile } from '../../lib/api'
import { MIME_TYPES_BY_EXTENSION } from '../../lib/fileTypes'

export async function listUnits() {
  return (await api('/units')).units.map((unit) => ({ ...unit, files: [{ count: unit.file_count }] }))
}

export async function getUnit(unitId) {
  return (await api(`/units/${unitId}`)).unit
}

export async function createUnit({ name, course }) {
  return (await api('/units', { method: 'POST', body: { name, course } })).unit
}

export async function listFiles(unitId) {
  return (await api(`/units/${unitId}/files`)).files
}

export async function uploadFile({ file, unitId, onProgress }) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  const contentType = MIME_TYPES_BY_EXTENSION[ext] || file.type || 'application/octet-stream'
  const { file: record, uploadUrl } = await api(`/units/${unitId}/files/upload`, {
    method: 'POST', body: { filename: file.name, contentType, byteSize: file.size },
  })
  try {
    await uploadSignedFile(uploadUrl, file, onProgress, contentType)
    return (await api(`/files/${record.id}/complete`, { method: 'POST' })).file
  } catch (error) {
    await api(`/files/${record.id}`, { method: 'DELETE' }).catch(() => {})
    throw error
  }
}

export async function deleteFile({ fileId }) {
  await api(`/files/${fileId}`, { method: 'DELETE' })
}
export async function deleteUnit({ unitId }) {
  await api(`/units/${unitId}`, { method: 'DELETE' })
}
export async function getSignedUrl(fileId) {
  return (await api(`/files/${fileId}/download`)).downloadUrl
}
