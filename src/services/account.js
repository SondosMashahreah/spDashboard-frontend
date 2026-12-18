const url = new URL(import.meta.env.VITE_API_BASE_URL || '/api/v1', window.location.href)
const local = ['127.0.0.1', 'localhost']
if (local.includes(location.hostname) && local.includes(url.hostname)) {
  // Keep the local API and browser on the same site for the HttpOnly cookie.
  url.hostname = location.hostname
  if (!import.meta.env.VITE_API_BASE_URL) url.port = '9000'
}

export async function request(path, body) {
  const response = await fetch(url.href.replace(/\/$/, '') + path, {
    method: body ? 'POST' : 'GET',
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    ...(body && {
      headers: { 'Content-Type': 'application/json', 'X-SolarGuard': '1' },
      body: JSON.stringify(body),
    }),
  })
  if (!response.ok) {
    const error = new Error('Request failed')
    error.status = response.status
    throw error
  }
  return response.json()
}
