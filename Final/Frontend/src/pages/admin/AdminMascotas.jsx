import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenerMascotas, eliminarMascota } from '../../service/api'
import './css/AdminMascotas.css'

const API_URL = import.meta.env.VITE_API_URL

function AdminMascotas() {
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError]     = useState(null)
  const [mensaje, setMensaje] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    cargarMascotas()
  }, [])

  async function cargarMascotas() {
    try {
      setCargando(true)
      setError(null)
      const result = await obtenerMascotas()
      setMascotas(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(id, nombre) {
    if (!confirm(`¿Eliminar a ${nombre}?`)) return
    try {
      await eliminarMascota(id)
      setMensaje(`${nombre} eliminado correctamente`)
      cargarMascotas()
    } catch (err) {
      setMensaje(err.message)
    }
  }

  if (cargando) return <p className="adm-cargando">Cargando mascotas...</p>
  if (error)    return <p className="adm-error">Error: {error}</p>

  const getEstadoBadge = (estado) => {
    const clases = {
      'disponible': 'badge-disponible',
      'en proceso': 'badge-en-proceso',
      'adoptado':   'badge-adoptado'
    }
    return clases[estado] || 'badge-default'
  }

  return (
    <div className="admin-mascotas-container">
      <div className="admin-mascotas-header">
        <h2>Gestión de Mascotas</h2>
        <button
          className="btn btn-primary btn-nueva"
          onClick={() => navigate('/admin/mascotas/nueva')}
        >
          + Nueva mascota
        </button>
      </div>

      {mensaje && (
        <div className="adm-alert adm-alert-success">
          {mensaje}
        </div>
      )}

      {mascotas.length === 0 ? (
        <div className="adm-empty-state">
          <p>No hay mascotas cargadas.</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/admin/mascotas/nueva')}
          >
            Crear la primera mascota
          </button>
        </div>
      ) : (
        <div className="adm-mascotas-grid">
          {mascotas.map((mascota) => (
            <div key={mascota._id} className="adm-mascota-card">
              {mascota.imagenUrl && (
                <div className="adm-mascota-imagen">
                  <img
                    src={`${API_URL}${mascota.imagenUrl}`}
                    alt={mascota.nombre}
                  />
                </div>
              )}
              <div className="adm-mascota-contenido">
                <h3>{mascota.nombre}</h3>
                <div className="adm-mascota-info">
                  <p><strong>Especie:</strong> <span>{mascota.especie}</span></p>
                  <p><strong>Edad:</strong> <span>{mascota.edad} años</span></p>
                  <p><strong>Tamaño:</strong> <span>{mascota.tamano || mascota.tamanio}</span></p>
                  {mascota.refugio && (
                    <p><strong>Refugio:</strong> <span>{mascota.refugio.nombre || '—'}</span></p>
                  )}
                  <p>
                    <strong>Estado:</strong>
                    <span className={`badge ${getEstadoBadge(mascota.estado)}`}>
                      {mascota.estado}
                    </span>
                  </p>
                </div>
              </div>
              <div className="adm-mascota-acciones">
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/admin/mascotas/${mascota._id}/edit`)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleEliminar(mascota._id, mascota.nombre)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminMascotas
