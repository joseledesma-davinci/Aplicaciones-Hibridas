import { Routes, Route } from 'react-router-dom'
import './App.css'

import Nav from './components/Nav'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRouter from './components/RoleRouter'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Perfil from './pages/Perfil'
import AccesoDenegado from './pages/AccesoDenegado'

import Mascotas from './pages/Mascotas'
import MascotaDetalle from './pages/MascotaDetalle'
import RefugioDetalle from './pages/RefugioDetalle'

import AdminMascotas from './pages/admin/AdminMascotas'
import AdminMascotaForm from './pages/admin/AdminMascotaForm'
import AdminRefugios from './pages/admin/AdminRefugios'
import AdminRefugioForm from './pages/admin/AdminRefugioForm'
import AdminUsuarios    from './pages/admin/AdminUsuarios'
import AdminUsuarioForm from './pages/admin/AdminUsuarioForm'

import RefugioMascotas    from './pages/refugio/RefugioMascotas'
import RefugioMascotaForm from './pages/refugio/RefugioMascotaForm'

import logo from './assets/patita verde.svg'

function App() {
  return (
    <>
      <header className="encabezado-principal">
        <div className="logo-titulo">
          <img src={logo} alt="Logo" className="logo-icono" />
          <h1>Adopción de Mascotas</h1>
        </div>
      </header>
      

      <Nav />

      <Routes>

        {/* Rutas públicas */}
        <Route path="/"              element={<Home />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/register"      element={<Register />} />
        <Route path="/mascotas"      element={<Mascotas />} />
        <Route path="/mascotas/:id"  element={<MascotaDetalle />} />
        <Route path="/refugios/:id"  element={<RefugioDetalle />} />
        <Route path="/acceso-denegado" element={<AccesoDenegado />} />

        {/* Rutas protegidas: requieren sesión */}
        <Route element={<ProtectedRoute />}>
          <Route path="/perfil" element={<Perfil />} />

          {/* Solo admin */}
          <Route element={<RoleRouter rolesPermitidos={['admin']} />}>
            <Route path="/admin/mascotas"              element={<AdminMascotas />} />
            <Route path="/admin/mascotas/nueva"        element={<AdminMascotaForm />} />
            <Route path="/admin/mascotas/:id/edit"     element={<AdminMascotaForm />} />
            <Route path="/admin/refugios"              element={<AdminRefugios />} />
            <Route path="/admin/refugios/nuevo"        element={<AdminRefugioForm />} />
            <Route path="/admin/refugios/:id/edit"     element={<AdminRefugioForm />} />
            <Route path="/admin/usuarios"              element={<AdminUsuarios />} />
            <Route path="/admin/usuarios/nuevo"        element={<AdminUsuarioForm />} />
            <Route path="/admin/usuarios/:id/edit"     element={<AdminUsuarioForm />} />
          </Route>

          {/* Solo refugio */}
          <Route element={<RoleRouter rolesPermitidos={['refugio']} />}>
            <Route path="/refugio/mascotas"              element={<RefugioMascotas />} />
            <Route path="/refugio/mascotas/nueva"        element={<RefugioMascotaForm />} />
            <Route path="/refugio/mascotas/:id/edit"     element={<RefugioMascotaForm />} />
          </Route>

        </Route>

      </Routes>

      <footer>
      <p><strong>Alumno:</strong> José Nicolás Ledesma</p>
      <p><strong>Materia:</strong> Aplicaciones Hibridas</p>
      <p><strong>Docente:</strong> Jonathan Emanuel Cruz</p>
      <p><strong>Comisión:</strong> DWN4AV</p>
    </footer>
    </>
  )
}

export default App