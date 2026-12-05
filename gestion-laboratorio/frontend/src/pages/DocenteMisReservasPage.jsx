import { MainLayout } from '../components/layout/MainLayout';
import { ListaReservas } from '../components/docente/ListaReservas';

export function DocenteMisReservasPage({ rol, nombreUsuario }) {
  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <ListaReservas />
    </MainLayout>
  );
}