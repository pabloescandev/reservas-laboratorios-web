import { MainLayout } from '../components/layout/MainLayout';
import { GestionUsuarios } from '../components/administrador/GestionUsuarios';

export function AdminUsuariosPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionUsuarios />
    </MainLayout>
  );
}