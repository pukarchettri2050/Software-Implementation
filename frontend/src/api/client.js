function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return null
}

function isUnsafeMethod(method) {
  return !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method.toUpperCase())
}

const API_BASE = (import.meta?.env?.VITE_API_BASE || '').replace(/\/$/, '')

function withBase(path) {
  if (!API_BASE) return path
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE}${path}`
}

async function request(path, { method = 'GET', headers = {}, body, json = true } = {}) {
  const finalHeaders = { ...headers }

  if (json && body && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json'
    body = JSON.stringify(body)
  }

  if (isUnsafeMethod(method)) {
    const csrfToken = getCookie('csrftoken')
    if (csrfToken) finalHeaders['X-CSRFToken'] = csrfToken
  }

  const res = await fetch(withBase(path), {
    method,
    headers: finalHeaders,
    body,
    credentials: 'include'
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json().catch(() => null) : await res.text().catch(() => null)

  if (!res.ok) {
    const message = (data && (data.detail || data.error)) || res.statusText || 'Request failed'
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }

  return data
}

export const api = {
  csrf: () => request('/api/csrf/', { method: 'GET', json: true }),
  me: () => request('/api/me/', { method: 'GET', json: true }),
  login: (payload) => request('/api/auth/login/', { method: 'POST', body: payload, json: true }),
  logout: () => request('/api/auth/logout/', { method: 'POST', body: {}, json: true }),
  register: (payload) => request('/api/auth/register/', { method: 'POST', body: payload, json: true }),

  listArtifacts: () => request('/api/artifacts/', { method: 'GET', json: true }),
  createArtifact: (formData) => request('/api/artifacts/', { method: 'POST', body: formData, json: false }),
  deleteArtifact: (id) => request(`/api/artifacts/${id}/`, { method: 'DELETE', json: false }),

  listProjects: () => request('/api/projects/', { method: 'GET', json: true }),
  createProject: (payload) => request('/api/projects/', { method: 'POST', body: payload, json: true }),

  listCollaborations: () => request('/api/collaborations/', { method: 'GET', json: true }),
  createCollaboration: (payload) => request('/api/collaborations/', { method: 'POST', body: payload, json: true }),
  deleteCollaboration: (id) => request(`/api/collaborations/${id}/`, { method: 'DELETE', json: false }),
}
