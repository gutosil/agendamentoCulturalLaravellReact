const roles = { organizador: 'Organizador', curador: 'Curador', administrador: 'Administrador' }

function EventTable({ events, canManage = false, showRejectionReason = false, canEdit = () => true, canDelete = () => true, onEdit, onDelete }) {
  return (
    <div className="table-container">
      <table><thead><tr><th>Evento</th><th>Categoria</th><th>Data</th><th>Status</th>{showRejectionReason && <th>Motivo da reprovação</th>}{canManage && <th>Ações</th>}</tr></thead>
        <tbody>{events.map((event) => <tr key={event.id}><td>{event.title}</td><td>{event.category}</td><td>{new Date(`${event.date}T12:00:00`).toLocaleDateString('pt-BR')}</td><td><span className={`status ${event.status}`}>{event.status}</span></td>{showRejectionReason && <td>{event.rejection_reason || '—'}</td>}{canManage && <td className="row-actions">{onEdit && canEdit(event) && <button className="small-btn" onClick={() => onEdit(event)}>Editar</button>}{onDelete && canDelete(event) && <button className="small-btn danger-btn" onClick={() => onDelete(event)}>Excluir</button>}</td>}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default function Dashboard({ user, activePanel, events, categories, curators, onSelectPanel, onBackToPanels, onCreate, onEditEvent, onDeleteEvent, onDecision, onCreateCategory, onEditCategory, onDeleteCategory, onCreateCurator, onEditCurator, onDeleteCurator, onToggleCuratorStatus }) {
  const pending = events.filter((event) => event.status === 'pendente')
  const approved = events.filter((event) => event.status === 'aprovado')
  const rejected = events.filter((event) => event.status === 'reprovado')
  const isAdministrator = user.role === 'administrador'
  const panel = isAdministrator ? activePanel : user.role
  const isOrganizer = panel === 'organizador'
  const isCurator = panel === 'curador'
  const isAdmin = user.role === 'administrador'
  const isAdminPanel = isAdmin && panel === 'administrador'

  if (isAdmin && !activePanel) {
    return (
      <section className="page-content content-section">
        <span className="eyebrow">ÁREA RESTRITA</span>
        <h1 className="page-title">Meus painéis</h1>
        <p>Escolha uma área para gerenciar eventos e acessar todas as ferramentas da plataforma.</p>
        <div className="panel-picker">
          <button className="panel-option" onClick={() => onSelectPanel('organizador')}>
            <span className="eyebrow">EVENTOS</span><strong>Painel do organizador</strong>
            <span>Gerencie, cadastre, edite e remova eventos de qualquer status.</span><b>Acessar painel →</b>
          </button>
          <button className="panel-option" onClick={() => onSelectPanel('curador')}>
            <span className="eyebrow">CURADORIA</span><strong>Painel do curador</strong>
            <span>Analise os eventos pendentes e consulte o histórico de decisões.</span><b>Acessar painel →</b>
          </button>
          <button className="panel-option" onClick={() => onSelectPanel('administrador')}>
            <span className="eyebrow">ADMINISTRAÇÃO</span><strong>Painel do administrador</strong>
            <span>Gerencie curadores, categorias e todos os eventos cadastrados.</span><b>Acessar painel →</b>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="page-content content-section">
      <span className="eyebrow">ÁREA RESTRITA</span>
      {isAdmin && <button className="text-button panel-back" onClick={onBackToPanels}>← Voltar aos meus painéis</button>}
      <h1 className="page-title">Painel {roles[panel]}</h1>
      <div className="dashboard-cards">
        <div className="dashboard-card"><span>{isOrganizer ? 'Eventos cadastrados' : 'Total de eventos'}</span><strong>{events.length}</strong></div>
        <div className="dashboard-card"><span>Pendentes</span><strong>{pending.length}</strong></div>
        <div className="dashboard-card"><span>Aprovados</span><strong>{approved.length}</strong></div>
      </div>

      {isOrganizer && <><button className="btn btn-dark" onClick={onCreate}>+ Cadastrar evento</button><h2 className="panel-heading">Eventos cadastrados</h2><EventTable events={events} canManage showRejectionReason canEdit={(event) => isAdministrator || ['pendente', 'reprovado'].includes(event.status)} canDelete={(event) => isAdministrator || ['pendente', 'reprovado'].includes(event.status)} onEdit={onEditEvent} onDelete={onDeleteEvent} />
        {rejected.length > 0 && <p className="rejection-note">Consulte o motivo da reprovação na tabela para corrigir e reenviar o evento.</p>}</>}

      {isCurator && <><h2 className="panel-heading">Eventos para análise</h2>
        {pending.length ? pending.map((event) => <article className="review-card" key={event.id}><img src={event.image} alt="" /><div><h3>{event.title}</h3><p>{event.category} • {event.venue} • {new Date(`${event.date}T12:00:00`).toLocaleDateString('pt-BR')}</p><p>{event.description}</p><div className="review-actions"><button className="approve" onClick={() => onDecision(event.id, 'aprovado')}>Aprovar</button><input id={`reason-${event.id}`} placeholder="Motivo da reprovação" aria-label="Motivo da reprovação" /><button className="reject" onClick={() => onDecision(event.id, 'reprovado', document.getElementById(`reason-${event.id}`).value)}>Reprovar</button></div></div></article>) : <p className="empty">Não existem eventos pendentes.</p>}
        <h2 className="panel-heading">Histórico de análises</h2><EventTable events={events.filter((event) => event.status !== 'pendente')} showRejectionReason /></>}

      {isAdminPanel && <><h2 className="panel-heading">Gerenciamento de eventos</h2><EventTable events={events} canManage onEdit={onEditEvent} onDelete={onDeleteEvent} />
        <h2 className="panel-heading">Gerenciar curadores</h2><div className="management-heading"><p>Contas com acesso à curadoria dos eventos.</p><button className="small-btn" onClick={onCreateCurator}>+ Cadastrar curador</button></div><div className="table-container"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{curators.map((curator) => <tr key={curator.id}><td>{curator.name}</td><td>{curator.email}</td><td><span className={`status ${curator.is_active ? 'aprovado' : 'reprovado'}`}>{curator.is_active ? 'Ativo' : 'Desativado'}</span></td><td className="row-actions"><button className="small-btn" onClick={() => onEditCurator(curator)}>Editar</button><button className={`small-btn ${curator.is_active ? 'danger-btn' : ''}`} onClick={() => onToggleCuratorStatus(curator)}>{curator.is_active ? 'Desativar' : 'Ativar'}</button><button className="small-btn danger-btn" onClick={() => onDeleteCurator(curator)}>Excluir</button></td></tr>)}</tbody></table>{!curators.length && <p className="empty">Nenhum curador cadastrado.</p>}</div>
        <h2 className="panel-heading">Gerenciar categorias</h2><div className="management-heading"><p>Categorias exibidas nos filtros e no cadastro de eventos.</p><button className="small-btn" onClick={onCreateCategory}>+ Nova categoria</button></div><div className="table-container"><table><thead><tr><th>Categoria</th><th>Ações</th></tr></thead><tbody>{categories.map((item) => <tr key={item.id}><td>{item.name}</td><td className="row-actions"><button className="small-btn" onClick={() => onEditCategory(item)}>Editar</button><button className="small-btn danger-btn" onClick={() => onDeleteCategory(item)}>Excluir</button></td></tr>)}</tbody></table></div></>}
    </section>
  )
}
