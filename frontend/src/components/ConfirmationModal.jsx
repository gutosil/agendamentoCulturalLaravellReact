export default function ConfirmationModal({ title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false, onCancel, onConfirm }) {
  return (
    <div className="overlay confirmation-overlay" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="modal confirmation-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirmation-title">
        <span className="confirmation-icon" aria-hidden="true">{danger ? '!' : '?'}</span>
        <h2 id="confirmation-title">{title}</h2>
        <p>{message}</p>
        <div className="confirmation-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-dark'}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
