import { api } from '../../lib/api'
export async function listNotifications() { return (await api('/notifications')).notifications }
export async function markRead(notificationId) { return api(`/notifications/${notificationId}/read`, { method: 'POST' }) }
