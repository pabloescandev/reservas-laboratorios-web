import { MainLayout } from '../components/layout/MainLayout';
import { CatalogoLaboratorios } from '../components/laboratorio/CatalogoLaboratorios';

export function LaboratoriosCatalogoPage() {
  return (
    <MainLayout rol="Administrador" nombreUsuario="Lucas Mancinelli">
      <CatalogoLaboratorios />
    </MainLayout>
  );
}