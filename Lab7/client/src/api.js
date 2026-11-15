// All calls go to the Express + MongoDB server (server/server.js)
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    const err = new Error((data && data.message) || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

const qs = (force) => (force ? '?force=true' : '')

export const api = {
  list: () => request('/defects'),
  search: (term) => request(`/defects/search/${encodeURIComponent(term)}`),
  create: (body, force) => request(`/defects${qs(force)}`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body, force) => request(`/defects/${id}${qs(force)}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/defects/${id}`, { method: 'DELETE' }),
}
