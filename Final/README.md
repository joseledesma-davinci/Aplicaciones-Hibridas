# 🐾 Sistema de Adopción de Mascotas

API REST + Frontend React para gestión y consulta de mascotas en adopción.

---

## 👤 Datos del alumno

| Campo | Detalle |
|---|---|
| **Nombre y Apellido** | José Nicolás Ledesma |
| **Materia** | Aplicaciones Híbridas |
| **Docente** | Jonathan Emanuel Cruz |
| **Comisión** | DWN4AV |

---

## 🌐 Deploy

| Servicio | URL |
|---|---|
| **Frontend** | https://aplicaciones-hibridas-chi.vercel.app |
| **Backend** | https://adopcion-mascotas-api.onrender.com/ |

---

## 📁 Estructura del proyecto

```
Aplicaciones Hibridas/final/
├── Backend/      → Node.js + Express + MongoDB
└── Frontend/     → React + Vite
```

---

## 🔧 Backend — API REST

### Tecnologías
- Node.js con ES Modules
- Express
- MongoDB + Mongoose
- JWT para autenticación
- bcryptjs para hash de contraseñas
- Multer para subida de imágenes

### Entidades
- `Usuario` (roles: `usuario`, `refugio`, `admin`)
- `Refugio`
- `Mascota`

### Endpoints

#### Auth (públicos)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |

#### Mascotas (públicos)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/mascotas` | Listar mascotas (filtros: especie, estado) |
| GET | `/api/mascotas/:id` | Detalle de una mascota |

#### Mascotas (admin y refugio)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/mascotas` | Crear mascota |
| PUT | `/api/mascotas/:id` | Actualizar mascota |
| DELETE | `/api/mascotas/:id` | Eliminar mascota |
| POST | `/api/mascotas/:id/foto` | Subir foto de mascota |

#### Mascotas (solo refugio — propias)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/mascotas/mis-mascotas` | Listar mascotas del refugio autenticado |
| PATCH | `/api/mascotas/:id/concretar` | Concretar adopción (en proceso → adoptado) |
| PATCH | `/api/mascotas/:id/rechazar` | Rechazar solicitud (en proceso → disponible) |

#### Mascotas (usuario autenticado)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/mascotas/:id/adoptar` | Solicitar adopción (disponible → en proceso) |

#### Refugios (públicos)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/refugios` | Listar refugios |
| GET | `/api/refugios/:id` | Detalle de un refugio |

#### Refugios (admin)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/refugios` | Crear refugio |
| PUT | `/api/refugios/:id` | Actualizar refugio |
| DELETE | `/api/refugios/:id` | Eliminar refugio |

#### Usuarios (autenticado)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/usuarios/me` | Perfil propio |
| POST | `/api/usuarios/profileimage` | Subir foto de perfil |

#### Usuarios (admin)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/usuarios` | Listar usuarios |
| GET | `/api/usuarios/:id` | Detalle de un usuario |
| POST | `/api/usuarios` | Crear usuario |
| PUT | `/api/usuarios/:id` | Actualizar usuario |
| DELETE | `/api/usuarios/:id` | Eliminar usuario |

---

## 🖥️ Frontend — React + Vite

### Tecnologías
- React
- Vite
- React Router DOM
- Fetch API

### Vistas

| Ruta | Acceso | Descripción |
|---|---|---|
| `/` | Público | Home con mascotas disponibles |
| `/mascotas` | Público | Catálogo con filtros |
| `/mascotas/:id` | Público | Detalle de mascota |
| `/refugios` | Público | Listado de refugios |
| `/refugios/:id` | Público | Detalle de refugio |
| `/login` | Público | Iniciar sesión |
| `/register` | Público | Registrar usuario |
| `/perfil` | Autenticado | Perfil y foto de perfil |
| `/admin/mascotas` | Solo admin | CRUD de mascotas |
| `/admin/refugios` | Solo admin | CRUD de refugios |
| `/admin/usuarios` | Solo admin | CRUD de usuarios |
| `/refugio/mascotas` | Solo refugio | Listado de mascotas propias |
| `/refugio/mascotas/nueva` | Solo refugio | Crear mascota |
| `/refugio/mascotas/:id/edit` | Solo refugio | Editar mascota propia |
| `/acceso-denegado` | Público | Acceso denegado |

---

## 🔐 Roles y permisos

| Acción | Sin sesión | Usuario | Refugio | Admin |
|---|---|---|---|---|
| Consultar mascotas y refugios | ✅ | ✅ | ✅ | ✅ |
| Registrarse e iniciar sesión | ✅ | ✅ | ✅ | ✅ |
| Ver perfil propio | ❌ | ✅ | ✅ | ✅ |
| Subir foto de perfil | ❌ | ✅ | ✅ | ✅ |
| Solicitar adopción | ❌ | ✅ | ❌ | ❌ |
| Gestionar mascotas propias | ❌ | ❌ | ✅ | ✅ |
| Concretar / rechazar adopción | ❌ | ❌ | ✅ | ✅ |
| Subir foto de mascota | ❌ | ❌ | ✅ | ✅ |
| CRUD de todos las mascotas | ❌ | ❌ | ❌ | ✅ |
| CRUD de todos los refugios | ❌ | ❌ | ❌ | ✅ |
| CRUD de todos los usuarios | ❌ | ❌ | ❌ | ✅ |

---

## 🗂️ Estados de una mascota

```
disponible  →  en proceso  →  adoptado
                    ↓
                disponible   (si se rechaza)
```

| Estado | Quién lo cambia |
|---|---|
| `disponible` | Estado inicial al crear |
| `en proceso` | Usuario al solicitar adopción |
| `adoptado` | Refugio al concretar |
| `disponible` (vuelta) | Refugio al rechazar |

---

## 🖼️ Imágenes

Las imágenes de mascotas se suben con `multipart/form-data` al endpoint `/api/mascotas/:id/foto`. El backend usa **Multer** para procesarlas y las guarda en la carpeta `uploads/`. En MongoDB se guarda solo la ruta relativa (ej. `/uploads/mascotas/firulais.jpg`). El frontend arma la URL completa con `VITE_API_URL + imagenUrl`.

> **Nota:** En el plan gratuito de Render el disco es efímero. Las imágenes se pierden con cada redeploy. Para producción real se recomienda integrar Cloudinary o AWS S3.

---

## ⚙️ Variables de entorno

### Backend (Render)
| Variable | Descripción |
|---|---|
| `MONGODB_URI` | String de conexión a MongoDB Atlas |
| `SECRET_KEY` | Clave para firmar los JWT |
| `PORT` | Asignado automáticamente por Render |

### Frontend (Vercel)
| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base del backend |
