export function ingestionUrl(path) {
  const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8010/api/v1').replace(/\/+$/, '')
  return `${baseUrl}/${path.replace(/^\/+/, '')}`
}
