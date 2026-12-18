import { apiRequest } from './apiClient.js'

const AUTH_API_ENABLED = import.meta.env.VITE_AUTH_API_ENABLED === 'true'

function requireAuthApi() {
  if (AUTH_API_ENABLED) return

  const error = new Error('Account access is unavailable until the authentication service is secured.')
  error.code = 'AUTH_API_DISABLED'
  throw error
}

export function signIn({ email, password }) {
  requireAuthApi()
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function createAccount({ username, email, password, role }) {
  requireAuthApi()
  return apiRequest('/auth/register', {
    method: 'POST',
    body: {
      username,
      email,
      password,
      role: role === 'artist' ? 'artist' : 'user',
    },
  })
}
