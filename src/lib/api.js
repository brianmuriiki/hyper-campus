const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8010/api/v1').replace(/\/$/, '')
const SESSION_KEY = 'hc-api-session'

export function readStoredSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  window.dispatchEvent(new Event('hc-auth-change'))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  window.dispatchEvent(new Event('hc-auth-change'))
}
export function getAccessToken() { return readStoredSession()?.token || '' }

async function refreshSession() {
  const current = readStoredSession()
  if (!current?.refreshToken) return null
  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: current.refreshToken }),
  })
  if (!response.ok) { clearSession(); return null }
  const next = await response.json()
  saveSession(next)
  return next
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  let session = readStoredSession()
  if (session?.token) headers.set('Authorization', `Bearer ${session.token}`)
  const init = { ...options, headers }
  if (init.body && typeof init.body !== 'string' && !(init.body instanceof FormData)) init.body = JSON.stringify(init.body)
  let response = await fetch(`${API_BASE}${path}`, init)
  if (response.status === 401 && session?.refreshToken && !path.startsWith('/auth/')) {
    session = await refreshSession()
    if (session?.token) {
      headers.set('Authorization', `Bearer ${session.token}`)
      response = await fetch(`${API_BASE}${path}`, { ...init, headers })
    }
  }
  if (response.status === 204) return null
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error?.message || `Request failed (${response.status})`)
  return payload
}

export async function uploadApiFile(path, file, onProgress, contentType = file.type) {
  const send = (token) => new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', `${API_BASE}${path}`)
    if (token) request.setRequestHeader('Authorization', `Bearer ${token}`)
    request.setRequestHeader('Content-Type', contentType || 'application/octet-stream')
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress?.(Math.round(event.loaded / event.total * 100)) }
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) return reject(Object.assign(new Error(`Upload failed (${request.status})`), { status: request.status }))
      try { resolve(request.responseText ? JSON.parse(request.responseText) : null) } catch { resolve(null) }
    }
    request.onerror = () => reject(new Error('Upload connection failed.'))
    request.send(file)
  })
  const session = readStoredSession()
  try { return await send(session?.token) }
  catch (error) {
    if (error.status !== 401 || !session?.refreshToken) throw error
    const next = await refreshSession()
    if (!next?.token) throw error
    return send(next.token)
  }
}

export async function fetchApiFile(path) {
  const headers = new Headers()
  const session = readStoredSession()
  if (session?.token) headers.set('Authorization', `Bearer ${session.token}`)
  let response = await fetch(`${API_BASE}${path}`, { headers })
  if (response.status === 401 && session?.refreshToken) {
    const next = await refreshSession()
    if (next?.token) response = await fetch(`${API_BASE}${path}`, { headers: { Authorization: `Bearer ${next.token}` } })
  }
  if (!response.ok) throw new Error(`Download failed (${response.status})`)
  return response.blob()
}
