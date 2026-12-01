import { useEffect, useState } from 'react';
import './Notificaciones.css';

const API = 'http://localhost:3001/api';
const cabeceras = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export function Notificaciones() {
    const [lista, setLista] = useState([]);
    const [abierto, setAbierto] = useState(false);

    useEffect(() => {
        function cargar() {
            fetch(`${API}/notificaciones`, { headers: cabeceras() })
                .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
                .then(setLista)
                .catch((err) => console.error('Error al cargar notificaciones:', err));
        }

        cargar();
        const intervalo = setInterval(cargar, 15000); // revisa cada 15 segundos
        return () => clearInterval(intervalo);
    }, []);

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

    return (
        <div className="notificaciones">
            <button
                type="button"
                className="avatar-usuario boton-notificaciones"
                aria-label="Notificaciones"
                onClick={() => setAbierto(!abierto)}
            >
                {sinLeer > 0 && <span className="contador-notificaciones">{sinLeer}</span>}
            </button>

            {abierto && (
                <ul className="panel-notificaciones">
                    {lista.length === 0 && <li>No tienes notificaciones</li>}
                    {lista.map((n) => (
                        <li
                            key={n.not_id}
                            className={n.not_leida ? '' : 'sin-leer'}
                            onClick={() => !n.not_leida && marcarLeida(n.not_id)}
                        >
                            {n.not_mensaje}
                            <small>{n.not_fecha_creacion}</small>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}