import { MainLayout } from '../components/layout/MainLayout';
import { GestionReportes } from '../components/administrador/GestionReportes';

export function AdminReportesPage({ rol, nombreUsuario }) {
    return (
        <MainLayout rol={rol} nombreUsuario={nombreUsuario}>
            <GestionReportes />
        </MainLayout>
    );
}