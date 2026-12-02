import { useEffect, useState } from 'react';
import { listarLaboratorios } from '../../services/laboratorioService';
import {
    crearHorario,
    listarHorariosPorLaboratorio,
} from '../../services/horarioService';
import {
    crearBloqueo,
    listarBloqueos,
} from '../../services/bloqueoService';
import { obtenerDisponibilidad } from '../../services/reservaService';
import './GestionHorarios.css';

function normalizarLaboratorio(lab) {
    return {
        id: lab.lab_id ?? lab.id,
        nombre: lab.lab_nombre ?? lab.nombre ?? '',
    };
}

function normalizarHorario(horario) {
    return {
        id: horario.hor_id ?? horario.id,
        idLaboratorio: horario.lab_id ?? horario.idLaboratorio,
        diaSemana: horario.hor_dia_semana ?? horario.diaSemana,
        entrada: horario.hor_entrada ?? horario.entrada,
        salida: horario.hor_salida ?? horario.salida,
    };
}

function normalizarBloqueo(bloqueo) {
    return {
        id: bloqueo.blo_id ?? bloqueo.id,
        tipo: bloqueo.blo_tipo ?? bloqueo.tipo ?? 'C',
        motivo: bloqueo.blo_motivo ?? bloqueo.motivo ?? null,
        fechaInicio: bloqueo.blo_fecha_inicio ?? bloqueo.fechaInicio ?? null,
        fechaFin: bloqueo.blo_fecha_fin ?? bloqueo.fechaFin ?? null,
        diaSemana: bloqueo.blo_dia_semana ?? bloqueo.diaSemana ?? null,
        horaInicio: bloqueo.blo_hora_inicio ?? bloqueo.horaInicio ?? null,
        horaFin: bloqueo.blo_hora_fin ?? bloqueo.horaFin ?? null,
        idLaboratorio: bloqueo.lab_id ?? bloqueo.labId ?? null,
    };
}

function formatearFranja(entrada, salida) {
    return `${entrada} - ${salida}`;
}

function construirAgendaDesdeDisponibilidad(disponibilidad) {
    const agenda = {};
    const franjasSet = new Set();

    const dias = Array.isArray(disponibilidad?.dias) ? disponibilidad.dias : [];
    dias.forEach((dia) => {
        const diaNumero = dia.diaSemana;
        const franjas = Array.isArray(dia.franjas) ? dia.franjas : [];

        franjas.forEach((franja) => {
            const etiquetaFranja = formatearFranja(franja.entrada, franja.salida);
            franjasSet.add(etiquetaFranja);

            let estado = 'Libre';
            let detalle = `Cupos: ${franja.cupos?.disponibles ?? 0}/${franja.cupos?.total ?? 0}`;

            if (franja.estado === 'bloqueada') {
                estado = 'Bloqueada';
                detalle = franja.bloqueo?.motivo || 'Franja bloqueada';
            } else if (franja.estado === 'reservada') {
                estado = 'Reservada';
                detalle = franja.laboratorioAprobado
                    ? 'Laboratorio reservado'
                    : 'Sin cupos disponibles';
            }

            agenda[`${diaNumero}-${etiquetaFranja}`] = { estado, detalle };
        });
    });

    return {
        agenda,
        franjas: Array.from(franjasSet).sort(),
    };
}

