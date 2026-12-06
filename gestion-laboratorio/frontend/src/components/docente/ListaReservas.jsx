import { useCallback, useEffect, useState } from 'react';
import {
    ESTADOS_RESERVA,
    cancelarReserva,
    listarReservas,
} from '../../services/reservaService';
import './ListaReservas.css';

const CLASES_ESTADO = {
    A: 'badge-estado estado-aprobada',
    R: 'badge-estado estado-rechazada',
    C: 'badge-estado estado-cancelada',
    F: 'badge-estado estado-finalizada',
    P: 'badge-estado estado-pendiente',
};

function normalizar(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function ListaReservas() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const cargarSolicitudes = useCallback(() => {
        listarReservas()
            .then(setSolicitudes)
            .catch((err) => setError(err.message));
    }, []);

    useEffect(() => {
        cargarSolicitudes();
    }, [cargarSolicitudes]);

    async function handleCancelar(resId) {
        setError('');
        setExito('');
        try {
            await cancelarReserva(resId);
            setExito('Solicitud cancelada.');
            cargarSolicitudes();
        } catch (err) {
            setError(err.message);
        }
    }

    const solicitudesVisibles = solicitudes.filter((s) =>
        normalizar(s.lab_nombre).includes(normalizar(busqueda))
    );

    return (
        <section className="tarjeta-historial">
            <div className="encabezado-historial">
                <h2 className="titulo-tarjeta">Mis solicitudes de laboratorio</h2>

                <label htmlFor="buscar-laboratorio" className="solo-lectores">
                    Buscar por nombre de laboratorio
                </label>
                <input
                    id="buscar-laboratorio"
                    type="search"
                    className="buscador-reservas"
                    placeholder="Buscar laboratorio..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
                
                <button type="button" className="boton-nueva-reserva">
                    Nueva reserva
                </button>
            </div>


            {error && (
                <p className="mensaje-reserva mensaje-reserva-error" role="alert">
                    {error}
                </p>
            )}
            {exito && (
                <p className="mensaje-reserva mensaje-reserva-exito" role="status">
                    {exito}
                </p>
            )}

            {solicitudes.length === 0 ? (
                <p className="ayuda-reserva">Todavía no tienes solicitudes.</p>
            ) : solicitudesVisibles.length === 0 ? (
                <p className="ayuda-reserva">
                    No se encontraron solicitudes para "{busqueda}".
                </p>
            ) : (
                <table className="tabla-solicitudes">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Laboratorio</th>
                            <th>Fecha</th>
                            <th>Franja</th>
                            <th>Asignatura</th>
                            <th>Motivo</th>
                            <th>Estado</th>
                            <th>Mensaje de respuesta</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {solicitudesVisibles.map((reserva) => (
                            <tr key={reserva.res_id}>
                                <td>{reserva.res_id}</td>
                                <td>{reserva.lab_nombre}</td>
                                <td>{reserva.res_fecha}</td>
                                <td>
                                    {reserva.hor_entrada} – {reserva.hor_salida}
                                </td>
                                <td>{reserva.res_asignatura}</td>
                                <td>{reserva.res_motivo}</td>
                                <td>
                                    <span className={CLASES_ESTADO[reserva.res_estado]}>
                                        {ESTADOS_RESERVA[reserva.res_estado]}
                                    </span>
                                </td>
                                <td>{reserva.res_mensaje_respuesta || '—'}</td>
                                <td>
                                    {['P', 'A'].includes(reserva.res_estado) && (
                                        <button
                                            type="button"
                                            className="boton-cancelar-solicitud"
                                            onClick={() => handleCancelar(reserva.res_id)}
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}