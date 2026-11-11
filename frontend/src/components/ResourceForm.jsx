import { useState } from 'react'

export default function ResourceForm({ type, item, onCancel, onSubmit }) {
  const [error, setError] = useState('')
  const isCategory = type === 'category'

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))

    try {
      await onSubmit(data)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="page-content content-section">
      <span className="eyebrow">ADMINISTRAÇÃO</span>
      <h1 className="page-title">{item ? 'Editar' : 'Cadastrar'} {isCategory ? 'categoria' : 'curador'}</h1>
      <form className="event-form" onSubmit={submit}>
        <label>Nome<input name="name" defaultValue={item?.name} required maxLength={isCategory ? 100 : 150} /></label>
        {!isCategory && <>
          <label>E-mail<input type="email" name="email" defaultValue={item?.email} required maxLength="150" /></label>
          <label>Senha {item && <span className="field-hint">(deixe vazia para manter a senha atual)</span>}<input type="password" name="password" minLength="8" required={!item} autoComplete="new-password" /></label>
        </>}
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions"><button className="btn btn-dark" type="submit">{item ? 'Salvar alterações' : 'Cadastrar'}</button><button className="btn btn-outline" type="button" onClick={onCancel}>Cancelar</button></div>
      </form>
    </section>
  )
}
