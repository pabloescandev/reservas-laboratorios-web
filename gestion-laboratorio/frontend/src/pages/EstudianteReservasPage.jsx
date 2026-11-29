import { MainLayout } from '../components/layout/MainLayout';
import { ReservaEquipo } from '../components/estudiante/ReservaEquipo';

export function EstudianteReservasPage({ rol, nombreUsuario }) {

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <ReservaEquipo />
    </MainLayout>
  );
}