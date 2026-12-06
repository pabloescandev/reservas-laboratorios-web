import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell } from 'lucide-react';
import './Notificaciones.css';

const API = 'http://localhost:3001/api';
const cabeceras = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const TIPOS_NOTIFICACION = {
    S: { etiqueta: 'Solicitud', clase: 'tipo-solicitud' },
    A: { etiqueta: 'Aprobación', clase: 'tipo-aprobacion' },
    R: { etiqueta: 'Reserva', clase: 'tipo-reserva' },
    I: { etiqueta: 'Incidencia', clase: 'tipo-incidencia' },
};

function obtenerRolCodigo(rolProp) {
    if (rolProp === 'Administrador' || rolProp === 'A') return 'A';
    if (rolProp === 'Docente' || rolProp === 'D') return 'D';
    if (rolProp === 'Estudiante' || rolProp === 'E') return 'E';

    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        return usuario?.usu_rol || null;
    } catch {
        return null;
    }
}

function obtenerRutaNotificacion(notificacion, rolCodigo) {
    const tipo = notificacion.not_tipo;

    if (tipo === 'I') {
        return rolCodigo === 'A' ? '/admin/incidencias' : '/incidencias';
    }

    if (tipo === 'S' || tipo === 'R' || tipo === 'A') {
        if (rolCodigo === 'A') return '/admin/reservas';
        if (rolCodigo === 'D') return '/docente/reservas';
        if (rolCodigo === 'E') return '/estudiante/reservas';
    }

    return '/inicio';
}

export function Notificaciones({ rol }) {
    const [lista, setLista] = useState([]);
    const [abierto, setAbierto] = useState(false);
    const [anuncio, setAnuncio] = useState('');
    const contenedor = useRef(null);
    const boton = useRef(null);
    const conocidas = useRef(null); // ids ya vistos, para anunciar solo los nuevos
    const navigate = useNavigate();
    const rolCodigo = obtenerRolCodigo(rol);

    useEffect(() => {
        function cargar() {
            fetch(`${API}/notificaciones`, { headers: cabeceras() })
                .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
                .then((datos) => {
                    const ids = new Set(datos.map((n) => n.not_id));
                    if (conocidas.current) {
                        const nuevas = datos.filter((n) => !conocidas.current.has(n.not_id));
                        if (nuevas.length > 0) {
                            setAnuncio(
                                nuevas.length === 1
                                    ? `Nueva notificación: ${nuevas[0].not_mensaje}`
                                    : `Tienes ${nuevas.length} notificaciones nuevas`
                            );
                        }
                    }
                    conocidas.current = ids;
                    setLista(datos);
                })
                .catch((err) => console.error('Error al cargar notificaciones:', err));
        }

        cargar();
        const intervalo = setInterval(cargar, 15000); // revisa cada 15 segundos
        return () => clearInterval(intervalo);
    }, []);

    // Cierra con Esc (devolviendo el foco al botón) y al hacer clic fuera
    useEffect(() => {
        if (!abierto) return;

        function alTeclear(e) {
            if (e.key === 'Escape') {
                setAbierto(false);
                boton.current?.focus();
            }
        }
        function alHacerClic(e) {
            if (contenedor.current && !contenedor.current.contains(e.target)) {
                setAbierto(false);
            }
        }

        document.addEventListener('keydown', alTeclear);
        document.addEventListener('mousedown', alHacerClic);
        return () => {
            document.removeEventListener('keydown', alTeclear);
            document.removeEventListener('mousedown', alHacerClic);
        };
    }, [abierto]);

    async function marcarLeida(id) {
        const res = await fetch(`${API}/notificaciones/${id}/leida`, {
            method: 'PATCH',
            headers: cabeceras(),
        });
        if (res.ok) {
            setLista((prev) => prev.map((n) => (n.not_id === id ? { ...n, not_leida: 1 } : n)));
        }
    }

    async function alSeleccionarNotificacion(notificacion) {
        if (!notificacion.not_leida) {
            await marcarLeida(notificacion.not_id);
        }
        setAbierto(false);
        navigate(obtenerRutaNotificacion(notificacion, rolCodigo));
    }

    const sinLeer = lista.filter((n) => n.not_leida === 0).length;
    const etiqueta =
        sinLeer > 0
            ? `Notificaciones, ${sinLeer} sin leer`
            : 'Notificaciones, ninguna sin leer';

    return (
        <div className="notificaciones" ref={contenedor}>
            <button
                ref={boton}
                type="button"
                className="boton-notificaciones"
                aria-label={etiqueta}
                aria-expanded={abierto}
                aria-controls="panel-notificaciones"
                onClick={() => setAbierto(!abierto)}
            >
                <Bell size={18} aria-hidden="true" />
                {sinLeer > 0 && (
                    <span className="contador-notificaciones" aria-hidden="true">
                        {sinLeer}
                    </span>
                )}
            </button>

            {/* Región que anuncia las notificaciones nuevas a los lectores de pantalla */}
            <p className="solo-lectores" role="status" aria-live="polite">
                {anuncio}
            </p>

            {abierto && (
                <section
                    id="panel-notificaciones"
                    className="panel-notificaciones"
                    aria-label="Lista de notificaciones"
                >
                    {lista.length === 0 && (
                        <p className="notificaciones-vacio">No tienes notificaciones</p>
                    )}

                    <ul className="notificaciones-lista">
                        {lista.map((n) => {
                            const infoTipo = TIPOS_NOTIFICACION[n.not_tipo] || {
                                etiqueta: 'Notificación',
                                clase: 'tipo-general',
                            };

                            return (
                                <li key={n.not_id}>
                                    <button
                                        type="button"
                                        className={`notificacion-item ${n.not_leida ? '' : 'sin-leer'}`}
                                        onClick={() => alSeleccionarNotificacion(n)}
                                    >
                                        <span className="solo-lectores">
                                            {n.not_leida ? 'Leída: ' : 'Sin leer: '}
                                        </span>
                                        {!n.not_leida && (
                                            <span className="punto-sin-leer" aria-hidden="true" />
                                        )}

                                        <span className={`etiqueta-notificacion ${infoTipo.clase}`}>
                                            {infoTipo.etiqueta}
                                        </span>

                                        <span className="notificacion-mensaje">{n.not_mensaje}</span>
                                        <small>{n.not_fecha_creacion}</small>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
        </div>
    );
}