import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { obtenerMascota, crearMascota, actualizarMascota, obtenerRefugios, subirFotoMascota } from '../../service/api'
import './css/AdminForm.css'

const API_URL = import.meta.env.VITE_API_URL

const FORM_INICIAL = {
  nombre: '',
  especie: '',
  raza: '',
  edad: '',
  tamano: '',
  sexo: '',
  estado: '',
  refugio: '',
  imagenUrl: ''
}

function AdminMascotaForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [form, setForm] = useState(FORM_INICIAL)
  const [refugios, setRefugios] = useState([])
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  const [foto, setFoto] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    async function cargarDatos() {
      try {
        const resRefugios = await obtenerRefugios()
        setRefugios(resRefugios.data)

        if (esEdicion) {
          const resMascota = await obtenerMascota(id)
          const m = resMascota.data
          setForm({
            nombre:   m.nombre   || '',
            especie:  m.especie  || '',
            raza:     m.raza     || '',
            edad:     m.edad     ?? '',
            tamano:   m.tamano   || m.tamanio || '',
            sexo:     m.sexo     || '',
            estado:   m.estado   || '',
            refugio:  m.refugio?._id || m.refugio || '',
            imagenUrl: m.imagenUrl || ''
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
      const { imagenUrl, ...datos } = form

      let idMascota
      if (esEdicion) {
        await actualizarMascota(id, datos)
        idMascota = id
      } else {
        const resultado = await crearMascota(datos)
        idMascota = resultado.data._id
      }
      if (foto) {
        await subirFotoMascota(idMascota, foto)
      }
      navigate('/admin/mascotas')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  function handleFoto(e) {
    const archivo = e.target.files[0]
    if (!archivo) return
    setFoto(archivo)
    setPreview(URL.createObjectURL(archivo))
  }

  if (cargando) return <p>Cargando...</p>

  return (
    <div className="form-page">
      <h2 className="form-titulo">{esEdicion ? 'Editar Mascota' : 'Nueva Mascota'}</h2>

      {error && <p className="form-error">{error}</p>}

      <form className="form-admin" onSubmit={handleSubmit}>

        <div className="form-grupo">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input className="form-control" id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
        </div>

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

        <div className="form-grupo">
          <label className="form-label" htmlFor="raza">Raza</label>
          <input className="form-control" id="raza" name="raza" value={form.raza} onChange={handleChange} required />
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="edad">Edad</label>
          <input className="form-control" id="edad" name="edad" type="number" min="0" value={form.edad} onChange={handleChange} required />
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

        <div className="form-grupo">
          <label className="form-label" htmlFor="estado">Estado</label>
          <select className="form-control" id="estado" name="estado" value={form.estado} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            <option value="disponible">Disponible</option>
            <option value="en proceso">En proceso</option>
            <option value="adoptado">Adoptado</option>
          </select>
        </div>

        <div className="form-grupo">
          <label className="form-label" htmlFor="refugio">Refugio</label>
          <select className="form-control" id="refugio" name="refugio" value={form.refugio} onChange={handleChange} required>
            <option value="">Seleccioná</option>
            {refugios.map((r) => (
              <option key={r._id} value={r._id}>{r.nombre}</option>
            ))}
          </select>
        </div>

        <div className="form-grupo form-archivo">
          <label className="form-label">Foto de la mascota</label>
          {(preview || form.imagenUrl) && (
            <img
              className="form-preview"
              src={preview || `${API_URL}${form.imagenUrl}`}
              alt="Preview"
            />
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFoto} />
          <small>JPG, PNG o WebP · máx. 2 MB</small>
        </div>

        <div className="form-acciones">
          <button className="btn-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear mascota'}
          </button>
          <button className="btn-cancelar" type="button" onClick={() => navigate('/admin/mascotas')}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  )
}

export default AdminMascotaForm
