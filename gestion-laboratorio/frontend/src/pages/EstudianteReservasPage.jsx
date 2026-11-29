import { useLocation } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { ReservaEquipo } from '../components/estudiante/ReservaEquipo';

export function EstudianteReservasPage({ rol, nombreUsuario }) {
  const location = useLocation();
  const laboratorioInicialId = location.state?.labIdSeleccionado ?? '';

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <ReservaEquipo laboratorioInicialId={laboratorioInicialId} />
    </MainLayout>
  );
}