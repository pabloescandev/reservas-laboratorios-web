import { useCallback, useEffect, useRef, useState } from 'react';
import { listarLaboratorios } from '../../services/laboratorioService';
import {
    ESTADOS_RESERVA,
    cancelarReserva,
    listarReservas,
    obtenerDisponibilidad,
    solicitarLaboratorio,
} from '../../services/reservaService';
import './ReservaLaboratorio.css';

function fechaLocalHoy() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-${dia}`;
}

const CLASES_ESTADO = {
    A: 'badge-estado estado-aprobada',
    R: 'badge-estado estado-rechazada',
    C: 'badge-estado estado-cancelada',
    F: 'badge-estado estado-finalizada',
    P: 'badge-estado estado-pendiente',
};

export function ReservaLaboratorio({ laboratorioInicialId = '' }) {
    const fechaMinimaHoy = fechaLocalHoy();

    const [laboratorios, setLaboratorios] = useState([]);
    const [labId, setLabId] = useState(laboratorioInicialId ? String(laboratorioInicialId) : '');
    const [fecha, setFecha] = useState('');
    const [franjas, setFranjas] = useState([]);
    const [horId, setHorId] = useState('');
    const [asignatura, setAsignatura] = useState('');
    const [motivo, setMotivo] = useState('');
    const [solicitudes, setSolicitudes] = useState([]);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const campoLaboratorio = useRef(null);

    const cargarSolicitudes = useCallback(() => {
        listarReservas()
            .then(setSolicitudes)
            .catch((err) => setError(err.message));
    }, []);

    useEffect(() => {
        document.title = 'Reservar laboratorio - Gestión de laboratorios';
        listarLaboratorios()
            .then(setLaboratorios)
            .catch((err) => setError(err.message));
        cargarSolicitudes();
    }, [cargarSolicitudes]);

    useEffect(() => {
        setHorId('');
        setFranjas([]);
        if (!labId || !fecha) return;

        obtenerDisponibilidad(labId, fecha)
            .then((datos) => {
                const dia = datos.dias.find((d) => d.fecha === fecha);
                const disponibles = (dia?.franjas || []).filter(
                    (f) => !f.pasada && f.estado !== 'bloqueada' && !f.laboratorioAprobado
                );
                setFranjas(disponibles);
            })
            .catch((err) => setError(err.message));
    }, [labId, fecha]);

    useEffect(() => {
        if (!laboratorioInicialId || laboratorios.length === 0) return;
        const lab = laboratorios.find((l) => String(l.lab_id) === String(laboratorioInicialId));
        if (lab && lab.lab_estado !== 'M') {
            setLabId(String(lab.lab_id));
        }
    }, [laboratorioInicialId, laboratorios]);

    async function handleCrearReserva(e) {
        e.preventDefault();
        setEnviando(true);
        setError('');
        setExito('');
        try {
            await solicitarLaboratorio({ horId: Number(horId), fecha, asignatura, motivo });
            setExito('Solicitud enviada. Queda pendiente hasta que el administrador la revise.');
            setHorId('');
            setAsignatura('');
            setMotivo('');
            setFecha('');
            cargarSolicitudes();
            campoLaboratorio.current?.focus();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    async function handleCancelar(resId) {
        setError('');
        setExito('');
        try {
            await cancelarReserva(resId);
            setExito(`Solicitud ${resId} cancelada.`);
            cargarSolicitudes();
        } catch (err) {
            setError(err.message);
        }
    }

    const sinFranjas = labId && fecha && franjas.length === 0;

    return (
        <div className="contenedor-reservas">
            {/* 1. Formulario para solicitar reserva de laboratorio */}
            <form
                className="tarjeta-solicitud"
                onSubmit={handleCrearReserva}
                aria-labelledby="titulo-reservar"
                aria-busy={enviando}
            >
                <h1 id="titulo-reservar" className="titulo-tarjeta">Reservar laboratorio</h1>
                <p className="ayuda-reserva">
                    Todos los campos son obligatorios.
                </p>

                <div className="fila-doble-reserva">
                    <div className="campo-reserva">
                        <label className="etiqueta-reserva" htmlFor="laboratorio">
                            Laboratorio:
                        </label>
                        <select
                            ref={campoLaboratorio}
                            id="laboratorio"
                            className="selector-reserva"
                            value={labId}
                            onChange={(e) => setLabId(e.target.value)}
                            required
                        >
                            <option value="">Selecciona un laboratorio</option>
                            {laboratorios.map((lab) => (
                                <option key={lab.lab_id} value={lab.lab_id} disabled={lab.lab_estado === 'M'}>
                                    {lab.lab_nombre} (Aforo: {lab.lab_aforo})
                                    {lab.lab_estado === 'M' ? ' — en mantenimiento' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="campo-reserva">
                        <label className="etiqueta-reserva" htmlFor="fecha">
                            Fecha de reserva:
                        </label>
                        <input
                            id="fecha"
                            type="date"
                            className="entrada-reserva"
                            min={fechaMinimaHoy}
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="fila-doble-reserva">
                    <div className="campo-reserva">
                        <label className="etiqueta-reserva" htmlFor="franja">
                            Franja horaria:
                        </label>
                        <select
                            id="franja"
                            className="selector-reserva"
                            value={horId}
                            onChange={(e) => setHorId(e.target.value)}
                            disabled={!labId || !fecha || franjas.length === 0}
                            aria-describedby="ayuda-franja"
                            required
                        >
                            <option value="">
                                {!labId || !fecha ? 'Elige laboratorio y fecha' : 'Selecciona una franja'}
                            </option>
                            {franjas.map((franja) => (
                                <option key={franja.hor_id} value={franja.hor_id}>
                                    {franja.entrada} – {franja.salida}
                                    {franja.cupos.ocupados > 0 ? ` (${franja.cupos.ocupados} estudiantes ya reservados)` : ''}
                                </option>
                            ))}
                        </select>
                        {/* Región siempre presente: el lector anuncia el aviso al aparecer */}
                        <span id="ayuda-franja" className="ayuda-reserva" role="status">
                            {sinFranjas
                                ? 'No hay franjas disponibles ese día.'
                                : !labId || !fecha
                                    ? 'Elige primero un laboratorio y una fecha.'
                                    : ''}
                        </span>
                    </div>

                    <div className="campo-reserva">
                        <label className="etiqueta-reserva" htmlFor="asignatura">
                            Asignatura:
                        </label>
                        <input
                            id="asignatura"
                            className="entrada-reserva"
                            value={asignatura}
                            onChange={(e) => setAsignatura(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>
                </div>

                <div className="campo-reserva">
                    <label className="etiqueta-reserva" htmlFor="motivo">
                        Motivo de la reserva:
                    </label>
                    <textarea
                        id="motivo"
                        className="area-motivo"
                        minLength={3}
                        maxLength={300}
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        required
                        aria-describedby="ayuda-motivo"
                    />
                    <small id="ayuda-motivo" className="ayuda-reserva">
                        Describe la práctica o actividad académica (mínimo 3 caracteres). {motivo.length}/300
                    </small>
                </div>

                <button type="submit" className="boton-solicitar" disabled={enviando}>
                    {enviando ? 'Enviando…' : 'Enviar solicitud'}
                </button>

                {/* Regiones siempre presentes, para que el lector anuncie su contenido al cambiar */}
                <div role="alert">
                    {error && <p className="mensaje-reserva mensaje-reserva-error">{error}</p>}
                </div>
                <div role="status">
                    {exito && <p className="mensaje-reserva mensaje-reserva-exito">{exito}</p>}
                </div>
            </form>

            {/* 2. Tabla de seguimiento con estado y mensaje de respuesta */}
            <section className="tarjeta-historial" aria-labelledby="titulo-solicitudes">
                <h2 id="titulo-solicitudes" className="titulo-tarjeta">Mis solicitudes de laboratorio</h2>

                {solicitudes.length === 0 ? (
                    <p className="ayuda-reserva">Todavía no tienes solicitudes.</p>
                ) : (
                    <table className="tabla-solicitudes">
                        <caption className="solo-lectores">
                            Solicitudes de laboratorio que has enviado, con su estado y la respuesta del administrador
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Laboratorio</th>
                                <th scope="col">Fecha</th>
                                <th scope="col">Franja</th>
                                <th scope="col">Asignatura</th>
                                <th scope="col">Motivo</th>
                                <th scope="col">Estado</th>
                                <th scope="col">Mensaje de respuesta</th>
                                <th scope="col">Acción</th>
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
                                                <span className="solo-lectores"> la solicitud {reserva.res_id}</span>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
}