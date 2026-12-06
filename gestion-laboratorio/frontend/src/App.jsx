import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { LoginPage } from './pages/LoginPage';
import { LaboratoriosCatalogoPage } from './pages/LaboratoriosCatalogoPage';
import { CalendarioLaboratorioPage } from './pages/CalendarioLaboratorioPage';
import { AdminUsuariosPage } from './pages/AdminUsuariosPage';
import { AdminLaboratoriosPage } from './pages/AdminLaboratoriosPage';
import { AdminEquiposPage } from './pages/AdminEquiposPage';
import { AdminReservasPage } from './pages/AdminReservasPage';
import { DocenteMisReservasPage } from './pages/DocenteMisReservasPage';
import { IncidenciasPage } from './pages/IncidenciasPage';
import { EstudianteReservasPage } from './pages/EstudianteReservasPage';
import { AdminHorariosPage } from './pages/AdminHorariosPage';
import { AdminIncidenciasPage } from './pages/AdminIncidenciasPage';
import { AdminReportesPage } from './pages/AdminReportesPage';

const ROLES = { A: 'Administrador', D: 'Docente', E: 'Estudiante' };

function obtenerUsuarioSesion() {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch {
    return null;
  }
}

function RutaAutenticada({ children }) {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;
  if (!ROLES[usuario.usu_rol]) return <Navigate to="/" replace />;

  return children;
}

function PaginaInicio() {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;

  return (
    <LaboratoriosCatalogoPage
      rol={ROLES[usuario.usu_rol]}
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaCalendarioLaboratorio() {
  const usuario = obtenerUsuarioSesion();

  return (
    <CalendarioLaboratorioPage
      rol={ROLES[usuario.usu_rol]}
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function RutaAdmin({ children }) {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;
  if (usuario.usu_rol !== 'A') return <Navigate to="/inicio" replace />;

  return children;
}

function RutaDocente({ children }) {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;
  if (usuario.usu_rol !== 'D') return <Navigate to="/inicio" replace />;

  return children;
}

function RutaEstudiante({ children }) {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;
  if (usuario.usu_rol !== 'E') return <Navigate to="/inicio" replace />;

  return children;
}

function RutaIncidencias({ children }) {
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/" replace />;
  if (!['D', 'E'].includes(usuario.usu_rol)) return <Navigate to="/inicio" replace />;

  return children;
}

function PaginaUsuarios() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminUsuariosPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaReportes() {
  const usuario = obtenerUsuarioSesion();
  return (
    <AdminReportesPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaIncidenciasAdmin() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminIncidenciasPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaLaboratorios() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminLaboratoriosPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaEquipos() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminEquiposPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaHorarios() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminHorariosPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaReservasEstudiante() {
  const usuario = obtenerUsuarioSesion();

  return (
    <EstudianteReservasPage
      rol="Estudiante"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaReservas() {
  const usuario = obtenerUsuarioSesion();

  return (
    <AdminReservasPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaReservasDocente() {
  const usuario = obtenerUsuarioSesion();

  return (
    <DocenteMisReservasPage
      rol="Docente"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaIncidencias() {
  const usuario = obtenerUsuarioSesion();

  return (
    <IncidenciasPage
      rol={usuario.usu_rol === 'D' ? 'Docente' : 'Estudiante'}
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/inicio" element={<PaginaInicio />} />

        <Route
          path="/calendario-laboratorio"
          element={
            <RutaAutenticada>
              <PaginaCalendarioLaboratorio />
            </RutaAutenticada>
          }
        />

        <Route
          path="/admin/usuarios"
          element={<RutaAdmin><PaginaUsuarios /></RutaAdmin>}
        />

        <Route
          path="/admin/laboratorios"
          element={<RutaAdmin><PaginaLaboratorios /></RutaAdmin>}
        />

        <Route
          path="/admin/equipos"
          element={<RutaAdmin><PaginaEquipos /></RutaAdmin>}
        />

        <Route
          path="/admin/reservas"
          element={<RutaAdmin><PaginaReservas /></RutaAdmin>}
        />

        <Route
          path="/admin/horarios"
          element={<RutaAdmin><PaginaHorarios /></RutaAdmin>}
        />

        <Route
          path="/docente/reservas"
          element={<RutaDocente><PaginaReservasDocente /></RutaDocente>}
        />

        <Route
          path="/incidencias"
          element={<RutaIncidencias><PaginaIncidencias /></RutaIncidencias>}
        />

        <Route
          path="/estudiante/reservas"
          element={<RutaEstudiante><PaginaReservasEstudiante /></RutaEstudiante>}
        />

        <Route
          path="/admin/incidencias"
          element={<RutaAdmin><PaginaIncidenciasAdmin /></RutaAdmin>}
        />

        <Route
          path="/admin/reportes"
          element={<RutaAdmin><PaginaReportes /></RutaAdmin>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;