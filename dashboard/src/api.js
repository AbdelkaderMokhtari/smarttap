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

export async function listCategories() {
  return authFetch('/categories')
}

export async function createCategory(name, display_order) {
  return authFetch('/categories', {
    method: 'POST',
    body: JSON.stringify({ name, display_order }),
  })
}

export async function updateCategory(id, name, display_order) {
  return authFetch(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name, display_order }),
  })
}

export async function deleteCategory(id) {
  return authFetch(`/categories/${id}`, {
    method: 'DELETE',
  })
}

export async function listMenuItems() {
  return authFetch('/menu-items')
}

export async function createMenuItem(payload) {
  const formData = new FormData()
  formData.append('category_id', payload.category_id)
  formData.append('name', payload.name)
  formData.append('description', payload.description || '')
  formData.append('price_da', payload.price_da)
  formData.append('is_available', payload.is_available ? '1' : '0')

  return authFetch('/menu-items', {
    method: 'POST',
    body: formData,
  })
}

export async function updateMenuItem(id, payload) {
  const formData = new FormData()
  formData.append('category_id', payload.category_id)
  formData.append('name', payload.name)
  formData.append('description', payload.description || '')
  formData.append('price_da', payload.price_da)
  formData.append('is_available', payload.is_available ? '1' : '0')
  formData.append('_method', 'PUT')

  return authFetch(`/menu-items/${id}`, {
    method: 'POST',
    body: formData,
  })
}

export async function deleteMenuItem(id) {
  return authFetch(`/menu-items/${id}`, {
    method: 'DELETE',
  })
}

export async function listTables() {
  return authFetch('/restaurant-tables')
}

export async function createTable(label) {
  return authFetch('/restaurant-tables', {
    method: 'POST',
    body: JSON.stringify({ label }),
  })
}

export async function updateTable(id, label) {
  return authFetch(`/restaurant-tables/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ label }),
  })
}

export async function deleteTable(id) {
  return authFetch(`/restaurant-tables/${id}`, {
    method: 'DELETE',
  })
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