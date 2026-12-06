import { MainLayout } from '../components/layout/MainLayout';
import { CalendarioLaboratorio } from '../components/laboratorio/CalendarioLaboratorio';

export function CalendarioLaboratorioPage({ rol, nombreUsuario }) {
  const rolCalendario =
  rol === 'Estudiante' ? 'estudiante' : rol === 'Administrador' ? 'administrador' : 'docente';

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <CalendarioLaboratorio rol={rolCalendario} />
    </MainLayout>
  );
}