import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { obtenerMascotas } from '../service/api'
import './css/Mascotas.css'

function Mascotas() {
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [filtros, setFiltros] = useState({ especie: '', estado: 'disponible' })

  useEffect(() => {
    async function buscarMascotas() {
      try {
        setCargando(true)
        setError(null)

        // Limpiamos los filtros vacíos antes de enviar
        const filtrosActivos = Object.fromEntries(
          Object.entries(filtros).filter(([, v]) => v !== '')
        )

        const result = await obtenerMascotas(filtrosActivos)
        setMascotas(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }

    buscarMascotas()
  }, [filtros])

  function handleFiltro(e) {
    const { name, value } = e.target
    setFiltros({ ...filtros, [name]: value })
  }

  if (cargando) return <p className="mascotas-estado">Cargando mascotas...</p>
  if (error)    return <p className="mascotas-estado">Error: {error}</p>

  return (
    <div className="mascotas-page">
      <h2>Mascotas en adopción</h2>

      <form className="mascotas-filtros">
        <label htmlFor="especie">Especie:</label>
        <select
          id="especie"
          name="especie"
          value={filtros.especie}
          onChange={handleFiltro}
        >
          <option value="">Todas</option>
          <option value="perro">Perro</option>
          <option value="gato">Gato</option>
        </select>
      </form>

      {mascotas.length === 0 ? (
        <p className="mascotas-estado">No hay mascotas disponibles.</p>
      ) : (
        <div className="cardContainer">
          {mascotas.map((mascota) => (
            <article key={mascota._id} className="cardMascota">

              <img
                src={
                  mascota.imagenUrl
                    ? `${import.meta.env.VITE_API_URL}${mascota.imagenUrl}`
                    : 'https://placehold.co/300x200?text=Sin+foto'
                }
                alt={`Foto de ${mascota.nombre}`}
              />

              <div className="cardMascota-body">
                <h4>{mascota.nombre}</h4>
                <p>Raza: {mascota.raza}</p>
                <p>Edad: {mascota.edad} año{mascota.edad !== 1 ? 's' : ''}</p>
                <Link to={`/mascotas/${mascota._id}`}>Ver detalles →</Link>
              </div>

            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Mascotas
