import './MainLayout.css';
import { NavLink, useNavigate } from 'react-router';
import { Notificaciones } from './Notificaciones';

const OPCIONES_POR_ROL = {
    Administrador: [
        { texto: 'Gestión de usuarios', ruta: '/admin/usuarios' },
        { texto: 'Gestión de laboratorios', ruta: '/admin/laboratorios' },
        { texto: 'Gestión de equipos', ruta: '/admin/equipos' },
        { texto: 'Gestión de horarios', ruta: '/admin/horarios' },
        { texto: 'Gestión de reservas', ruta: '/admin/reservas' },
        { texto: 'Gestión de incidencias', ruta: '/admin/incidencias' },
        { texto: 'Reportes', ruta: '/admin/reportes' },
    ],
    Estudiante: [
        { texto: 'Reserva de puesto/equipo', ruta: '/estudiante/reservas' },
        { texto: 'Reporte de incidencia', ruta: '/incidencias' },
    ],
    Docente: [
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

    return (
        <div className="pantalla-principal">
            <a className="saltar-contenido" href="#contenido">
                Saltar al contenido principal
            </a>

            {/* Barra lateral */}
            <div className="barra-lateral">
                <p className="titulo-sistema">Gestión de laboratorios</p>

                <nav className="menu-navegacion" aria-label="Menú principal">
                    <NavLink to="/inicio" className="opcion-menu opcion-laboratorios">
                        Laboratorios
                    </NavLink>

                    {opciones.map(({ texto, ruta }) => (
                        <NavLink key={ruta} to={ruta} className="opcion-menu">
                            {texto}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Columna derecha: Barra superior + Contenido */}
            <div className="zona-derecha">
                <header className="barra-superior">
                    <span>
                        <span className="solo-lectores">Rol: </span>
                        {rol}
                    </span>

                    <div className="perfil-usuario">
                        <Notificaciones />
                        <span>
                            <span className="solo-lectores">Usuario: </span>
                            {nombreUsuario}
                        </span>
                    </div>

                    <button type="button" className="boton-salir" onClick={cerrarSesion}>
                        Cerrar sesión
                    </button>
                    
                </header>
                    {/* Espacio para el contenido principal */}
                <main id="contenido" className="area-contenido" tabIndex={-1}>
                    {children}
                </main>
            </div>
        </div>
    );
}