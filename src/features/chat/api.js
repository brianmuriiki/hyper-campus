import { api, uploadApiFile, fetchApiFile } from '../../lib/api'

export async function listSessions() { return (await api('/chat/sessions')).sessions }
export async function createSession({ unitId, model }) { return (await api('/chat/sessions', { method: 'POST', body: { unitId, model } })).session }
export async function deleteSession(sessionId) { return api(`/chat/sessions/${sessionId}`, { method: 'DELETE' }) }
export async function togglePinSession({ sessionId, pinned }) { return api(`/chat/sessions/${sessionId}`, { method: 'PATCH', body: { pinned: !pinned } }) }
export async function renameSession({ sessionId, title }) { return api(`/chat/sessions/${sessionId}`, { method: 'PATCH', body: { title } }) }
export async function listMessages(sessionId) { return (await api(`/chat/sessions/${sessionId}/messages`)).messages }
export async function deleteMessage(messageId) { return api(`/chat/messages/${messageId}`, { method: 'DELETE' }) }
export async function togglePinMessage({ messageId, pinned }) { return api(`/chat/messages/${messageId}/pin`, { method: 'PATCH', body: { pinned: !pinned } }) }
export async function touchSession(sessionId, extraSeconds) { return api(`/chat/sessions/${sessionId}/heartbeat`, { method: 'POST', body: { seconds: extraSeconds } }) }

export async function uploadChatAttachment({ file, onProgress }) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  const typeByExt = { pdf:'application/pdf', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp',
    docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation' }
  const contentType = typeByExt[ext] || file.type
  const response = await api('/chat/attachments', { method: 'POST', body: { filename: file.name, contentType, byteSize: file.size } })
  await uploadApiFile(response.uploadUrl, file, onProgress, contentType)
  return response.attachment
}

export async function getAttachmentSignedUrl(storageKey) {
  const blob = await fetchApiFile(`/chat/attachments/${encodeURIComponent(storageKey)}`)
  return URL.createObjectURL(blob)
}
