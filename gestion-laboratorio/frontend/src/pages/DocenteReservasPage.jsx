import { useLocation } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { ReservaLaboratorio } from '../components/docente/ReservaLaboratorio';

export function DocenteReservasPage({ rol, nombreUsuario }) {
  const location = useLocation();
  const laboratorioInicialId = location.state?.labIdSeleccionado ?? '';

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <ReservaLaboratorio laboratorioInicialId={laboratorioInicialId} />
    </MainLayout>
  );
}