import { MainLayout } from '../components/layout/MainLayout';
import { GestionEquipos } from '../components/administrador/GestionEquipos';

export function AdminEquiposPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionEquipos />
    </MainLayout>
  );
}