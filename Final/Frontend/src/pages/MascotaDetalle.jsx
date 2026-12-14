import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { obtenerMascota, fetchPrivado } from '../service/api'
import './css/MascotaDetalle.css'

function MascotaDetalle() {
  const { id } = useParams()
  const [mascota, setMascota] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [adoptando, setAdoptando] = useState(false)
  const [mensajeAdopcion, setMensajeAdopcion] = useState(null)

  // Leer rol del token sin necesidad de una petición extra
  const token = sessionStorage.getItem('token')
  let usuarioRol = null
  if (token) {
    try {
      usuarioRol = jwtDecode(token).rol
    } catch {
      // token malformado, se ignora
    }
  }

  useEffect(() => {
    async function cargarMascota() {
      try {
        setCargando(true)
        setError(null)
        const result = await obtenerMascota(id)
        setMascota(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargarMascota()
  }, [id])

  async function iniciarAdopcion() {
    try {
      setAdoptando(true)
      setMensajeAdopcion(null)
      await fetchPrivado(`/api/mascotas/${id}/adoptar`, { method: 'PATCH' })
      setMascota(prev => ({ ...prev, estado: 'en proceso' }))
      setMensajeAdopcion('¡Proceso de adopción iniciado! El refugio se pondrá en contacto con vos.')
    } catch (err) {
      setMensajeAdopcion(err.message)
    } finally {
      setAdoptando(false)
    }
  }

  if (cargando) return <p className="detalle-estado">Cargando mascota...</p>
  if (error)    return <p className="detalle-estado">Error: {error}</p>
  if (!mascota) return <p className="detalle-estado">Mascota no encontrada.</p>

  const puedeAdoptar = token && usuarioRol === 'usuario' && mascota.estado === 'disponible'

  return (
    <div className="detalle-page">
      <div className="detalle-card">
        {/* Foto */}
        <div className="detalle-foto">
          <img
            src={
              mascota.imagenUrl
                ? `${import.meta.env.VITE_API_URL}${mascota.imagenUrl}`
                : 'https://placehold.co/400x300?text=Sin+foto'
            }
            alt={`Foto de ${mascota.nombre}`}
          />
        </div>

        {/* Info */}
        <div className="detalle-info">
          <h2>{mascota.nombre}</h2>

          <ul className="detalle-lista">
            <li><span>Especie</span><strong>{mascota.especie}</strong></li>
            <li><span>Raza</span><strong>{mascota.raza}</strong></li>
            <li><span>Edad</span><strong>{mascota.edad} año{mascota.edad !== 1 ? 's' : ''}</strong></li>
            <li><span>Tamaño</span><strong>{mascota.tamano}</strong></li>
            <li>
              <span>Estado</span>
              <strong className={`detalle-badge detalle-badge--${mascota.estado?.replace(' ', '-')}`}>
                {mascota.estado}
              </strong>
            </li>
            <li>
              <span>Refugio</span>
              <strong>
                {mascota.refugio
                  ? <Link to={`/refugios/${mascota.refugio._id}`}>{mascota.refugio.nombre}</Link>
                  : 'Sin asignar'
                }
              </strong>
            </li>
          </ul>

          {puedeAdoptar && (
            <button className="detalle-btn-adoptar" onClick={iniciarAdopcion} disabled={adoptando}>
              {adoptando ? 'Procesando...' : '🐾 Iniciar adopción'}
            </button>
          )}

          {!token && mascota.estado === 'disponible' && (
            <p className="detalle-login-aviso">
              <Link to="/login">Iniciá sesión</Link> para solicitar la adopción.
            </p>
          )}

          {mensajeAdopcion && (
            <p className={`detalle-mensaje ${mensajeAdopcion.startsWith('¡') ? 'detalle-mensaje--ok' : 'detalle-mensaje--error'}`}>
              {mensajeAdopcion}
            </p>
          )}
        </div>
      </div>

      <Link to="/mascotas" className="detalle-volver">← Volver al listado</Link>
    </div>
  )
}

export default MascotaDetalle
