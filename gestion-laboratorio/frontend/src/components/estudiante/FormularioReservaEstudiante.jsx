import { useEffect, useState } from 'react';
import { listarEquiposDeLaboratorio } from '../../services/laboratorioService';
import { obtenerDisponibilidad, reservarPuesto } from '../../services/reservaService';
import '../docente/FormularioReservas.css'; 

export function FormularioReservaEstudiante({ laboratorio, franjaSenalada, onExito }) {
    const [equipoId, setEquipoId] = useState('');
    const [motivo, setMotivo] = useState('');
    const [equiposLibres, setEquiposLibres] = useState([]);
    const [cupos, setCupos] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    const labId = laboratorio?.lab_id;
    const fecha = franjaSenalada?.fechaISO;
    const horId = franjaSenalada?.horId;

    // Cupos y equipos libres de la franja elegida
    useEffect(() => {
        setEquipoId('');
        setEquiposLibres([]);
        setCupos(null);
        if (!labId || !fecha || !horId) return;

        let activo = true;
        Promise.all([listarEquiposDeLaboratorio(labId), obtenerDisponibilidad(labId, fecha)])
            .then(([equipos, datos]) => {
                if (!activo) return;
                const dia = datos.dias.find((d) => d.fecha === fecha);
                const franja = (dia?.franjas || []).find((f) => f.hor_id === Number(horId));
                const reservados = franja?.equiposReservados || [];
                setCupos(franja?.cupos ?? null);
                setEquiposLibres(
                    (Array.isArray(equipos) ? equipos : []).filter(
                        (eq) => eq.equ_estado === 'O' && !reservados.includes(eq.equ_id)
                    )
                );
            })
            .catch((err) => activo && setError(err.message));

        return () => {
            activo = false;
        };
    }, [labId, fecha, horId]);

    if (!laboratorio || !franjaSenalada) {
        return (
            <p className="mensaje-reserva mensaje-reserva-error">
                Falta seleccionar un laboratorio o una franja horaria.
            </p>
        );
    }

    async function handleReservar(e) {
        e.preventDefault();
        setEnviando(true);
        setError('');
        setExito('');

        try {
            await reservarPuesto({
                horId: Number(horId),
                fecha,
                equId: equipoId ? Number(equipoId) : undefined,
                motivo,
            });
            setExito(equipoId ? 'Equipo reservado.' : 'Puesto reservado.');
            setEquipoId('');
            setMotivo('');
            onExito?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form className="tarjeta-solicitud" onSubmit={handleReservar} aria-busy={enviando}>
            <div className="resumen-seleccion-reserva">
                <p><strong>Laboratorio:</strong> {laboratorio.lab_nombre}</p>
                <p><strong>Fecha:</strong> {fecha}</p>
                <p><strong>Franja:</strong> {franjaSenalada.etiqueta}</p>
                {cupos && (
                    <p><strong>Cupos:</strong> {cupos.disponibles} de {cupos.total} disponibles</p>
                )}
            </div>

            <div className="campo-reserva">
                <label className="etiqueta-reserva" htmlFor="equipo-estudiante">
                    Puesto o equipo:
                </label>
                <select
                    id="equipo-estudiante"
                    className="entrada-reserva"
                    value={equipoId}
                    onChange={(e) => setEquipoId(e.target.value)}
                    aria-describedby="ayuda-equipo-estudiante"
                >
                    <option value="">Solo un puesto</option>
                    {equiposLibres.map((eq) => (
                        <option key={eq.equ_id} value={eq.equ_id}>
                            {eq.equ_codigo} · {eq.equ_tipo}
                        </option>
                    ))}
                </select>
                <small id="ayuda-equipo-estudiante" className="ayuda-reserva">
                    {equiposLibres.length} equipos libres en esta franja. Si no eliges ninguno,
                    reservas solo un puesto.
                </small>
            </div>

            <div className="campo-reserva">
                <label className="etiqueta-reserva" htmlFor="motivo-estudiante">
                    Motivo (opcional):
                </label>
                <input
                    id="motivo-estudiante"
                    className="entrada-reserva"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    maxLength={300}
                />
            </div>

            <div role="alert">
                {error && <p className="mensaje-reserva mensaje-reserva-error">{error}</p>}
            </div>
            <div role="status">
                {exito && <p className="mensaje-reserva mensaje-reserva-exito">{exito}</p>}
            </div>

            <button type="submit" className="boton-solicitar" disabled={enviando || !horId}>
                {enviando ? 'Reservando…' : 'Confirmar reserva'}
            </button>
        </form>
    );
}