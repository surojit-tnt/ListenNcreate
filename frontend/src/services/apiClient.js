const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const isMultipart = typeof FormData !== 'undefined' && body instanceof FormData
  const headers = body === undefined || isMultipart
    ? undefined
    : { 'Content-Type': 'application/json' }
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : isMultipart ? body : JSON.stringify(body),
      signal,
    })
  } catch (cause) {
    if (cause?.name === 'AbortError') throw cause
    const error = new Error('The archive could not be reached. Check your connection and try again.')
    error.code = 'NETWORK_ERROR'
    throw error
  }

  let data = null
  try {
    data = await response.json()
  } catch (cause) {
    if (signal?.aborted) throw cause
  }

  if (!response.ok) {
    const error = new Error(data?.msg || 'The request could not be completed.')
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}
