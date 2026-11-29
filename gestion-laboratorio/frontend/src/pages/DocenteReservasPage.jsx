import { MainLayout } from '../components/layout/MainLayout';
import { ReservaLaboratorio } from '../components/docente/ReservaLaboratorio';

export function DocenteReservasPage({ rol, nombreUsuario }) {

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <ReservaLaboratorio />
    </MainLayout>
  );
}