import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { LoginPage } from './pages/LoginPage';
import { LaboratoriosCatalogoPage } from './pages/LaboratoriosCatalogoPage';
import { AdminUsuariosPage } from './pages/AdminUsuariosPage';
import { AdminLaboratoriosPage } from './pages/AdminLaboratoriosPage';

const ROLES = { A: 'Administrador', D: 'Docente', E: 'Estudiante' };

function PaginaInicio() {
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  // Sin sesión, regresa al login
  if (!usuario) return <Navigate to="/" replace />;

  return (
    <LaboratoriosCatalogoPage
      rol={ROLES[usuario.usu_rol]}
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function RutaAdmin({ children }) {
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  if (!usuario) return <Navigate to="/" replace />;
  if (usuario.usu_rol !== 'A') return <Navigate to="/inicio" replace />;

  return children;
}

function PaginaUsuarios() {
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  return (
    <AdminUsuariosPage
      rol="Administrador"
      nombreUsuario={`${usuario.usu_nombres} ${usuario.usu_apellidos}`}
    />
  );
}

function PaginaLaboratorios() {
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  return (
    <AdminLaboratoriosPage
      rol="Administrador"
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
          path="/admin/usuarios"
          element={<RutaAdmin><PaginaUsuarios /></RutaAdmin>}
        />
        <Route
          path="/admin/laboratorios"
          element={<RutaAdmin><PaginaLaboratorios /></RutaAdmin>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;