const API_BASE = import.meta.env.VITE_API_BASE

export async function submitDemoRequest(payload) {
  const res = await fetch(`${API_BASE}/demo-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }

  return data
}

export async function submitSubscriptionRequest(payload) {
  const formData = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      formData.append(key, value)
    }
  })

  const res = await fetch(`${API_BASE}/subscription-requests`, {
    method: 'POST',
    headers: { Accept: 'application/json' }, // no Content-Type — browser sets the multipart boundary itself
    body: formData,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (data.errors) {
      const firstError = Object.values(data.errors)[0]?.[0]
      throw new Error(firstError || data.message || `Request failed (${res.status})`)
    }
    throw new Error(data.message || `Request failed (${res.status})`)
  }

  return data
}