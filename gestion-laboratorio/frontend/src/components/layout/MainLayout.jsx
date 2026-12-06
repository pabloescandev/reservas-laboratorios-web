import './MainLayout.css';
import { NavLink, useNavigate } from 'react-router';
import { useState } from 'react';
import {
    Users, FlaskConical, Monitor, Clock, CalendarCheck, CalendarDays,
    AlertTriangle, BarChart3, Building2, PanelLeftClose, PanelLeftOpen, UserPen, Bell,
} from 'lucide-react';

const OPCIONES_POR_ROL = {
    Administrador: [
        { texto: 'Gestión de usuarios', ruta: '/admin/usuarios', Icono: Users },
        { texto: 'Gestión de laboratorios', ruta: '/admin/laboratorios', Icono: FlaskConical },
        { texto: 'Gestión de equipos', ruta: '/admin/equipos', Icono: Monitor },
        { texto: 'Gestión de horarios', ruta: '/admin/horarios', Icono: Clock },
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio', Icono: CalendarDays },
        { texto: 'Gestión de reservas', ruta: '/admin/reservas', Icono: CalendarCheck },
        { texto: 'Gestión de incidencias', ruta: '/admin/incidencias', Icono: AlertTriangle },
        { texto: 'Reportes', ruta: '/admin/reportes', Icono: BarChart3 },
    ],
    Estudiante: [
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio', Icono: CalendarDays },
        { texto: 'Mis reservas', ruta: '/estudiante/reservas', Icono: Monitor },
        { texto: 'Reporte de incidencia', ruta: '/incidencias', Icono: AlertTriangle },
    ],
    Docente: [
        { texto: 'Calendario de laboratorio', ruta: '/calendario-laboratorio', Icono: CalendarDays },
        { texto: 'Reserva de laboratorio', ruta: '/docente/reservas', Icono: CalendarCheck },
        { texto: 'Reporte de incidencia', ruta: '/incidencias', Icono: AlertTriangle },
    ],
};

export function MainLayout({ rol, nombreUsuario, children }) {
    const opciones = OPCIONES_POR_ROL[rol] || [];
    const navigate = useNavigate();
    const [abiertoNotificaciones, setAbiertoNotificaciones] = useState(false);

    const [colapsada, setColapsada] = useState(() => {
        try {
            return localStorage.getItem('menuColapsado') === '1';
        } catch {
            return false;
        }
    });

    function alternarMenu() {
        const nuevo = !colapsada;
        setColapsada(nuevo);
        try {
            localStorage.setItem('menuColapsado', nuevo ? '1' : '0');
        } catch { /* sin almacenamiento: solo no se recuerda */ }
    }

    // Ventana "Mi perfil" (#25) y nombre que se muestra en la barra (cambia al guardar el perfil)
    const [perfilAbierto, setPerfilAbierto] = useState(false);
    const [nombreMostrado, setNombreMostrado] = useState(nombreUsuario);

    // Al guardar el perfil: actualiza el nombre de la barra y la sesión guardada en localStorage,
    // para que las demás páginas también muestren el nombre nuevo
    function handlePerfilGuardado(usuario) {
        setNombreMostrado(`${usuario.usu_nombres} ${usuario.usu_apellidos}`);
        try {
            const sesion = JSON.parse(localStorage.getItem('usuario')) || {};
            localStorage.setItem('usuario', JSON.stringify({
                ...sesion,
                usu_nombres: usuario.usu_nombres,
                usu_apellidos: usuario.usu_apellidos,
            }));
        } catch { /* sin almacenamiento: el nombre se actualiza solo en esta página */ }
    }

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
            <div className={`barra-lateral ${colapsada ? 'colapsada' : ''}`}>
                <div className="cabecera-lateral">

                    <button
                        type="button"
                        className="boton-menu"
                        onClick={alternarMenu}
                        aria-expanded={!colapsada}
                        aria-controls="menu-principal"
                        aria-label={colapsada ? 'Expandir menú lateral' : 'Contraer menú lateral'}
                    >
                        {colapsada
                            ? <PanelLeftOpen size={20} aria-hidden="true" />
                            : <PanelLeftClose size={20} aria-hidden="true" />}
                    </button>
                </div>

                <nav id="menu-principal" className="menu-navegacion" aria-label="Menú principal">

                    {opciones.map(({ texto, ruta, Icono }) => (
                        <NavLink
                            key={ruta}
                            to={ruta}
                            className="opcion-menu"
                            title={colapsada ? texto : undefined}
                        >
                            {Icono && <Icono size={20} aria-hidden="true" />}
                            <span className="texto-opcion">{texto}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Columna derecha: Barra superior + Contenido */}
            <div className="zona-derecha">
                <header className="barra-superior">
                    <p className="titulo-sistema">Gestión de laboratorios</p>
                    <NavLink
                        to="/inicio"
                        className="opcion-menu opcion-laboratorios"
                        title={colapsada ? 'Laboratorios' : undefined}
                    >
                        <Building2 size={20} aria-hidden="true" />
                        <span className="texto-opcion">Laboratorios</span>
                    </NavLink>

                    <span>
                        <span className="solo-lectores">Rol: </span>
                        {rol}
                    </span>

                    {/* Botón de notificaciones separado del perfil */}
                    {/* Notificaciones separadas del perfil */}
                    <div className="notificaciones-barra">
                        <Notificaciones />
                    </div>

                    {/* Perfil de usuario */}
                    <div className="perfil-usuario">
                        <span className="avatar-usuario" aria-hidden="true" />
                        <span>
                            <span className="solo-lectores">Usuario: </span>
                            {nombreMostrado}
                        </span>
                        <button
                            type="button"
                            className="boton-perfil"
                            onClick={() => setPerfilAbierto(true)}
                            aria-haspopup="dialog"
                        >
                            <UserPen size={16} aria-hidden="true" />
                            <span>Mi perfil</span>
                        </button>
                    </div>

                    <button type="button" className="boton-salir" onClick={cerrarSesion}>
                        Cerrar sesión
                    </button>
                </header>
                <EditarPerfil
                    abierto={perfilAbierto}
                    onCerrar={() => setPerfilAbierto(false)}
                    onGuardado={handlePerfilGuardado}
                />

                {/* Espacio para el contenido principal */}
                <main id="contenido" className="area-contenido" tabIndex={-1}>
                    {children}
                </main>
            </div>
        </div>
    );
}