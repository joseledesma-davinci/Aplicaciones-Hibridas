import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenerMisMascotas, eliminarMiMascota, concretarAdopcion, rechazarAdopcion } from '../../service/api'
import './css/RefugioMascotas.css'

function badgeClase(estado) {
  if (estado === 'disponible')  return 'badge badge-disponible'
  if (estado === 'en proceso')  return 'badge badge-en-proceso'
  if (estado === 'adoptado')    return 'badge badge-adoptado'
  return 'badge badge-default'
}

function RefugioMascotas() {
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError]       = useState(null)
  const [mensaje, setMensaje]   = useState(null)

  const navigate = useNavigate()

  useEffect(() => { cargarMascotas() }, [])

  async function cargarMascotas() {
    try {
      setCargando(true)
      setError(null)
      const result = await obtenerMisMascotas()
      setMascotas(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleConcretar(id, nombre) {
    if (!confirm(`¿Confirmar la adopción de ${nombre}?`)) return
    try {
      await concretarAdopcion(id)
      setMensaje(`Adopción de ${nombre} concretada`)
      cargarMascotas()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRechazar(id, nombre) {
    if (!confirm(`¿Rechazar la adopción de ${nombre}?`)) return
    try {
      await rechazarAdopcion(id)
      setMensaje(`Adopción de ${nombre} rechazada`)
      cargarMascotas()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleEliminar(id, nombre) {
    if (!confirm(`¿Eliminar a ${nombre}?`)) return
    try {
      await eliminarMiMascota(id)
      setMensaje(`${nombre} eliminado correctamente`)
      cargarMascotas()
    } catch (err) {
      setError(err.message)
    }
  }

  if (cargando) return <p className="adm-cargando">Cargando mascotas...</p>

  return (
    <div className="ref-mascotas-container">

      <div className="ref-mascotas-header">
        <h2>Mis Mascotas</h2>
        <button className="btn btn-nueva" onClick={() => navigate('/refugio/mascotas/nueva')}>
          + Nueva mascota
        </button>
      </div>

      {mensaje && <p className="ref-alert ref-alert-success">{mensaje}</p>}
      {error   && <p className="ref-alert ref-alert-error">{error}</p>}

      {mascotas.length === 0 ? (
        <p className="ref-empty">No tenés mascotas cargadas.</p>
      ) : (
        <div className="ref-tabla-wrapper">
          <table className="ref-tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Especie</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {mascotas.map((mascota) => (
                <tr key={mascota._id}>
                  <td>{mascota.nombre}</td>
                  <td style={{ textTransform: 'capitalize' }}>{mascota.especie}</td>
                  <td><span className={badgeClase(mascota.estado)}>{mascota.estado}</span></td>
                  <td>
                    <div className="ref-acciones">
                      <button
                        className="btn btn-editar"
                        onClick={() => navigate(`/refugio/mascotas/${mascota._id}/edit`)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-eliminar"
                        onClick={() => handleEliminar(mascota._id, mascota.nombre)}
                      >
                        Eliminar
                      </button>
                      {mascota.estado === 'en proceso' && (
                        <>
                          <button
                            className="btn btn-concretar"
                            onClick={() => handleConcretar(mascota._id, mascota.nombre)}
                          >
                            Concretar
                          </button>
                          <button
                            className="btn btn-rechazar"
                            onClick={() => handleRechazar(mascota._id, mascota.nombre)}
                          >
                            Rechazar
                          </button>
                        </>
                      )}
                    </div>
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

export default RefugioMascotas