export function GestionHorarios() {
    const fechaMinimaHoy = new Date().toISOString().split('T')[0];

    const diasOpciones = [
        { numero: 1, nombre: 'Lunes' },
        { numero: 2, nombre: 'Martes' },
        { numero: 3, nombre: 'Miércoles' },
        { numero: 4, nombre: 'Jueves' },
        { numero: 5, nombre: 'Viernes' },
        { numero: 6, nombre: 'Sábado' },
    ];

    const [laboratorios, setLaboratorios] = useState([]);
    const [labSeleccionado, setLabSeleccionado] = useState('');
    const [horariosBD, setHorariosBD] = useState([]);
    const [bloqueosBD, setBloqueosBD] = useState([]);
    const [agendaActual, setAgendaActual] = useState({});
    const [franjasCalendario, setFranjasCalendario] = useState([]);
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');
    const [guardando, setGuardando] = useState(false);

    async function cargarLaboratorios() {
        try {
            const data = await listarLaboratorios();
            const lista = Array.isArray(data) ? data.map(normalizarLaboratorio) : [];
            setLaboratorios(lista);
            if (lista.length > 0) {
                setLabSeleccionado((actual) => actual || lista[0].id);
            }
        } catch (err) {
            setMensajeError((prev) => prev || err.message || 'No se pudieron cargar los laboratorios');
        }
    }

    async function cargarHorariosYDisponibilidad(idLab) {
        if (!idLab) {
            setHorariosBD([]);
            setBloqueosBD([]);
            setAgendaActual({});
            setFranjasCalendario([]);
            return;
        }

        try {
            setMensajeError('');
            const [horariosData, disponibilidadData, bloqueosData] = await Promise.all([
                listarHorariosPorLaboratorio(idLab),
                obtenerDisponibilidad(idLab),
                listarBloqueos(idLab),
            ]);

            const horariosNormalizados = Array.isArray(horariosData)
                ? horariosData.map(normalizarHorario)
                : [];
            setHorariosBD(horariosNormalizados);

            const bloqueosNormalizados = Array.isArray(bloqueosData)
                ? bloqueosData.map(normalizarBloqueo)
                : [];
            setBloqueosBD(bloqueosNormalizados);

            const { agenda, franjas } = construirAgendaDesdeDisponibilidad(disponibilidadData);
            setAgendaActual(agenda);
            setFranjasCalendario(franjas);
        } catch (err) {
            setMensajeError(err.message || 'No se pudieron cargar los horarios del laboratorio');
        }
    }

    useEffect(() => {
        cargarLaboratorios();
    }, []);

    useEffect(() => {
        if (labSeleccionado !== '') {
            cargarHorariosYDisponibilidad(labSeleccionado);
        }
    }, [labSeleccionado]);

    async function handleGuardarHorario(e) {
        e.preventDefault();
        setMensajeError('');
        setMensajeExito('');

        const formulario = e.currentTarget;
        const datos = Object.fromEntries(new FormData(formulario).entries());

        const idLaboratorio = Number(datos.idLaboratorio);
        const diaSemana = Number(datos.diaSemana);
        const entrada = String(datos.entrada || '').trim();
        const salida = String(datos.salida || '').trim();
        const fechaBloqueo = String(datos.fechaBloqueo || '').trim();
        const horaBloqueo = String(datos.bloqueo || '').trim();

        if (!idLaboratorio || !diaSemana || !entrada || !salida) {
            setMensajeError('Complete laboratorio, día, hora de entrada y hora de salida.');
            return;
        }

        if (entrada >= salida) {
            setMensajeError('La hora de salida debe ser mayor que la hora de entrada.');
            return;
        }

        if (!fechaBloqueo && horaBloqueo) {
            setMensajeError('Seleccione una fecha de bloqueo para indicar hora de bloqueo.');
            return;
        }

        if (fechaBloqueo && horaBloqueo && (horaBloqueo < entrada || horaBloqueo >= salida)) {
            setMensajeError('La hora de bloqueo debe estar dentro de la franja horaria registrada.');
            return;
        }

        try {
            setGuardando(true);
            await crearHorario({
                labId: idLaboratorio,
                diaSemana,
                entrada,
                salida,
            });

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
            setLabSeleccionado(idLaboratorio);
            await cargarHorariosYDisponibilidad(idLaboratorio);
            setMensajeExito(
                fechaBloqueo
                    ? 'Franja horaria y bloqueo registrados correctamente.'
                    : 'Franja horaria registrada correctamente.'
            );
        } catch (err) {
            console.error('Error al guardar franja:', err);
            setMensajeError(err.message || 'No se pudo registrar la franja horaria');
        } finally {
            setGuardando(false);
        }
    }

    function buscarBloqueoParaHorario(item) {
        return bloqueosBD.find((b) => {
            const mismoLab =
                b.idLaboratorio !== null &&
                Number(b.idLaboratorio) === Number(item.idLaboratorio);
            const mismoDia =
                b.diaSemana !== null &&
                Number(b.diaSemana) === Number(item.diaSemana);

            if (!mismoLab || !mismoDia) return false;

            if (b.horaInicio && b.horaFin) {
                return b.horaInicio < item.salida && b.horaFin > item.entrada;
            }

            return true;
        }) || null;
    }

    function obtenerNombreDia(numeroDia) {
        const encontrado = diasOpciones.find((d) => d.numero === numeroDia);
        return encontrado ? encontrado.nombre : `Día ${numeroDia}`;
    }

    function obtenerEstiloCelda(bloque) {
        if (!bloque) return 'celda-bloque bloque-sin-atencion';
        if (bloque.estado === 'Libre') return 'celda-bloque bloque-libre';
        if (bloque.estado === 'Reservada') return 'celda-bloque bloque-reservada';
        return 'celda-bloque bloque-bloqueada';
    }

    const horariosFiltrados = horariosBD.filter(
        (h) => Number(h.idLaboratorio) === Number(labSeleccionado)
    );

    return (
        <div className="contenedor-horarios">
            {mensajeError && <p className="texto-ayuda">{mensajeError}</p>}
            {mensajeExito && <p className="texto-ayuda">{mensajeExito}</p>}

            {/* 1. Formulario mapeado directamente a los campos de la BD */}
            <form className="tarjeta-config-horario" onSubmit={handleGuardarHorario}>
                <div className="encabezado-tarjeta">
                    <h2 className="titulo-horario">
                        Definir horario y bloqueos de laboratorio
                    </h2>
                </div>

                <p className="subtitulo-seccion">1. Horario base de atención</p>
                <div className="fila-campos-horario">
                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="lab-horario">
                            Laboratorio:
                        </label>
                        <select
                            id="lab-horario"
                            name="idLaboratorio"
                            className="selector-horario"
                            value={labSeleccionado}
                            onChange={(e) => setLabSeleccionado(Number(e.target.value))}
                            required
                        >
                            {laboratorios.map((lab) => (
                                <option key={lab.id} value={lab.id}>
                                    {lab.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="dia-semana">
                            Día de la semana:
                        </label>
                        <select
                            id="dia-semana"
                            name="diaSemana"
                            className="selector-horario"
                            required
                        >
                            {diasOpciones.map((dia) => (
                                <option key={dia.numero} value={dia.numero}>
                                    {dia.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="hora-entrada">
                            Hora de entrada:
                        </label>
                        <input
                            id="hora-entrada"
                            name="entrada"
                            type="time"
                            className="caja-horario"
                            required
                        />
                    </div>

                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="hora-salida">
                            Hora de salida:
                        </label>
                        <input
                            id="hora-salida"
                            name="salida"
                            type="time"
                            className="caja-horario"
                            required
                        />
                    </div>
                </div>

                <p className="subtitulo-seccion">
                    2. Bloqueo puntual (Opcional - dejar vacío si no hay bloqueo)
                </p>
                <div className="fila-campos-horario">
                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="fecha-bloqueo">
                            Fecha de bloqueo:
                        </label>
                        <input
                            id="fecha-bloqueo"
                            name="fechaBloqueo"
                            type="date"
                            min={fechaMinimaHoy}
                            className="caja-horario caja-bloqueo-opcional"
                        />
                        <span className="texto-ayuda">
                            Día específico en que se suspende la atención
                        </span>
                    </div>

                    <div className="campo-horario">
                        <label className="etiqueta-horario" htmlFor="hora-bloqueo">
                            Hora de bloqueo:
                        </label>
                        <input
                            id="hora-bloqueo"
                            name="bloqueo"
                            type="time"
                            className="caja-horario caja-bloqueo-opcional"
                        />
                        <span className="texto-ayuda">
                            Hora en la que inicia el bloqueo en esa fecha
                        </span>
                    </div>
                </div>

                <button
                    type="submit"
                    className="boton-guardar-horario"
                    disabled={guardando}
                >
                    {guardando ? 'Guardando...' : 'Guardar configuración'}
                </button>
            </form>

            {/* 2. Tabla de registros configurados para el laboratorio seleccionado */}
            <section className="tarjeta-tabla-horarios">
                <div className="encabezado-tarjeta">
                    <h2 className="titulo-horario">Horarios registrados del laboratorio</h2>
                </div>

                <table className="tabla-bd-horarios">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Día (BD)</th>
                            <th>Entrada</th>
                            <th>Salida</th>
                            <th>Fecha bloqueo</th>
                            <th>Hora bloqueo</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {horariosFiltrados.length > 0 ? (
                            horariosFiltrados.map((item) => {
                                const bloqueoAsociado = buscarBloqueoParaHorario(item);
                                const fechaBloqueoMostrada = item.fechaBloqueo || bloqueoAsociado?.fechaInicio || null;
                                const horaBloqueoMostrada = item.bloqueo || bloqueoAsociado?.horaInicio || null;

                                return (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td>
                                            {obtenerNombreDia(item.diaSemana)} ({item.diaSemana})
                                        </td>
                                        <td>{item.entrada}</td>
                                        <td>{item.salida}</td>
                                        <td>{fechaBloqueoMostrada || '—'}</td>
                                        <td>{horaBloqueoMostrada || '—'}</td>
                                        <td>
                                            {fechaBloqueoMostrada ? (
                                                <span className="badge-bloqueo">Con bloqueo</span>
                                            ) : (
                                                <span className="badge-sin-bloqueo">Normal</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={7}>
                                    No hay horarios registrados aún para este laboratorio.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </section>

            {/* 3. Vista de calendario semanal */}
            <section className="tarjeta-calendario">
                <div className="encabezado-tarjeta">
                    <h2 className="titulo-horario">Calendario semanal de disponibilidad</h2>
                </div>

                <div className="controles-calendario">
                    <div className="campo-horario selector-lab-calendario">
                        <label className="etiqueta-horario" htmlFor="ver-lab-calendario">
                            Visualizar laboratorio:
                        </label>
                        <select
                            id="ver-lab-calendario"
                            className="selector-horario"
                            value={labSeleccionado}
                            onChange={(e) => setLabSeleccionado(Number(e.target.value))}
                        >
                            {laboratorios.map((lab) => (
                                <option key={lab.id} value={lab.id}>
                                    {lab.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="leyenda-estados">
                        <span className="item-leyenda">
                            <span className="punto-estado punto-libre" /> Libre
                        </span>
                        <span className="item-leyenda">
                            <span className="punto-estado punto-reservada" /> Reservada
                        </span>
                        <span className="item-leyenda">
                            <span className="punto-estado punto-bloqueada" /> Bloqueada
                        </span>
                    </div>
                </div>

                <div className="contenedor-tabla-semanal">
                    <table className="tabla-semanal">
                        <thead>
                            <tr>
                                <th>Horario</th>
                                {diasOpciones.map((dia) => (
                                    <th key={dia.numero}>{dia.nombre}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {franjasCalendario.map((franja) => (
                                <tr key={franja}>
                                    <td className="columna-hora">{franja}</td>
                                    {diasOpciones.map((dia) => {
                                        const clave = `${dia.numero}-${franja}`;
                                        const bloque = agendaActual[clave];

                                        return (
                                            <td key={clave}>
                                                <div className={obtenerEstiloCelda(bloque)}>
                                                    {bloque ? (
                                                        <>
                                                            <span className="titulo-bloque">{bloque.estado}</span>
                                                            <span className="detalle-bloque">{bloque.detalle}</span>
                                                        </>
                                                    ) : (
                                                        <span className="detalle-bloque">Sin atención</span>
                                                    )}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}