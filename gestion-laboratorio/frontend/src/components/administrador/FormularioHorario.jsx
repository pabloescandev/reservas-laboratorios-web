import { useState } from 'react';
import { crearHorario } from '../../services/horarioService';
import { crearBloqueo } from '../../services/bloqueoService';
import './GestionHorarios.css';

const DIAS = [
    { numero: 1, nombre: 'Lunes' },
    { numero: 2, nombre: 'Martes' },
    { numero: 3, nombre: 'Miércoles' },
    { numero: 4, nombre: 'Jueves' },
    { numero: 5, nombre: 'Viernes' },
    { numero: 6, nombre: 'Sábado' },
];

function fechaLocalHoy() {
    const h = new Date();
    return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
}

// laboratorios: [{ id, nombre }]
export function FormularioHorario({ laboratorios = [], labId, onCambiarLab, onGuardado }) {
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    async function handleGuardarHorario(e) {
        e.preventDefault();
        setError('');

        const formulario = e.currentTarget;
        const datos = Object.fromEntries(new FormData(formulario).entries());

        const idLaboratorio = Number(datos.idLaboratorio);
        const diaSemana = Number(datos.diaSemana);
        const entrada = String(datos.entrada || '').trim();
        const salida = String(datos.salida || '').trim();
        const fechaBloqueo = String(datos.fechaBloqueo || '').trim();
        const horaBloqueo = String(datos.bloqueo || '').trim();

        if (!idLaboratorio || !diaSemana || !entrada || !salida) {
            setError('Complete laboratorio, día, hora de entrada y hora de salida.');
            return;
        }
        if (entrada >= salida) {
            setError('La hora de salida debe ser mayor que la hora de entrada.');
            return;
        }
        if (!fechaBloqueo && horaBloqueo) {
            setError('Seleccione una fecha de bloqueo para indicar hora de bloqueo.');
            return;
        }
        if (fechaBloqueo && horaBloqueo && (horaBloqueo < entrada || horaBloqueo >= salida)) {
            setError('La hora de bloqueo debe estar dentro de la franja horaria registrada.');
            return;
        }

        try {
            setGuardando(true);
            await crearHorario({ labId: idLaboratorio, diaSemana, entrada, salida });

            if (fechaBloqueo) {
                await crearBloqueo({
                    tipo: 'C',
                    motivo: 'Bloqueo puntual configurado en horario',
                    fechaInicio: fechaBloqueo,
                    fechaFin: fechaBloqueo,
                    diaSemana,
                    horaInicio: horaBloqueo || null,
                    horaFin: horaBloqueo ? salida : null,
                    labId: idLaboratorio,
                });
            }

            formulario.reset();
            onGuardado?.(
                idLaboratorio,
                fechaBloqueo
                    ? 'Franja horaria y bloqueo registrados correctamente.'
                    : 'Franja horaria registrada correctamente.'
            );
        } catch (err) {
            setError(err.message || 'No se pudo registrar la franja horaria');
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="tarjeta-config-horario" onSubmit={handleGuardarHorario} aria-busy={guardando}>
            <p className="subtitulo-seccion">1. Horario base de atención</p>
            <div className="fila-campos-horario">
                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="lab-horario">Laboratorio:</label>
                    <select
                        id="lab-horario"
                        name="idLaboratorio"
                        className="selector-horario"
                        value={labId ?? ''}
                        onChange={(e) => onCambiarLab?.(Number(e.target.value))}
                        required
                    >
                        {laboratorios.map((lab) => (
                            <option key={lab.id} value={lab.id}>{lab.nombre}</option>
                        ))}
                    </select>
                </div>

                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="dia-semana">Día de la semana:</label>
                    <select id="dia-semana" name="diaSemana" className="selector-horario" required>
                        {DIAS.map((d) => (
                            <option key={d.numero} value={d.numero}>{d.nombre}</option>
                        ))}
                    </select>
                </div>

                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="hora-entrada">Hora de entrada:</label>
                    <input id="hora-entrada" name="entrada" type="time" className="caja-horario" required />
                </div>

                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="hora-salida">Hora de salida:</label>
                    <input id="hora-salida" name="salida" type="time" className="caja-horario" required />
                </div>
            </div>

            <p className="subtitulo-seccion">2. Bloqueo puntual (opcional)</p>
            <div className="fila-campos-horario">
                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="fecha-bloqueo">Fecha de bloqueo:</label>
                    <input
                        id="fecha-bloqueo"
                        name="fechaBloqueo"
                        type="date"
                        min={fechaLocalHoy()}
                        className="caja-horario caja-bloqueo-opcional"
                        aria-describedby="ayuda-fecha-bloqueo"
                    />
                    <span id="ayuda-fecha-bloqueo" className="texto-ayuda">
                        Día específico en que se suspende la atención
                    </span>
                </div>

                <div className="campo-horario">
                    <label className="etiqueta-horario" htmlFor="hora-bloqueo">Hora de bloqueo:</label>
                    <input
                        id="hora-bloqueo"
                        name="bloqueo"
                        type="time"
                        className="caja-horario caja-bloqueo-opcional"
                        aria-describedby="ayuda-hora-bloqueo"
                    />
                    <span id="ayuda-hora-bloqueo" className="texto-ayuda">
                        Hora en la que inicia el bloqueo en esa fecha
                    </span>
                </div>
            </div>

            <div role="alert">{error && <p className="texto-ayuda">{error}</p>}</div>

            <button type="submit" className="boton-guardar-horario" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar configuración'}
            </button>
        </form>
    );
}