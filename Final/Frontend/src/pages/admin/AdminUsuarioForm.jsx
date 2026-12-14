import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { obtenerUsuarioPorId, crearUsuario, actualizarUsuario, obtenerRefugios } from '../../service/api'
import './css/AdminForm.css'

const FORM_INICIAL = {
  nombre:   '',
  email:    '',
  password: '',
  rol:      'usuario',
  refugio:  ''
}

function AdminUsuarioForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [form, setForm]           = useState(FORM_INICIAL)
  const [refugios, setRefugios]   = useState([])
  const [cargando, setCargando]   = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError]         = useState(null)

  useEffect(() => {
    async function cargarDatos() {
      try {
        const resRefugios = await obtenerRefugios()
        setRefugios(resRefugios.data)

        if (esEdicion) {
          const resUsuario = await obtenerUsuarioPorId(id)
          const u = resUsuario.data
          setForm({
            nombre:   u.nombre,
            email:    u.email,
            password: '',
            rol:      u.rol,
            refugio:  u.refugio?._id || u.refugio || ''
          })
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }

    cargarDatos()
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
      const datos = { ...form }
      if (esEdicion && !datos.password) {
        delete datos.password
      }
      if (datos.rol !== 'refugio') {
        delete datos.refugio
      }

      if (esEdicion) {
        await actualizarUsuario(id, datos)
      } else {
        await crearUsuario(datos)
      }
      navigate('/admin/usuarios')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) return <p>Cargando...</p>

  return (
    <div className="form-page">
      <h2 className="form-titulo">{esEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>

      {error && <p className="form-error">{error}</p>}

      <form className="form-admin" onSubmit={handleSubmit}>

        <div className="form-grupo">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input className="form-control" id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="email">Email</label>
          <input className="form-control" id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="password">
            {esEdicion ? 'Nueva contraseña (dejá vacío para no cambiarla)' : 'Contraseña'}
          </label>
          <input
            className="form-control"
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required={!esEdicion}
          />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="rol">Rol</label>
          <select className="form-control" id="rol" name="rol" value={form.rol} onChange={handleChange} required>
            <option value="usuario">Usuario</option>
            <option value="refugio">Refugio</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {form.rol === 'refugio' && (
          <div className="form-grupo">
            <label className="form-label" htmlFor="refugio">Refugio asignado</label>
            <select className="form-control" id="refugio" name="refugio" value={form.refugio} onChange={handleChange} required>
              <option value="">Seleccioná un refugio</option>
              {refugios.map((r) => (
                <option key={r._id} value={r._id}>{r.nombre}</option>
              ))}
            </select>
          </div>
        )}

        <div className="form-acciones">
          <button className="btn-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear usuario'}
          </button>
          <button className="btn-cancelar" type="button" onClick={() => navigate('/admin/usuarios')}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  )
}

export default AdminUsuarioForm
