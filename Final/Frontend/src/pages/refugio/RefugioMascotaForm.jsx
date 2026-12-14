import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  obtenerMascota,
  crearMiMascota,
  actualizarMiMascota,
  subirFotoMascota
} from '../../service/api'
import '../admin/css/AdminForm.css'

const API_URL = import.meta.env.VITE_API_URL

const FORM_INICIAL = {
  nombre: '',
  especie: '',
  raza: '',
  edad: '',
  tamano: '',
  sexo: '',
  estado: '',
  refugio: '',    // se carga del backend en edición, no se muestra como campo
  imagenUrl: ''   // solo para mostrar la foto actual, no se manda al PUT
}

function RefugioMascotaForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [form, setForm] = useState(FORM_INICIAL)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  const [foto, setFoto] = useState(null)       // archivo File seleccionado
  const [preview, setPreview] = useState(null) // URL temporal para mostrar preview local

  useEffect(() => {
    if (!esEdicion) {
      setCargando(false)
      return
    }

    async function cargarDatos() {
      try {
        const resMascota = await obtenerMascota(id)
        const m = resMascota.data
        setForm({
          nombre:    m.nombre    || '',
          especie:   m.especie   || '',
          raza:      m.raza      || '',
          edad:      m.edad      ?? '',
          tamano:    m.tamano    || m.tamanio || '',
          sexo:      m.sexo      || '',
          estado:    m.estado    || '',
          refugio:   m.refugio?._id || m.refugio || '',
          imagenUrl: m.imagenUrl || ''
        })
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

  function handleFoto(e) {
    const archivo = e.target.files[0]
    if (!archivo) return
    setFoto(archivo)
    setPreview(URL.createObjectURL(archivo))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    setError(null)

    try {
      // Excluimos imagenUrl (la foto se sube aparte con subirFotoMascota)
      const { imagenUrl, ...datos } = form

      let idMascota
      if (esEdicion) {
        await actualizarMiMascota(id, datos)
        idMascota = id
      } else {
        // En create el backend asigna el refugio desde el token: lo excluimos
        const resultado = await crearMiMascota(datos)
        idMascota = resultado.data._id
      }

      if (foto) {
        await subirFotoMascota(idMascota, foto)
      }

      // Ruta correcta según App.jsx
      navigate('/refugio/mascotas')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) return <p>Cargando...</p>

  return (
    <div className="form-page">
      <h2 className="form-titulo">{esEdicion ? 'Editar Mascota' : 'Nueva Mascota'}</h2>

      {error && <p className="form-error">{error}</p>}

      <form className="form-admin" onSubmit={handleSubmit}>

        {/* Nombre — ancho completo */}
        <div className="form-grupo form-grupo--full">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input
            className="form-control"
            id="nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            required
          />
        </div>

        {/* Especie y Sexo — 2 columnas */}
        <div className="form-grupo">
          <label className="form-label" htmlFor="especie">Especie</label>
          <select className="form-control" id="especie" name="especie" value={form.especie} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            <option value="perro">Perro</option>
            <option value="gato">Gato</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="sexo">Sexo</label>
          <select className="form-control" id="sexo" name="sexo" value={form.sexo} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            <option value="macho">Macho</option>
            <option value="hembra">Hembra</option>
          </select>
        </div>

        {/* Raza — ancho completo */}
        <div className="form-grupo form-grupo--full">
          <label className="form-label" htmlFor="raza">Raza</label>
          <input
            className="form-control"
            id="raza"
            name="raza"
            value={form.raza}
            onChange={handleChange}
            required
          />
        </div>

        {/* Edad y Tamaño — 2 columnas */}
        <div className="form-grupo">
          <label className="form-label" htmlFor="edad">Edad</label>
          <input
            className="form-control"
            id="edad"
            name="edad"
            type="number"
            min="0"
            value={form.edad}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="tamano">Tamaño</label>
          <select className="form-control" id="tamano" name="tamano" value={form.tamano} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            <option value="pequeño">Pequeño</option>
            <option value="mediano">Mediano</option>
            <option value="grande">Grande</option>
          </select>
        </div>

        {/* Estado — ancho completo (no hay select de refugio en este form) */}
        <div className="form-grupo form-grupo--full">
          <label className="form-label" htmlFor="estado">Estado</label>
          <select className="form-control" id="estado" name="estado" value={form.estado} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            <option value="disponible">Disponible</option>
            <option value="en proceso">En proceso</option>
            <option value="adoptado">Adoptado</option>
          </select>
        </div>

        {/* Foto — ancho completo */}
        <div className="form-archivo">
          {(preview || form.imagenUrl) && (
            <img
              className="form-preview"
              src={preview || `${API_URL}${form.imagenUrl}`}
              alt="Preview"
            />
          )}
          <label className="form-label">Foto de la mascota</label>
          <input
            className="form-control"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFoto}
          />
          <small>JPG, PNG o WebP · máx. 2 MB</small>
        </div>

        {/* Botones — ancho completo */}
        <div className="form-acciones">
          <button className="btn-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear mascota'}
          </button>
          <button className="btn-cancelar" type="button" onClick={() => navigate('/refugio/mascotas')}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  )
}

export default RefugioMascotaForm
