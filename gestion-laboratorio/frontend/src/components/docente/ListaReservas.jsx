import { useCallback, useEffect, useState } from 'react';
import { ESTADOS_RESERVA, cancelarReserva, listarReservas } from '../../services/reservaService';

const CLASES_ESTADO = {
    A: 'badge-estado estado-aprobada',
    R: 'badge-estado estado-rechazada',
    C: 'badge-estado estado-cancelada',
    F: 'badge-estado estado-finalizada',
    P: 'badge-estado estado-pendiente',
};

export function ListaReservas({ refreshTrigger = 0 }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const [error, setError] = useState('');
    const [mensajeEstado, setMensajeEstado] = useState('');

    const cargarSolicitudes = useCallback(() => {
        setError('');
        listarReservas()
            .then(setSolicitudes)
            .catch((err) => setError(err.message));
    }, []);

    useEffect(() => {
        cargarSolicitudes();
    }, [cargarSolicitudes, refreshTrigger]);

    async function handleCancelar(resId) {
        setError('');
        setMensajeEstado('');
        try {
            await cancelarReserva(resId);
            setMensajeEstado('Solicitud cancelada.');
            cargarSolicitudes();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <section className="tarjeta-historial">
            <h2 className="titulo-tarjeta">Mis solicitudes de laboratorio</h2>

            {error && (
                <p className="mensaje-reserva mensaje-reserva-error" role="alert">
                    {error}
                </p>
            )}
            {mensajeEstado && (
                <p className="mensaje-reserva mensaje-reserva-exito" role="status">
                    {mensajeEstado}
                </p>
            )}

            {solicitudes.length === 0 ? (
                <p className="ayuda-reserva">Todavía no tienes solicitudes.</p>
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
                        {solicitudes.map((reserva) => (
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