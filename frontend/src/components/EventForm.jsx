import { useState } from 'react'

const now = new Date()
const minimumDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

export default function EventForm({ categories, event, onCancel, onSubmit }) {
  const [formError, setFormError] = useState('')
  const [ticketType, setTicketType] = useState(
    event?.ticket_type || (event?.price === 'Gratuito' ? 'gratuito' : 'pago'),
  )

  async function submit(formEvent) {
    formEvent.preventDefault()
    const data = Object.fromEntries(new FormData(formEvent.currentTarget))
    data.images = data.images.split(/\r?\n/).map((image) => image.trim()).filter(Boolean)
    data.image = data.images[0] || ''

    try {
      await onSubmit(data)
    } catch (error) {
      setFormError(error.message)
    }
  }

  return (
    <section className="page-content content-section">
      <span className="eyebrow">{event ? 'EVENTO' : 'ORGANIZADOR'}</span>
      <h1 className="page-title">{event ? 'Editar evento' : 'Cadastrar evento'}</h1>
      <p>{event ? 'Atualize as informações do evento.' : 'Preencha os dados para enviar seu evento à curadoria.'}</p>
      <form className="event-form" onSubmit={submit}>
        <label>Nome do evento<input name="title" defaultValue={event?.title} required maxLength="150" /></label>
        <label>Categoria<select name="category_id" defaultValue={event?.category_id || categories[0]?.id} required>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <div className="form-row">
          <label>Data<input type="date" name="date" min={minimumDate} defaultValue={event?.date} required /></label>
          <label>Horário de início<input type="time" name="time" defaultValue={event?.time} required /></label>
          <label>Horário de término<input type="time" name="end_time" defaultValue={event?.end_time || ''} required /></label>
        </div>
        <label>Local<input name="venue" defaultValue={event?.venue} required maxLength="150" /></label>
        <label>Endereço<input name="address" defaultValue={event?.address} required maxLength="255" /></label>
        <label>Ingresso<select name="ticket_type" value={ticketType} onChange={(change) => setTicketType(change.target.value)} required><option value="gratuito">Gratuito</option><option value="pago">Pago</option></select></label>
        {ticketType === 'pago' && <label>Valor do ingresso (R$)<input name="ticket_price" type="number" min="0" max="99999999.99" step="0.01" defaultValue={event?.ticket_price ?? ''} required /></label>}
        <label>Imagens (uma URL por linha)<textarea name="images" defaultValue={(event?.images?.length ? event.images : event?.image ? [event.image] : []).join('\n')} placeholder={'https://...'} required rows="3" /></label>
        <label>Descrição<textarea name="description" defaultValue={event?.description} required rows="5" maxLength="5000" /></label>
        {formError && <p className="form-error">{formError}</p>}
        <div className="form-actions"><button className="btn btn-dark" type="submit">{event ? 'Salvar alterações' : 'Enviar para aprovação'}</button><button className="btn btn-outline" type="button" onClick={onCancel}>Cancelar</button></div>
      </form>
    </section>
  )
}
