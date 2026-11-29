import { MainLayout } from '../components/layout/MainLayout';
import { obtenerUsuarioActual } from '../services/sesion';
import { GestionReservas } from '../components/administrador/GestionReservas';

export function AdminReservasPage({ rol, nombreUsuario }) {

  return (
    <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
      <GestionReservas />
    </MainLayout>
  );
}