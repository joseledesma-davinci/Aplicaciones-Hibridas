import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenerMascotas } from '../service/api'
import './css/Home.css'

const API_URL = import.meta.env.VITE_API_URL

function Home() {
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    obtenerMascotas({ estado: 'disponible' })
      .then((res) => setMascotas(res.data.slice(0, 6)))
      .catch(() => setMascotas([]))
      .finally(() => setCargando(false))
  }, [])

  return (
    <>
      {/* ── Hero ── */}
      <section className="home-hero">
        <h1>Encontrá a tu compañero ideal 🐾</h1>
        <p>
          Cientos de mascotas esperan una familia. Explorá los refugios,
          conocé a los animales disponibles y dale un nuevo hogar a quien más lo necesita.
        </p>
        <button className="home-hero-btn" onClick={() => navigate('/mascotas')}>
          Ver mascotas disponibles
        </button>
      </section>

      {/* ── Mascotas destacadas ── */}
      <section className="home-section">
        <h2 className="home-section-titulo">Mascotas disponibles</h2>
        <p className="home-section-subtitulo">Estos animales están esperando un hogar ahora mismo</p>

        <div className="home-mascotas-grid">
          {cargando && <p className="home-cargando">Cargando mascotas...</p>}

          {!cargando && mascotas.length === 0 && (
            <p className="home-cargando">No hay mascotas disponibles en este momento.</p>
          )}

          {mascotas.map((m) => (
            <div className="home-mascota-card" key={m._id}>
              {m.imagenUrl ? (
                <img
                  className="home-mascota-img"
                  src={`${API_URL}${m.imagenUrl}`}
                  alt={m.nombre}
                />
              ) : (
                <div className="home-mascota-img-placeholder">
                  {m.especie === 'gato' ? '🐱' : m.especie === 'perro' ? '🐶' : '🐾'}
                </div>
              )}

              <div className="home-mascota-info">
                <h3>{m.nombre}</h3>
                <div className="home-mascota-meta">
                  <span>{m.especie}</span>
                  {m.raza && <span>{m.raza}</span>}
                  {m.edad !== undefined && <span>{m.edad} año{m.edad !== 1 ? 's' : ''}</span>}
                </div>
              </div>

              <button
                className="home-mascota-btn"
                onClick={() => navigate(`/mascotas/${m._id}`)}
              >
                Ver detalle
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ── Cómo adoptar ── */}
      <section className="home-section home-pasos">
        <h2 className="home-section-titulo">¿Cómo adoptar?</h2>
        <p className="home-section-subtitulo">El proceso es simple y está pensado para el bienestar de cada animal</p>

        <div className="home-pasos-grid">
          <div className="home-paso">
            <span className="home-paso-icono">🔍</span>
            <span className="home-paso-num">Paso 1</span>
            <h3>Explorá</h3>
            <p>Navegá el listado de mascotas disponibles y encontrá al que conecte con vos.</p>
          </div>

          <div className="home-paso">
            <span className="home-paso-icono">🤝</span>
            <span className="home-paso-num">Paso 2</span>
            <h3>Contactá</h3>
            <p>Iniciá el proceso de adopción desde la página de la mascota. El refugio se pondrá en contacto con vos.</p>
          </div>

          <div className="home-paso">
            <span className="home-paso-icono">🏠</span>
            <span className="home-paso-num">Paso 3</span>
            <h3>Adoptá</h3>
            <p>Una vez aprobada la solicitud, ¡dale la bienvenida a tu nuevo compañero!</p>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
