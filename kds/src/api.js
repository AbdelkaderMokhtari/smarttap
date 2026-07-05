const API_BASE = 'http://' + window.location.hostname

function getToken() {
  return localStorage.getItem('smarttab_token')
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse(res)
}

export async function authFetch(path, options = {}) {
  const isFormData = options.body instanceof FormData

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${getToken()}`,
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })
  return handleResponse(res)
}

export async function listOrders() {
  return authFetch('/orders')
}

export async function updateOrderStatus(id, status) {
  return authFetch(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}