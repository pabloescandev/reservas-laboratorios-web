import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import './Notificaciones.css';

const API = 'http://localhost:3001/api';
const cabeceras = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export function Notificaciones() {
    const [lista, setLista] = useState([]);
    const [abierto, setAbierto] = useState(false);
    const [anuncio, setAnuncio] = useState('');
    const contenedor = useRef(null);
    const boton = useRef(null);
    const conocidas = useRef(null); // ids ya vistos, para anunciar solo los nuevos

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

    const sinLeer = lista.filter((n) => n.not_leida === 0).length;
    const etiqueta =
        sinLeer > 0
            ? `Notificaciones, ${sinLeer} ${sinLeer === 1 ? 'sin leer' : 'sin leer'}`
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
                    {lista.length === 0 && <p className="notificaciones-vacio">No tienes notificaciones</p>}

                    <ul className="notificaciones-lista">
                        {lista.map((n) => (
                            <li key={n.not_id}>
                                <button
                                    type="button"
                                    className={`notificacion-item ${n.not_leida ? '' : 'sin-leer'}`}
                                    onClick={() => !n.not_leida && marcarLeida(n.not_id)}
                                >
                                    <span className="solo-lectores">
                                        {n.not_leida ? 'Leída: ' : 'Sin leer: '}
                                    </span>
                                    {!n.not_leida && <span className="punto-sin-leer" aria-hidden="true" />}
                                    {n.not_mensaje}
                                    <small>{n.not_fecha_creacion}</small>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}