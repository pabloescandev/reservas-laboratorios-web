# Sistema de gestión y reserva de laboratorios

Aplicación web para administrar laboratorios, equipos, horarios y reservas, con tres roles: **administrador**, **docente** y **estudiante**. También permite reportar incidencias de equipos y recibir notificaciones.

## Arquitectura

- **Backend:** API REST con Node.js y Express (puerto `3001`).
- **Base de datos:** SQLite local, un archivo en `backend/data/dev.sqlite`. No hay que instalar ningún servidor de base de datos.
- **Frontend:** React con Vite, que consume la API.
- **Seguridad:** sesiones con JWT, contraseñas cifradas con bcrypt y rutas protegidas por rol.

```
gestion-laboratorio/
├── backend/    API, base de datos y scripts de inicialización
└── frontend/   Interfaz de usuario
```

## Requisitos

- [Node.js](https://nodejs.org/) 22 o superior (con npm). Comprobar con `node -v`.

## Instalación y ejecución

Se necesitan **dos terminales**, una para el backend y otra para el frontend. Los comandos son para PowerShell, pero funcionan igual en otras terminales.


### 1. Clonar el repositorio

```powershell
git clone <URL_DEL_REPOSITORIO>   # ← COMPLETAR
cd reservas-laboratorios-web/gestion-laboratorio
```

### 2. Backend

```powershell
cd backend
npm install
```

Crear el archivo de configuración copiando la plantilla:

```powershell
Copy-Item .env.example .env
```

Abrir `.env` y reemplaza la clave por una propia:

```dotenv
JWT_SECRET=escribe_aqui_una_clave_larga_y_aleatoria
JWT_EXPIRES_IN=8h
```

Para generar una clave aleatoria:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Crear las tablas y cargar los datos de prueba (**solo la primera vez**):

```powershell
node src/database/init.js
node src/database/seed.js
```

Iniciar el servidor:

```powershell
npm start
```

Debe aparecer:

```
Servidor corriendo en http://localhost:3001
SQLite conectado en: ...\backend\data\dev.sqlite
```

Dejar esta terminal abierta. Para comprobar que responde, abre <http://localhost:3001/api/health>.

### 3. Frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abrir en el navegador la dirección que muestre Vite (normalmente <http://localhost:5173>).

> El frontend se conecta a `http://localhost:3001/api`, así que el backend debe estar encendido.

## Usuarios de prueba

El script `seed.js` crea estos usuarios:  ← COMPLETAR con los datos reales de `seed.js`

| Rol           | Correo                  | Contraseña |
|---------------|-------------------------|------------|
| Administrador | `admin@ejemplo.com`     | `********` |
| Docente       | `docente@ejemplo.com`   | `********` |
| Estudiante    | `estudiante@ejemplo.com`| `********` |

Desde la cuenta de administrador se pueden crear más usuarios en **Gestión de usuarios**.

## Uso diario

Una vez instalado, solo hace falta:

```powershell
# Terminal 1
cd backend
npm start

# Terminal 2
cd frontend
npm run dev
```

Los datos se conservan en `backend/data/dev.sqlite` aunque se cierre el servidor.


