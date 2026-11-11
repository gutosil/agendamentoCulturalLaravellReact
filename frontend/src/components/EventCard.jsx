export default function EventCard({ event, onSelect }) {
  return (
    <article className="event-card" onClick={() => onSelect(event)} onKeyDown={(key) => key.key === 'Enter' && onSelect(event)} tabIndex={0}>
      <div className="event-image">
        <img src={event.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900'} alt="" />
        <span>{event.category}</span>
      </div>
      <div className="event-info">
        <span className="event-date">{new Date(`${event.date}T12:00:00`).toLocaleDateString('pt-BR')}</span>
        <h3>{event.title}</h3>
        <p>⌖ {event.venue}</p>
        <div className="event-footer"><strong>{event.price}</strong><span>Ver detalhes →</span></div>
      </div>
    </article>
  )
}
