import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { obtenerRefugio } from '../service/api'
import './css/RefugioDetalle.css'

function RefugioDetalle() {
  const { id } = useParams()
  const [refugio, setRefugio] = useState(null)
  const navigate = useNavigate()
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function cargarRefugio() {
      try {
        setCargando(true)
        setError(null)
        const result = await obtenerRefugio(id)
        setRefugio(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargarRefugio()
  }, [id])

  if (cargando) return <p className="refugio-estado">Cargando refugio...</p>
  if (error)    return <p className="refugio-estado">Error: {error}</p>
  if (!refugio) return <p className="refugio-estado">Refugio no encontrado.</p>

  return (
    <div className="refugio-detalle-page">

      <div className="refugio-card">
        <h2 className="refugio-nombre">{refugio.nombre}</h2>
        <hr className="refugio-divider" />

        <ul className="refugio-lista">
          <li>
            <span>Ciudad</span>
            <strong>{refugio.ciudad}</strong>
          </li>
          <li>
            <span>Dirección</span>
            <strong>{refugio.direccion}</strong>
          </li>
          <li>
            <span>Teléfono</span>
            <strong>{refugio.telefono}</strong>
          </li>
          <li>
            <span>Email</span>
            <strong>{refugio.email}</strong>
          </li>
        </ul>
      </div>

      <button className="detalle-volver" onClick={() => navigate(-1)}>
        ← Volver
      </button>

    </div>
  )
}

export default RefugioDetalle
