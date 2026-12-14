import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenerRefugios, eliminarRefugio } from '../../service/api'
import './css/AdminRefugios.css'

function AdminRefugios() {
  const [refugios, setRefugios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError]       = useState(null)
  const [mensaje, setMensaje]   = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    cargarRefugios()
  }, [])

  async function cargarRefugios() {
    try {
      setCargando(true)
      setError(null)
      const result = await obtenerRefugios()
      setRefugios(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(id, nombre) {
    if (!confirm(`¿Eliminar el refugio ${nombre}?`)) return
    try {
      await eliminarRefugio(id)
      setMensaje(`${nombre} eliminado correctamente`)
      cargarRefugios()
    } catch (err) {
      setMensaje(err.message)
    }
  }

  if (cargando) return <p className="adm-cargando">Cargando refugios...</p>
  if (error)    return <p className="adm-error">Error: {error}</p>

  return (
    <div className="admin-lista-container">
      <div className="admin-lista-header">
        <h2>Administrar Refugios</h2>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/admin/refugios/nuevo')}
        >
          + Nuevo refugio
        </button>
      </div>

      {mensaje && <div className="adm-alert adm-alert-success">{mensaje}</div>}

      {refugios.length === 0 ? (
        <div className="adm-empty-state">
          <p>No hay refugios cargados.</p>
          <button className="btn btn-primary" onClick={() => navigate('/admin/refugios/nuevo')}>
            Crear el primer refugio
          </button>
        </div>
      ) : (
        <div className="adm-tabla-wrapper">
          <table className="adm-tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Ciudad</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {refugios.map((refugio) => (
                <tr key={refugio._id}>
                  <td data-label="Nombre">{refugio.nombre}</td>
                  <td data-label="Ciudad">{refugio.ciudad}</td>
                  <td data-label="Email">{refugio.email}</td>
                  <td data-label="Teléfono">{refugio.telefono}</td>
                  <td data-label="Acciones" className="adm-acciones-td">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/admin/refugios/${refugio._id}/edit`)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleEliminar(refugio._id, refugio.nombre)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminRefugios
