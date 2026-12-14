import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Nav() {
  const { usuario, autenticado, logout } = useAuth()
  const navigate = useNavigate()

  function cerrarSesion() {
    logout()
    navigate('/login')
  }

  function register() {
    navigate('/register')
  }

  return (
    <nav className="nav">
      {/* Siempre visibles */}
      <Link to="/">Home</Link>
      <Link to="/mascotas">Mascotas</Link>
      

      {autenticado ? (
        <>
          <Link to="/perfil">Perfil</Link>
          {usuario?.rol === 'admin' && (
            <>
              <Link to="/admin/mascotas">Admin Mascotas</Link>
              <Link to="/admin/refugios">Admin Refugios</Link>
              <Link to="/admin/usuarios">Admin Usuarios</Link>
            </>
          )}
          {usuario?.rol === 'refugio' && (
            <Link to="/refugio/mascotas">Mis Mascotas</Link>
          )}
          <span>{usuario.nombre}</span>
          <button onClick={cerrarSesion}>Cerrar Sesión</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <button onClick={register}>Registrarse</button>
          {/* <Link to="/register">Registrarse</Link> */}
        </>
      )}
    </nav>
  )
}

export default Nav