import { useEffect, useState } from 'react';
import { listarLaboratorios } from '../../services/laboratorioService';
import { obtenerDisponibilidad, solicitarLaboratorio } from '../../services/reservaService';

function fechaLocalHoy() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export function FormularioReservas({ laboratorioInicialId = '', onReservaCreada }) {
    const fechaMinimaHoy = fechaLocalHoy();

    const [laboratorios, setLaboratorios] = useState([]);
    const [labId, setLabId] = useState(laboratorioInicialId ? String(laboratorioInicialId) : '');
    const [fecha, setFecha] = useState('');
    const [franjas, setFranjas] = useState([]);
    const [horId, setHorId] = useState('');
    const [asignatura, setAsignatura] = useState('');
    const [motivo, setMotivo] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    useEffect(() => {
        listarLaboratorios()
            .then(setLaboratorios)
            .catch((err) => setError(err.message));
    }, []);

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
            if (onReservaCreada) {
                onReservaCreada();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    const sinFranjas = labId && fecha && franjas.length === 0;

    return (
        <form className="tarjeta-solicitud" onSubmit={handleCrearReserva}>
            <h2 className="titulo-tarjeta">Reservar laboratorio</h2>

            <div className="fila-doble-reserva">
                <div className="campo-reserva">
                    <label className="etiqueta-reserva" htmlFor="laboratorio">
                        Laboratorio:
                    </label>
                    <select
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
                    {sinFranjas && (
                        <span className="ayuda-reserva">No hay franjas disponibles ese día.</span>
                    )}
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
                    placeholder="Describe la práctica o actividad académica (mínimo 3 caracteres)"
                />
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

            <button type="submit" className="boton-solicitar" disabled={enviando}>
                {enviando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
        </form>
    );
}