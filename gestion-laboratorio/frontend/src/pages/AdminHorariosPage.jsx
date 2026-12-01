import { MainLayout } from '../components/layout/MainLayout';
import { GestionHorarios } from '../components/administrador/GestionHorarios';

export function AdminHorariosPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionHorarios />
    </MainLayout>
  );
}