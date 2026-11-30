import { MainLayout } from '../components/layout/MainLayout';
import { GestionIncidencias } from '../components/administrador/GestionIncidencias';

export function AdminIncidenciasPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionIncidencias />
    </MainLayout>
  );
}