import { api } from '../../lib/api'
export async function listUsers(filters = {}) {
  const params = new URLSearchParams(Object.entries(filters).filter(([,v]) => v))
  return (await api(`/admin/users?${params}`)).users
}
export async function setUserStatus({ userId, status, reason }) { return api(`/admin/users/${userId}/status`, { method: 'PATCH', body: { status, reason } }) }
export async function setModerator({ userId, year, course }) { return api(`/admin/users/${userId}/moderator`, { method: 'PATCH', body: { year, course } }) }
export async function removeModerator(userId) { return api(`/admin/users/${userId}/moderator`, { method: 'DELETE' }) }
export async function getMetrics() { return (await api('/admin/metrics')).metrics }
export async function listModerationLog() { return (await api('/admin/moderation-log')).log }
export async function sendNotification({ title, body, audience }) { return api('/admin/notifications', { method: 'POST', body: { title, body, audience } }) }
export async function listComplaints(status = '') { return (await api(`/admin/complaints${status ? `?status=${encodeURIComponent(status)}` : ''}`)).complaints }
export async function setComplaintStatus({ complaintId, status }) { return api(`/admin/complaints/${complaintId}/status`, { method: 'PATCH', body: { status } }) }
