import { MainLayout } from '../components/layout/MainLayout';
import { GestionLaboratorios } from '../components/administrador/GestionLaboratorios';

export function AdminLaboratoriosPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionLaboratorios />
    </MainLayout>
  );
}