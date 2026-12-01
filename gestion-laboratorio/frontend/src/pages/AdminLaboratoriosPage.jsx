import { useLocation } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { GestionLaboratorios } from '../components/administrador/GestionLaboratorios';

export function AdminLaboratoriosPage({ rol, nombreUsuario }) {
  const location = useLocation();
  const laboratorioInicialId = location.state?.labIdSeleccionado ?? '';

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionLaboratorios laboratorioInicialId={laboratorioInicialId} />
    </MainLayout>
  );
}