import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { obtenerRefugio, crearRefugio, actualizarRefugio } from '../../service/api'
import './css/AdminForm.css'

const FORM_INICIAL = {
  nombre:    '',
  ciudad:    '',
  direccion: '',
  telefono:  '',
  email:     ''
}

function AdminRefugioForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [form, setForm] = useState(FORM_INICIAL)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!esEdicion) return

    async function cargarRefugio() {
      try {
        const result = await obtenerRefugio(id)
        const r = result.data
        setForm({
          nombre:    r.nombre,
          ciudad:    r.ciudad,
          direccion: r.direccion,
          telefono:  r.telefono,
          email:     r.email
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }

    cargarRefugio()
  }, [id])

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    setError(null)

    try {
      if (esEdicion) {
        await actualizarRefugio(id, form)
      } else {
        await crearRefugio(form)
      }
      navigate('/admin/refugios')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) return <p>Cargando...</p>

  return (
    <div className="form-page">
      <h2 className="form-titulo">{esEdicion ? 'Editar Refugio' : 'Nuevo Refugio'}</h2>

      {error && <p className="form-error">{error}</p>}

      <form className="form-admin" onSubmit={handleSubmit}>

        <div className="form-grupo">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input className="form-control" id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="ciudad">Ciudad</label>
          <input className="form-control" id="ciudad" name="ciudad" value={form.ciudad} onChange={handleChange} required />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="direccion">Dirección</label>
          <input className="form-control" id="direccion" name="direccion" value={form.direccion} onChange={handleChange} />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="telefono">Teléfono</label>
          <input className="form-control" id="telefono" name="telefono" value={form.telefono} onChange={handleChange} />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="email">Email</label>
          <input className="form-control" id="email" name="email" type="email" value={form.email} onChange={handleChange} />
        </div>

        <div className="form-acciones">
          <button className="btn-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear refugio'}
          </button>
          <button className="btn-cancelar" type="button" onClick={() => navigate('/admin/refugios')}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  )
}

export default AdminRefugioForm
