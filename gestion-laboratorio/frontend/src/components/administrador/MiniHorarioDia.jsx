import { useEffect, useState } from 'react';
import { obtenerDisponibilidad } from '../../services/reservaService';
import './MiniHorarioDia.css';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const TIPOS = { L: 'Laboratorio completo', P: 'Puesto', E: 'Equipo' };

function nombreDia(fecha) {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return DIAS[new Date(anio, mes - 1, dia).getDay()];
}

export function MiniHorarioDia({ solicitud, version = 0 }) {
    const [dia, setDia] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const labId = solicitud?.labId;
    const fecha = solicitud?.fecha;

    useEffect(() => {
        setDia(null);
        setError('');
        if (!labId || !fecha) return;

        setCargando(true);
        obtenerDisponibilidad(labId, fecha)
            .then((datos) => setDia(datos.dias.find((d) => d.fecha === fecha) ?? null))
            .catch((err) => setError(err.message))
            .finally(() => setCargando(false));
    }, [labId, fecha, version]);

    if (!solicitud) {
        return (
            <section className="mini-horario" aria-labelledby="titulo-mini-horario">
                <h2 id="titulo-mini-horario" className="mini-titulo">Horario del día</h2>
                <p className="mini-vacio">
                    Selecciona una solicitud para ver la actividad de ese laboratorio en la fecha pedida.
                </p>
            </section>
        );
    }

    const franjas = dia?.franjas ?? [];

    return (
        <section className="mini-horario" aria-labelledby="titulo-mini-horario" aria-busy={cargando}>
            <h2 id="titulo-mini-horario" className="mini-titulo">Horario del día</h2>
            <p className="mini-subtitulo">
                <strong>{solicitud.laboratorio}</strong> · {solicitud.fecha}
            </p>

            <div role="alert">{error && <p className="mini-error">{error}</p>}</div>

            {!cargando && !error && franjas.length === 0 && (
                <p className="mini-vacio">El laboratorio no tiene horario de atención ese día.</p>
            )}

            {franjas.length > 0 && (
                <table className="mini-tabla">
                    <caption className="solo-lectores">
                        Horario del {nombreDia(fecha)} {fecha} en {solicitud.laboratorio}
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">Horario</th>
                            <th scope="col">{nombreDia(fecha)}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {franjas.map((franja) => {
                            const libre = franja.estado === 'libre';
                            const etiqueta =
                                franja.estado === 'bloqueada' ? 'Bloqueada'
                                    : franja.estado === 'reservada' ? 'Reservada'
                                        : 'Libre';
                            const reservas = (franja.reservas ?? []).filter((r) =>
                                ['P', 'A'].includes(r.res_estado)
                            );

                            return (
                                <tr key={franja.hor_id}>
                                    <th scope="row" className="mini-hora">
                                        {franja.entrada} – {franja.salida}
                                    </th>
                                    <td className={libre ? 'mini-celda mini-libre' : 'mini-celda mini-ocupada'}>
                                        <strong>{etiqueta}</strong>
                                        {franja.bloqueo && (
                                            <span className="mini-detalle">
                                                {franja.bloqueo.motivo || 'Sin motivo'}
                                            </span>
                                        )}
                                        {reservas.map((r) => (
                                            <span key={r.res_id} className="mini-detalle">
                                                {r.usu_nombres} {r.usu_apellidos} · {TIPOS[r.res_tipo]}
                                                {r.res_estado === 'P' ? ' (pendiente)' : ''}
                                            </span>
                                        ))}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </section>
    );
}