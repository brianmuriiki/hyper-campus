import { api } from '../../lib/api'
export async function getOrCreateAutoRoom() { return (await api('/discussions/auto-room')).room }
export async function listRooms(year,course) { return (await api(`/discussions/rooms?year=${year}&course=${encodeURIComponent(course)}`)).rooms }
export async function createRoom({name,year,course,memberIds=[]}) { return (await api('/discussions/rooms',{method:'POST',body:{name,year,course,memberIds}})).room }
export async function closeRoom(roomId) { return api(`/discussions/rooms/${roomId}`,{method:'PATCH',body:{closed:true}}) }
export async function deleteRoom(roomId) { return api(`/discussions/rooms/${roomId}`,{method:'DELETE'}) }
export async function getRoom(roomId) { return (await api(`/discussions/rooms/${roomId}`)).room }
export async function listMessages(roomId) { return (await api(`/discussions/rooms/${roomId}/messages`)).messages }
export async function markRoomMessagesRead(roomId) { return api(`/discussions/rooms/${roomId}/read`,{method:'POST'}) }
export async function sendRoomMessage({roomId,content}) { return api(`/discussions/rooms/${roomId}/messages`,{method:'POST',body:{content}}) }
export async function deleteRoomMessage(messageId) { return api(`/discussions/messages/${messageId}`,{method:'DELETE'}) }
export async function muteUser({roomId,userId}) { return api(`/discussions/rooms/${roomId}/mutes`,{method:'POST',body:{userId}}) }
export async function unmuteUser({roomId,userId}) { return api(`/discussions/rooms/${roomId}/mutes/${userId}`,{method:'DELETE'}) }
export async function listCohortMembers(year,course) { return (await api(`/discussions/cohort-members?year=${year}&course=${encodeURIComponent(course)}`)).members }
export async function addRoomMembers({roomId,memberIds}) { return api(`/discussions/rooms/${roomId}/members`,{method:'POST',body:{memberIds}}) }
export async function listPendingInvites() { return (await api('/discussions/invites')).invites }
export async function respondToInvite({inviteId,status}) { return api(`/discussions/invites/${inviteId}`,{method:'PATCH',body:{status}}) }
export async function startCallRecord({roomId,meetUrl}) { return api(`/discussions/rooms/${roomId}/call`,{method:'POST',body:{meetUrl}}) }
export async function endCallRecord(roomId) { return api(`/discussions/rooms/${roomId}/call`,{method:'DELETE'}) }
export async function listActiveCalls() { return (await api('/calls/active')).calls }
export async function getActiveCallForRoom(roomId) { return (await api(`/discussions/rooms/${roomId}/call`)).call }
export async function listPresence(roomId) { return (await api(`/discussions/rooms/${roomId}/presence`)).users }
export async function touchPresence(roomId) { return api(`/discussions/rooms/${roomId}/presence`,{method:'POST'}) }
