const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')

function extractErrorMessage(payload, status) {
  if (payload && typeof payload.detail === 'string') {
    return payload.detail
  }
  if (payload && Array.isArray(payload.detail) && payload.detail.length > 0) {
    return payload.detail.map((item) => item.msg || JSON.stringify(item)).join('; ')
  }
  return `Permintaan gagal dengan status ${status}`
}

async function request(path, options = {}) {
  const config = {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, config)
  } catch {
    throw new Error('Tidak dapat terhubung ke server backend. Pastikan API berjalan.')
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data, response.status))
    error.status = response.status
    throw error
  }

  return data
}

export function getDashboard() {
  return request('/api/dashboard')
}

export function getBooks(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
  return request(`/api/books${query}`)
}

export function getBook(id) {
  return request(`/api/books/${id}`)
}

export function createBook(payload) {
  return request('/api/books', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateBook(id, payload) {
  return request(`/api/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, { method: 'DELETE' })
}

export function getMembers() {
  return request('/api/members')
}

export function getMember(id) {
  return request(`/api/members/${id}`)
}

export function createMember(payload) {
  return request('/api/members', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateMember(id, payload) {
  return request(`/api/members/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteMember(id) {
  return request(`/api/members/${id}`, { method: 'DELETE' })
}

export function getBorrowings() {
  return request('/api/borrowings')
}

export function getBorrowing(id) {
  return request(`/api/borrowings/${id}`)
}

export function createBorrowing(payload) {
  return request('/api/borrowings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateBorrowing(id, payload) {
  return request(`/api/borrowings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function returnBorrowing(id) {
  return request(`/api/borrowings/${id}/return`, { method: 'PATCH' })
}

export function deleteBorrowing(id) {
  return request(`/api/borrowings/${id}`, { method: 'DELETE' })
}
