# Gestión de Laboratorio

Aplicación web para la gestión de reservas y recursos de laboratorio, compuesta por un **backend** en Node.js + Express con SQLite (opcion A) y un **frontend** desarrollado con React + Vite.

## Estructura del proyecto

```text
gestion-laboratorio/
├── backend/
│   ├── data/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── router/
│   │   ├── services/
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
<<<<<<< HEAD
│   ├──.gitifnore
=======
│   ├──.gitignore
>>>>>>> 20f01983e7fdaaeafc9818d691d65f2df1522410
└── README.md
```

## Requisitos previos

* **Node.js** (versión LTS recomendada) y **npm**.
* **Git** para clonar el repositorio.

## Instalación

1. **Clonar el repositorio desde GitHub:**

   ```bash
   git clone https://github.com/pabloescandev/reservas-laboratorios-web.git
   cd gestion-laboratorio
   ```

2. **Instalar dependencias del backend:**

   ```bash
   cd backend
   npm install
   ```

3. **Configurar variables de entorno del backend:**

   Copia el archivo de ejemplo `.env.example` a `.env` y define tu clave secreta:

   ```bash
   cp .env.example .env
   ```

   Variables en `.env`:

   ```env
   JWT_SECRET=cambia_esta_clave_por_una_secreta
   JWT_EXPIRES_IN=8h
   ```

4. **Instalar dependencias del frontend:**

   Desde la raíz del proyecto (`gestion-laboratorio`):

   ```bash
   cd frontend
   npm install
   ```

## Creación de la base de datos y carga del seed

Desde la carpeta `backend`:

1. **Inicializar la base de datos** (ejecuta el esquema `src/database/schema.sql` mediante `src/database/init.js`):

   ```bash
   npm run db:init
   ```

2. **Cargar los datos semilla** (`src/database/seed.js`):

   ```bash
   npm run db:seed
   ```

> **Reiniciar la base de datos:** si necesita volver a crear las tablas y cargar el *seed* desde cero, puedes ejecutar:
>
> ```bash
> npm run db:reset
> ```

## Ejecución de la aplicación

Para usar la aplicación en desarrollo, levanta el **backend** y el **frontend** en dos terminales separadas:

1. **Iniciar el servidor backend** (desde `backend/`):

   ```bash
   npx nodemon server.js
   ```

2. **Iniciar el servidor frontend** (desde `frontend/`):

   ```bash
   npm run dev
   ```

## Usuarios de prueba

Los siguientes usuarios se cargan automáticamente al ejecutar `npm run db:seed`:

| Rol | Código de rol | Nombre completo | Correo | Contraseña |
| :--- | :---: | :--- | :--- | :--- |
| Administrador | `A` | Carlos Andrés Vega Molina | `admin@ups.edu.ec` | `Admin123` |
| Docente | `D` | María Fernanda Ortiz Salazar | `docente@ups.edu.ec` | `Docente123` |
| Estudiante | `E` | Luis Alberto Pérez Torres | `estudiante1@est.ups.edu.ec` | `Estudiante123` |
<<<<<<< HEAD
| Estudiante | `E` | Ana Lucía Guzmán Vera | `estudiante2@est.ups.edu.ec` | `Estudiante123` |
=======
| Estudiante | `E` | Ana Lucía Guzmán Vera | `estudiante2@est.ups.edu.ec` | `Estudiante123` |
>>>>>>> 20f01983e7fdaaeafc9818d691d65f2df1522410
