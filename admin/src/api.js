const API_BASE = import.meta.env.VITE_API_BASE

function getToken() {
  return localStorage.getItem('smarttab_admin_token')
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse(res)
}

export async function authFetch(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
    ...(options.headers || {}),
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })
  return handleResponse(res)
}

export async function listDemoRequests() {
  return authFetch('/admin/demo-requests')
}

export async function listTenants() {
  return authFetch('/admin/tenants')
}

export async function createTenant(payload) {
  return authFetch('/admin/tenants', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function listSubscriptionRequests() {
  return authFetch('/admin/subscription-requests')
}

export async function rejectSubscriptionRequest(id, adminNote = '') {
  return authFetch(`/admin/subscription-requests/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ admin_note: adminNote }),
  })
}

export async function approveSubscriptionRequest(id, slug) {
  return authFetch('/admin/subscription-requests/' + id + '/approve', {
    method: 'POST',
    body: JSON.stringify({ slug: slug || null }),
  })
}