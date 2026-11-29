import { MainLayout } from '../components/layout/MainLayout';
import { CatalogoLaboratorios } from '../components/laboratorio/CatalogoLaboratorios';

export function LaboratoriosCatalogoPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <CatalogoLaboratorios />
    </MainLayout>
  );
}