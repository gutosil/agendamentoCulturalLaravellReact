const API_URL = import.meta.env.VITE_API_URL || '/api'

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

export async function api(path, options = {}) {
  const mutating = options.method && !['GET', 'HEAD', 'OPTIONS'].includes(options.method.toUpperCase())
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(mutating && xsrfToken() ? { 'X-XSRF-TOKEN': xsrfToken() } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Não foi possível conectar à API do Laravel. Inicie o backend com "php artisan serve" e tente novamente.')
  }

  const payload = response.status === 204 ? null : await response.json()

  if (!response.ok) {
    const message = payload?.message
      || Object.values(payload?.errors || {}).flat()[0]
      || 'Não foi possível concluir a solicitação.'
    throw new Error(message)
  }

  return payload
}

export async function initializeCsrfCookie() {
  let response
  try {
    response = await fetch(`${API_URL.replace(/\/api\/?$/, '')}/sanctum/csrf-cookie`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
  } catch {
    throw new Error('Não foi possível conectar à API do Laravel. Inicie o backend com "php artisan serve" e tente novamente.')
  }

  if (!response.ok) {
    throw new Error('Não foi possível iniciar a sessão segura. Tente novamente.')
  }
}
