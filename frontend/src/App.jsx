import { useCallback, useEffect, useMemo, useState } from 'react'
import Dashboard from './components/Dashboard'
import EventCard from './components/EventCard'
import EventForm from './components/EventForm'
import Header from './components/Header'
import LoginModal from './components/LoginModal'
import ResourceForm from './components/ResourceForm'
import ConfirmationModal from './components/ConfirmationModal'
import { api, initializeCsrfCookie } from './services/api'
import './App.css'
import './event-enhancements.css'
import './management.css'

const emptySession = { user: null }
const heroImages = [
  '/images/home-carousel/agua-cristalina.png',
  '/images/home-carousel/parque-dinossauro.png',
  '/images/home-carousel/museu-culturas.png',
  '/images/home-carousel/monumento-peixes.png',
  '/images/home-carousel/piscina-rio.png',
  '/images/home-carousel/aquario-submerso.png',
]
const localDateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const today = localDateString(new Date())
const weekEndDate = new Date()
weekEndDate.setDate(weekEndDate.getDate() + 7)
const weekEnd = localDateString(weekEndDate)

export default function App() {
  const [session, setSession] = useState(emptySession)
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [curators, setCurators] = useState([])
  const [page, setPage] = useState('inicio')
  const [activePanel, setActivePanel] = useState(null)
  const [category, setCategory] = useState('Todas')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [ticketTypeFilter, setTicketTypeFilter] = useState('Todas')
  const [showLogin, setShowLogin] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedResource, setSelectedResource] = useState(null)
  const [loginError, setLoginError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [pageHistory, setPageHistory] = useState([])
  const [heroSlide, setHeroSlide] = useState(0)

  const loadEvents = useCallback(async () => {
    const result = await api('/events')
    setEvents(result.data)
  }, [])

  const loadCategories = useCallback(async () => {
    setCategories(await api('/categories'))
  }, [])

  const loadCurators = useCallback(async () => {
    setCurators(await api('/curators'))
  }, [])

  useEffect(() => {
    api('/categories')
      .then(setCategories)
      .catch((requestError) => setError(requestError.message))
    api('/session')
      .then(({ user }) => setSession(user ? { user } : emptySession))
      .catch((requestError) => setError(requestError.message))
  }, [])

  useEffect(() => {
    let active = true
    api('/events')
      .then(({ data }) => { if (active) setEvents(data) })
      .catch((requestError) => { if (active) setError(requestError.message) })

    return () => { active = false }
  }, [session.user])

  useEffect(() => {
    if (session.user?.role !== 'administrador') return undefined

    let active = true
    api('/curators')
      .then((result) => { if (active) setCurators(result) })
      .catch((requestError) => { if (active) setError(requestError.message) })

    return () => { active = false }
  }, [session.user])

  useEffect(() => {
    if (!message) return undefined

    const timeout = window.setTimeout(() => setMessage(''), 5000)

    return () => window.clearTimeout(timeout)
  }, [message])

  useEffect(() => {
    if (page !== 'inicio') return undefined

    const intervalId = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % heroImages.length)
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [page])

  const featured = useMemo(() => events
    .filter((event) => event.status === 'aprovado' && event.date >= today && event.date <= weekEnd)
    .filter((event) => category === 'Todas' || event.category === category), [events, category])

  const filteredEvents = useMemo(() => events.filter((event) => (
    event.status === 'aprovado'
    && event.date >= today
    && event.title.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
    && (category === 'Todas' || event.category === category)
    && (ticketTypeFilter === 'Todas' || (event.ticket_type || (event.price === 'Gratuito' ? 'gratuito' : 'pago')) === ticketTypeFilter)
    && (!date || event.date === date)
  )), [events, query, category, date, ticketTypeFilter])

  function navigate(nextPage) {
    if (nextPage !== page) {
      setPageHistory((previous) => [...previous, page].slice(-20))
    }
    setPage(nextPage)
    setError('')
    if (nextPage === 'painel' && session.user?.role === 'administrador') {
      setActivePanel(null)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (nextPage === 'painel' && session.user) {
      loadEvents().catch((requestError) => setError(requestError.message))
      if (session.user.role === 'administrador') {
        loadCurators().catch((requestError) => setError(requestError.message))
      }
    }
  }

  function goBack() {
    if (page === 'painel' && activePanel) {
      setActivePanel(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (['cadastro', 'categoria', 'curador'].includes(page)) {
      setSelectedEvent(null)
      setSelectedResource(null)
      setPage('painel')
      setPageHistory((previous) => previous.slice(0, -1))
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const previousPage = pageHistory.at(-1) || 'inicio'
    setPage(previousPage)
    setPageHistory((previous) => previous.slice(0, -1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function login(email, password) {
    setLoginError('')
    try {
      await initializeCsrfCookie()
      const result = await api('/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      setSession({ user: result.user })
      setActivePanel(result.user.role === 'administrador' ? null : result.user.role)
      setShowLogin(false)
      setMessage(`Olá, ${result.user.name}!`)
      navigate('painel')
      await loadEvents()
    } catch (requestError) {
      setLoginError(requestError)
    }
  }

  async function register(data) {
    setLoginError('')
    try {
      await initializeCsrfCookie()
      const result = await api('/register', { method: 'POST', body: JSON.stringify(data) })
      setSession({ user: result.user })
      setActivePanel('organizador')
      setShowLogin(false)
      setMessage(`Olá, ${result.user.name}!`)
      navigate('painel')
      await loadEvents()
    } catch (requestError) {
      setLoginError(requestError)
    }
  }

  async function logout() {
    try {
      await api('/logout', { method: 'POST' })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSession(emptySession)
      setActivePanel(null)
      setPage('inicio')
      setPageHistory([])
    }
  }

  async function submitEvent(data) {
    await api(selectedEvent ? `/events/${selectedEvent.id}` : '/events', {
      method: selectedEvent ? 'PUT' : 'POST',
      body: JSON.stringify(data),
    })
    setSelectedEvent(null)
    setMessage(selectedEvent
      ? session.user.role === 'administrador' ? 'Evento atualizado.' : 'Evento atualizado e enviado para aprovação.'
      : 'Evento enviado para aprovação!')
    setPage('painel')
    setPageHistory((previous) => previous.slice(0, -1))
    await loadEvents()
  }

  async function deleteEvent(event) {
    setConfirmation({
      title: 'Excluir evento',
      message: `Deseja excluir o evento "${event.title}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
      action: async () => {
        try {
          await api(`/events/${event.id}`, { method: 'DELETE' })
          setMessage('Evento removido.')
          await loadEvents()
        } catch (requestError) {
          setError(requestError.message)
        }
      },
    })
  }

  async function decideEvent(id, decision, reason) {
    if (decision === 'reprovado' && !reason?.trim()) {
      setError('Informe o motivo da reprovação.')
      return
    }
    try {
      await api(`/events/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, reason }),
      })
      setMessage(`Evento ${decision} com sucesso.`)
      await loadEvents()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function openResourceForm(type, item = null) {
    setSelectedResource({ type, item })
    setPage(type === 'category' ? 'categoria' : 'curador')
    setPageHistory((previous) => [...previous, 'painel'].slice(-20))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveResource(data) {
    if (!selectedResource) return
    const { type, item } = selectedResource
    const path = type === 'category' ? '/categories' : '/curators'
    const url = item ? `${path}/${item.id}` : path

    await api(url, {
      method: item ? 'PUT' : 'POST',
      body: JSON.stringify(data),
    })
    setSelectedResource(null)
    setMessage(`${type === 'category' ? 'Categoria' : 'Curador'} ${item ? 'atualizado' : 'cadastrado'} com sucesso.`)
    await (type === 'category' ? loadCategories() : loadCurators())
    setPage('painel')
    setPageHistory((previous) => previous.slice(0, -1))
  }

  async function deleteResource(type, item) {
    const label = type === 'category' ? 'categoria' : 'curador'
    setConfirmation({
      title: `Excluir ${label}`,
      message: `Deseja excluir ${label} "${item.name}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
      action: async () => {
        try {
          await api(`/${type === 'category' ? 'categories' : 'curators'}/${item.id}`, { method: 'DELETE' })
          setMessage(`${label.charAt(0).toUpperCase()}${label.slice(1)} removido(a).`)
          await (type === 'category' ? loadCategories() : loadCurators())
        } catch (requestError) {
          setError(requestError.message)
        }
      },
    })
  }

  async function toggleCuratorStatus(curator) {
    setConfirmation({
      title: `${curator.is_active ? 'Desativar' : 'Ativar'} curador`,
      message: `Deseja ${curator.is_active ? 'desativar' : 'ativar'} o curador "${curator.name}"?`,
      confirmLabel: curator.is_active ? 'Desativar' : 'Ativar',
      danger: curator.is_active,
      action: async () => {
        try {
          await api(`/curators/${curator.id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: !curator.is_active }),
          })
          setMessage(`Curador ${curator.is_active ? 'desativado' : 'ativado'} com sucesso.`)
          await loadCurators()
        } catch (requestError) {
          setError(requestError.message)
        }
      },
    })
  }

  function searchFromHome(event) {
    event.preventDefault()
    navigate('agenda')
    setQuery(event.currentTarget.elements.search.value)
  }

  return (
    <>
      <Header user={session.user} currentPage={page} activePanel={activePanel} onNavigate={navigate} onGoBack={goBack} onLogin={() => { setLoginError(''); setShowLogin(true) }} onLogout={logout} />
      <main>
        {page === 'inicio' && <><section className="hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,35,28,.9),rgba(10,35,28,.18)),url("${heroImages[heroSlide]}")` }}><div className="hero-content"><span className="eyebrow light">DESCUBRA CAMPO GRANDE</span><h1>Viva a cidade.<br />Descubra novos<br /><em>momentos.</em></h1><p>Encontre shows, festivais, gastronomia, arte e experiências incríveis em Campo Grande.</p><button className="btn btn-yellow" onClick={() => navigate('agenda')}>Explorar mais Eventos <span>→</span></button></div><div className="hero-carousel-controls" aria-label="Controles do carrossel">
            <button type="button" className="hero-arrow" onClick={() => setHeroSlide((current) => (current - 1 + heroImages.length) % heroImages.length)} aria-label="Imagem anterior">‹</button>
            <div className="hero-dots">{heroImages.map((image, index) => <button key={image} type="button" className={`hero-dot ${heroSlide === index ? 'active' : ''}`} onClick={() => setHeroSlide(index)} aria-label={`Mostrar imagem ${index + 1}`} aria-current={heroSlide === index ? 'true' : undefined} />)}</div>
            <button type="button" className="hero-arrow" onClick={() => setHeroSlide((current) => (current + 1) % heroImages.length)} aria-label="Próxima imagem">›</button>
          </div><div className="hero-bottom"><span>CAMPO GRANDE — MATO GROSSO DO SUL</span><span>DESCUBRA. EXPERIMENTE. VIVA.</span></div></section>
          <section className="search-wrap"><form className="search-box" onSubmit={searchFromHome}><span className="search-icon">⌕</span><input name="search" type="search" placeholder="O que você quer encontrar?" /><button className="btn btn-dark">Buscar eventos</button></form></section>
          <section className="content-section"><div className="section-heading"><div><span className="eyebrow">PROGRAMAÇÃO</span><h2>Eventos nos próximos 7 dias</h2><p>Confira os eventos aprovados que acontecem nos próximos dias em Campo Grande.</p></div><button className="text-button" onClick={() => navigate('agenda')}>Ver todos os eventos →</button></div>
            <div className="category-list"><button className={`category ${category === 'Todas' ? 'active' : ''}`} onClick={() => setCategory('Todas')}>Todas</button>{categories.map((item) => <button className={`category ${category === item.name ? 'active' : ''}`} key={item.id} onClick={() => setCategory(item.name)}>{item.name}</button>)}</div>
            <div className="event-grid">{featured.length ? featured.map((event) => <EventCard key={event.id} event={event} onSelect={setSelectedEvent} />) : <p className="empty">Nenhum evento disponível nesta categoria.</p>}</div>
          </section><section className="city-banner"><div><span className="eyebrow light">NOSSA CIDADE</span><h2>Campo Grande tem muito para você descobrir.</h2><p>Cultura, natureza, gastronomia e experiências que fazem parte da identidade sul-mato-grossense.</p><button className="btn btn-yellow" onClick={() => navigate('agenda')}>Conhecer programação →</button></div></section></>}

        {page === 'agenda' && <section className="page-content content-section"><span className="eyebrow">AGENDA CULTURAL</span><h1 className="page-title">Todos os eventos</h1><p>Escolha sua próxima experiência em Campo Grande.</p><div className="filters"><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar evento..." /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filtrar por categoria"><option>Todas</option>{categories.map((item) => <option key={item.id}>{item.name}</option>)}</select><select value={ticketTypeFilter} onChange={(event) => setTicketTypeFilter(event.target.value)} aria-label="Filtrar por preço"><option value="Todas">Todos os preços</option><option value="gratuito">Gratuitos</option><option value="pago">Pagos</option></select><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Filtrar por data" /></div><div className="event-grid">{filteredEvents.map((event) => <EventCard key={event.id} event={event} onSelect={setSelectedEvent} />)}</div>{!filteredEvents.length && <p className="empty">Nenhum evento encontrado.</p>}</section>}
        {page === 'sobre' && <section className="page-content content-section"><span className="eyebrow">SOBRE O PROJETO</span><h1 className="page-title">Descubra Campo Grande.</h1><p className="about-text">A Agenda Cultural de Campo Grande é uma plataforma para reunir eventos culturais, turísticos e gastronômicos da cidade em um único lugar.</p><p className="about-text">Nosso objetivo é conectar moradores, turistas e organizadores, valorizando a cultura e as experiências de Mato Grosso do Sul.</p></section>}
        {page === 'painel' && (session.user ? <Dashboard
          user={session.user}
          activePanel={activePanel}
          events={events}
          categories={categories}
          curators={curators}
          onSelectPanel={setActivePanel}
          onCreate={() => { setSelectedEvent(null); navigate('cadastro') }}
          onEditEvent={(event) => { setSelectedEvent(event); navigate('cadastro') }}
          onDeleteEvent={deleteEvent}
          onDecision={decideEvent}
          onCreateCategory={() => openResourceForm('category')}
          onEditCategory={(item) => openResourceForm('category', item)}
          onDeleteCategory={(item) => deleteResource('category', item)}
          onCreateCurator={() => openResourceForm('curator')}
          onEditCurator={(item) => openResourceForm('curator', item)}
          onDeleteCurator={(item) => deleteResource('curator', item)}
          onToggleCuratorStatus={toggleCuratorStatus}
        /> : <section className="page-content content-section"><h1 className="page-title">Entre para acessar seu painel</h1><button className="btn btn-dark" onClick={() => { setLoginError(''); setShowLogin(true) }}>Entrar</button></section>)}
        {page === 'cadastro' && ['organizador', 'administrador'].includes(session.user?.role) && <EventForm categories={categories} event={selectedEvent} onCancel={goBack} onSubmit={submitEvent} />}
        {['categoria', 'curador'].includes(page) && session.user?.role === 'administrador' && selectedResource && <ResourceForm type={selectedResource.type} item={selectedResource.item} onCancel={goBack} onSubmit={saveResource} />}
      </main>
      <footer><div className="footer-logo">✦ AGENDA CGR</div><p>Descubra o que acontece em Campo Grande.</p><span>© 2026 Agenda Cultural de Campo Grande - MS</span></footer>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSubmit={login} onRegister={register} onClearError={() => setLoginError('')} error={loginError} />}
      {confirmation && <ConfirmationModal
        title={confirmation.title}
        message={confirmation.message}
        confirmLabel={confirmation.confirmLabel}
        danger={confirmation.danger}
        onCancel={() => setConfirmation(null)}
        onConfirm={() => {
          const action = confirmation.action
          setConfirmation(null)
          action()
        }}
      />}
      {selectedEvent && page !== 'cadastro' && <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setSelectedEvent(null)}><section className="modal event-modal" role="dialog" aria-modal="true"><button className="close" onClick={() => setSelectedEvent(null)} aria-label="Fechar">×</button><div className="event-gallery">{(selectedEvent.images?.length ? selectedEvent.images : selectedEvent.image ? [selectedEvent.image] : []).map((image, index) => <img key={`${image}-${index}`} src={image} alt={`${selectedEvent.title} - imagem ${index + 1}`} />)}</div><div className="event-modal-content"><span className="eyebrow">{selectedEvent.category}</span><h2>{selectedEvent.title}</h2><p>{selectedEvent.description}</p><p><b>Data:</b> {new Date(`${selectedEvent.date}T12:00:00`).toLocaleDateString('pt-BR')}</p><p><b>Horário:</b> {selectedEvent.time} - {selectedEvent.end_time || 'não informado'}</p><p><b>Local:</b> {selectedEvent.venue}</p><p><b>Endereço:</b> {selectedEvent.address}</p><p><b>Ingresso:</b> {selectedEvent.price}</p></div><div className="event-map"><iframe title={`Mapa de ${selectedEvent.venue}`} src={`https://www.google.com/maps?q=${encodeURIComponent(`${selectedEvent.venue}, ${selectedEvent.address}, Campo Grande - MS`)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedEvent.venue}, ${selectedEvent.address}, Campo Grande - MS`)}`} target="_blank" rel="noreferrer">Abrir localização no Google Maps ↗</a></div></section></div>}
      {(message || error) && <div className={`notice ${error ? 'notice-error' : ''}`} role="status"><span>{error || message}</span><button onClick={() => { setMessage(''); setError('') }} aria-label="Fechar aviso">×</button></div>}
    </>
  )
}
