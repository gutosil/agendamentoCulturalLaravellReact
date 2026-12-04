import { useState } from 'react'

const now = new Date()
const minimumDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

export default function EventForm({ categories, event, onCancel, onSubmit }) {
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [ticketType, setTicketType] = useState(
    event?.ticket_type || (event?.price === 'Gratuito' ? 'gratuito' : 'pago'),
  )

  async function submit(formEvent) {
    formEvent.preventDefault()
    setFormError('')
    setFieldErrors({})
    const data = Object.fromEntries(new FormData(formEvent.currentTarget))
    data.images = data.images.split(/\r?\n/).map((image) => image.trim()).filter(Boolean)
    data.image = data.images[0] || ''

    try {
      await onSubmit(data)
    } catch (error) {
      setFormError(error.message)
      setFieldErrors(error.fields || {})
    }
  }

  function fieldError(name) {
    return fieldErrors[name]?.[0] || ''
  }

  return (
    <section className="page-content content-section">
      <span className="eyebrow">{event ? 'EVENTO' : 'ORGANIZADOR'}</span>
      <h1 className="page-title">{event ? 'Editar evento' : 'Cadastrar evento'}</h1>
      <p>{event ? 'Atualize as informações do evento.' : 'Preencha os dados para enviar seu evento à curadoria.'}</p>
      <form className="event-form" onSubmit={submit}>
        <label>Nome do evento<input name="title" defaultValue={event?.title} required maxLength="150" />{fieldError('title') && <span className="field-error">{fieldError('title')}</span>}</label>
        <label>Categoria<select name="category_id" defaultValue={event?.category_id || categories[0]?.id} required>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{fieldError('category_id') && <span className="field-error">{fieldError('category_id')}</span>}</label>
        <div className="form-row">
          <label>Data<input type="date" name="date" min={minimumDate} defaultValue={event?.date} required />{fieldError('date') && <span className="field-error">{fieldError('date')}</span>}</label>
          <label>Horário de início<input type="time" name="time" defaultValue={event?.time} required />{fieldError('time') && <span className="field-error">{fieldError('time')}</span>}</label>
          <label>Horário de término<input type="time" name="end_time" defaultValue={event?.end_time || ''} required />{fieldError('end_time') && <span className="field-error">{fieldError('end_time')}</span>}</label>
        </div>
        <label>Local<input name="venue" defaultValue={event?.venue} required maxLength="150" />{fieldError('venue') && <span className="field-error">{fieldError('venue')}</span>}</label>
        <label>Endereço<input name="address" defaultValue={event?.address} required maxLength="255" />{fieldError('address') && <span className="field-error">{fieldError('address')}</span>}</label>
        <label>Ingresso<select name="ticket_type" value={ticketType} onChange={(change) => setTicketType(change.target.value)} required><option value="gratuito">Gratuito</option><option value="pago">Pago</option></select>{fieldError('ticket_type') && <span className="field-error">{fieldError('ticket_type')}</span>}</label>
        {ticketType === 'pago' && <label>Valor do ingresso (R$)<input name="ticket_price" type="number" min="0" max="99999999.99" step="0.01" defaultValue={event?.ticket_price ?? ''} required />{fieldError('ticket_price') && <span className="field-error">{fieldError('ticket_price')}</span>}</label>}
        <label>Imagens (uma URL por linha)<textarea name="images" defaultValue={(event?.images?.length ? event.images : event?.image ? [event.image] : []).join('\n')} placeholder={'https://...'} required rows="3" />{(fieldError('images') || fieldError('image') || fieldError('images.0')) && <span className="field-error">{fieldError('images') || fieldError('image') || fieldError('images.0')}</span>}</label>
        <label>Descrição<textarea name="description" defaultValue={event?.description} required rows="5" maxLength="5000" />{fieldError('description') && <span className="field-error">{fieldError('description')}</span>}</label>
        {formError && <p className="form-error">{formError}</p>}
        <div className="form-actions"><button className="btn btn-dark" type="submit">{event ? 'Salvar alterações' : 'Enviar para aprovação'}</button><button className="btn btn-outline" type="button" onClick={onCancel}>Cancelar</button></div>
      </form>
    </section>
  )
}
