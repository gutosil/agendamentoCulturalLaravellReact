const API_URL = import.meta.env.VITE_API_URL || '/api'

const fieldLabels = {
  name: 'Nome',
  title: 'Nome do evento',
  email: 'E-mail',
  password: 'Senha',
  password_confirmation: 'Confirmacao da senha',
  category_id: 'Categoria',
  date: 'Data',
  time: 'Horario de inicio',
  end_time: 'Horario de termino',
  venue: 'Local',
  address: 'Endereco',
  ticket_type: 'Ingresso',
  ticket_price: 'Valor do ingresso',
  images: 'Imagens',
  'images.*': 'Imagens',
  image: 'Imagem',
  description: 'Descricao',
}

function friendlyValidationMessage(field, rawMessage) {
  const label = fieldLabels[field] || field
  const message = String(rawMessage).toLocaleLowerCase('pt-BR')

  if (message.includes('has already been taken') || message.includes('já está em uso') || message.includes('already exists')) {
    return `${label} ja esta sendo usado. Tente outro.`
  }
  if (message.includes('confirmation') || message.includes('confirmacao')) {
    return 'A confirmacao da senha nao coincide.'
  }
  if (message.includes('must be at least') || message.includes('minimo') || message.includes('mínimo')) {
    const minimum = String(rawMessage).match(/\d+/)?.[0] || ''
    return `${label} deve ter pelo menos ${minimum} caracteres.`
  }
  if (message.includes('valid url') || message.includes('url')) {
    return `Informe uma URL valida em ${label.toLocaleLowerCase('pt-BR')}.`
  }
  if (message.includes('valid email') || message.includes('email')) {
    return 'Informe um e-mail valido.'
  }
  if (message.includes('after') || message.includes('posterior')) {
    return 'O horario de termino deve ser posterior ao horario de inicio.'
  }
  if (message.includes('after or equal') || message.includes('futura')) {
    return 'A data deve ser hoje ou uma data futura.'
  }
  if (message.includes('selected') || message.includes('exist')) {
    return `Selecione uma ${label.toLocaleLowerCase('pt-BR')} valida.`
  }
  if (message.includes('required') || message.includes('obrigatorio')) {
    return `Preencha o campo ${label.toLocaleLowerCase('pt-BR')}.`
  }
  if (message.includes('may not be greater') || message.includes('too long')) {
    return `${label} excede o tamanho permitido.`
  }

  return rawMessage
}

function friendlyStatusMessage(status) {
  if (status === 419) return 'Sua sessao expirou. Atualize a pagina e tente novamente.'
  if (status === 403) return 'Voce nao tem permissao para realizar esta acao.'
  if (status === 401) return 'Faca login novamente para continuar.'
  if (status === 404) return 'O item solicitado nao foi encontrado.'
  if (status >= 500) return 'Ocorreu uma falha no servidor. Tente novamente.'
  return ''
}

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

  let payload = null
  let responseText = ''

  if (response.status !== 204) {
    try {
      payload = await response.json()
    } catch {
      try {
        responseText = await response.clone().text()
      } catch {
        responseText = ''
      }
    }
  }

  if (!response.ok) {
    const friendlyFields = {}

    Object.entries(payload?.errors || {}).forEach(([field, messages]) => {
      friendlyFields[field] = messages.map((rawMessage) => friendlyValidationMessage(field, rawMessage))
    })

    const firstFriendlyField = Object.values(friendlyFields).flat()[0]
    const message = firstFriendlyField
      || payload?.message
      || friendlyStatusMessage(response.status)
      || (responseText ? `Erro HTTP ${response.status}: ${responseText.slice(0, 180)}` : `Erro HTTP ${response.status}: nao foi possivel concluir a solicitacao.`)
    const error = new Error(message)
    error.status = response.status
    error.fields = friendlyFields
    throw error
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
