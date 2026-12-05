import './MainLayout.css';
import { useNavigate } from 'react-router';
import { Notificaciones } from './Notificaciones';

const RUTAS = {
    'Gestión de usuarios': '/admin/usuarios',
    'Gestión de laboratorios': '/admin/laboratorios',
    'Gestión de equipos': '/admin/equipos',
    'Gestión de reservas': '/admin/reservas',
    'Reserva de laboratorio': '/docente/reservas',
    'Reporte de incidencia': '/incidencias',
};

const OPCIONES_POR_ROL = {
    Administrador: [
        { texto: 'Gestión de usuarios', ruta: '/admin/usuarios' },
        { texto: 'Gestión de laboratorios', ruta: '/admin/laboratorios' },
        { texto: 'Gestión de equipos', ruta: '/admin/equipos' },
        { texto: 'Gestión de horarios', ruta: '/admin/horarios' },
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio' },
        { texto: 'Gestión de reservas', ruta: '/admin/reservas' },
        { texto: 'Gestión de incidencias', ruta: '/admin/incidencias' },
        { texto: 'Reportes', ruta: '/admin/reportes' },
    ],
    Estudiante: [
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio' },
        { texto: 'Reserva de puesto/equipo', ruta: '/estudiante/reservas' },
        { texto: 'Reporte de incidencia', ruta: '/incidencias' },
    ],
    Docente: [
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio' },
        { texto: 'Reserva de laboratorio', ruta: '/docente/reservas' },
        { texto: 'Reporte de incidencia', ruta: '/incidencias' },
    ],
};

export function MainLayout({ rol, nombreUsuario, children }) {
    const opciones = OPCIONES_POR_ROL[rol] || [];
    const navigate = useNavigate();

    function cerrarSesion() {
        localStorage.clear();
        navigate('/');
    }

    function manejarClickLaboratorios() {
        navigate('/inicio');
    }

    return (
        <div className="pantalla-principal">
            {/* Barra lateral */}
            <aside className="barra-lateral">
                <h1 className="titulo-sistema">Gestión de laboratorios</h1>

                <nav className="menu-navegacion">
                    <button
                        type="button"
                        className="opcion-menu opcion-laboratorios"
                        onClick={manejarClickLaboratorios}
                    >
                        Laboratorios
                    </button>

                    {opciones.map(({ texto, ruta }) => (
                        <button
                            key={texto}
                            type="button"
                            className="opcion-menu"
                            onClick={() => {
                                if (ruta) navigate(ruta);
                            }}
                        >
                            {texto}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Columna derecha: Barra superior + Contenido */}
            <div className="zona-derecha">
                <header className="barra-superior">
                    <span>{rol}</span>

                    <div className="perfil-usuario">
                        <Notificaciones />
                        <span>{nombreUsuario}</span>
                    </div>

                    <button type="button" className="boton-salir" onClick={cerrarSesion}>
                        Cerrar sesión
                    </button>
                </header>

                <main className="area-contenido">{children}</main>
            </div>
        </div>
    );
}