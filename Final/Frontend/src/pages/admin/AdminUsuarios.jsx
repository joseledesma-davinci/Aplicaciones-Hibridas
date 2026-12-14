import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenerUsuarios, eliminarUsuario } from '../../service/api'
import './css/AdminUsuarios.css'

function AdminUsuarios() {
  const [usuarios, setUsuarios]   = useState([])
  const [cargando, setCargando]   = useState(true)
  const [error, setError]         = useState(null)
  const [mensaje, setMensaje]     = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    cargarUsuarios()
  }, [])

  async function cargarUsuarios() {
    try {
      setCargando(true)
      setError(null)
      const result = await obtenerUsuarios()
      setUsuarios(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(id, nombre) {
    if (!confirm(`¿Eliminar al usuario ${nombre}?`)) return
    try {
      await eliminarUsuario(id)
      setMensaje(`${nombre} eliminado correctamente`)
      cargarUsuarios()
    } catch (err) {
      setMensaje(err.message)
    }
  }

  const getRolBadge = (rol) => {
    const clases = {
      'admin':   'badge-admin',
      'refugio': 'badge-refugio',
      'usuario': 'badge-usuario'
    }
    return clases[rol] || 'badge-default'
  }

  if (cargando) return <p className="adm-cargando">Cargando usuarios...</p>
  if (error)    return <p className="adm-error">Error: {error}</p>

  return (
    <div className="admin-lista-container">
      <div className="admin-lista-header">
        <h2>Administrar Usuarios</h2>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/admin/usuarios/nuevo')}
        >
          + Nuevo usuario
        </button>
      </div>

      {mensaje && <div className="adm-alert adm-alert-success">{mensaje}</div>}

      {usuarios.length === 0 ? (
        <div className="adm-empty-state">
          <p>No hay usuarios registrados.</p>
          <button className="btn btn-primary" onClick={() => navigate('/admin/usuarios/nuevo')}>
            Crear el primer usuario
          </button>
        </div>
      ) : (
        <div className="adm-tabla-wrapper">
          <table className="adm-tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario._id}>
                  <td data-label="Nombre">{usuario.nombre}</td>
                  <td data-label="Email">{usuario.email}</td>
                  <td data-label="Rol">
                    <span className={`badge ${getRolBadge(usuario.rol)}`}>
                      {usuario.rol}
                    </span>
                  </td>
                  <td data-label="Acciones" className="adm-acciones-td">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/admin/usuarios/${usuario._id}/edit`)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleEliminar(usuario._id, usuario.nombre)}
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

export default AdminUsuarios
