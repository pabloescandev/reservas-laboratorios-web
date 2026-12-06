import { useState } from 'react';
import { solicitarLaboratorio } from '../../services/reservaService';
import './FormularioReservas.css';

export function FormularioReservas({ laboratorio, franjaSenalada, onExito }) {
    const [asignatura, setAsignatura] = useState('');
    const [motivo, setMotivo] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    if (!laboratorio || !franjaSenalada) {
        return (
            <p className="mensaje-reserva mensaje-reserva-error">
                Falta seleccionar un laboratorio o una franja horaria.
            </p>
        );
    }

    async function handleCrearReserva(e) {
        e.preventDefault();
        setEnviando(true);
        setError('');
        setExito('');

        try {
            await solicitarLaboratorio({
                horId: Number(franjaSenalada.horId),
                fecha: franjaSenalada.fechaISO,
                asignatura,
                motivo,
            });
            setExito('Solicitud enviada. Queda pendiente hasta que el administrador la revise.');
            setAsignatura('');
            setMotivo('');
            onExito?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form className="tarjeta-solicitud" onSubmit={handleCrearReserva}>
            <div className="resumen-seleccion-reserva">
                <p><strong>Laboratorio:</strong> {laboratorio.lab_nombre}</p>
                <p><strong>Fecha:</strong> {franjaSenalada.fechaISO}</p>
                <p><strong>Franja:</strong> {franjaSenalada.etiqueta}</p>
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

            <button type="submit" className="boton-solicitar" disabled={enviando || !franjaSenalada.horId}>
                {enviando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
        </form>
    );
}