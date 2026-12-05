import { MainLayout } from '../components/layout/MainLayout';
import { CalendarioLaboratorio } from '../components/laboratorio/CalendarioLaboratorio';

export function CalendarioLaboratorioPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <CalendarioLaboratorio />
    </MainLayout>
  );
}