import { useCallback, useEffect, useMemo, useState } from 'react';
import { listarLaboratorios } from '../../services/laboratorioService';
import { obtenerDisponibilidad } from '../../services/reservaService';
import { TarjetaDia } from './TarjetaDia';
import { PanelLateralLaboratorio } from './PanelLateralLaboratorio';
import { BarraAccionCalendario } from './BarraAccionCalendario';
import { listarEquipos } from '../../services/equipoService';
import './CalendarioLaboratorio.css';

const DIAS_SEMANA = [
    { numero: 1, nombre: 'Lunes' },
    { numero: 2, nombre: 'Martes' },
    { numero: 3, nombre: 'Miércoles' },
    { numero: 4, nombre: 'Jueves' },
    { numero: 5, nombre: 'Viernes' },
    { numero: 6, nombre: 'Sábado' },
];

function normalizarLaboratorio(lab) {
    return {
        lab_id: lab.lab_id ?? lab.id,
        lab_nombre: lab.lab_nombre ?? lab.nombre ?? '',
        lab_foto_url: lab.lab_foto_url ?? lab.fotoUrl ?? '',
        lab_aforo: lab.lab_aforo ?? lab.aforo ?? 0,
        lab_activo: lab.lab_activo ?? lab.activo ?? true,
    };
}

function formatearFranja(entrada, salida) {
    return `${entrada} - ${salida}`;
}

function obtenerLunesDeSemana(fechaBase) {
    const copia = new Date(fechaBase);
    copia.setHours(0, 0, 0, 0);
    const diaActual = copia.getDay();
    const desplazamiento = diaActual === 0 ? -6 : 1 - diaActual;
    copia.setDate(copia.getDate() + desplazamiento);
    return copia;
}

function formatearFechaISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function construirAgendaPorDia(disponibilidad) {
    const agendaPorDia = {};
    const mapaFranjas = new Map();

    const dias = Array.isArray(disponibilidad?.dias) ? disponibilidad.dias : [];

    dias.forEach((dia) => {
        const diaNumero = Number(dia.diaSemana);
        if (!agendaPorDia[diaNumero]) {
            agendaPorDia[diaNumero] = {};
        }

        const franjas = Array.isArray(dia.franjas) ? dia.franjas : [];
        franjas.forEach((franja) => {
            const etiqueta = formatearFranja(franja.entrada, franja.salida);

            if (!mapaFranjas.has(etiqueta)) {
                mapaFranjas.set(etiqueta, {
                    etiqueta,
                    entrada: franja.entrada,
                    salida: franja.salida,
                });
            }

            let estado = 'libre';
            if (franja.estado === 'bloqueada') {
                estado = 'bloqueada';
            } else if (franja.estado === 'reservada') {
                estado = 'reservada';
            }

            agendaPorDia[diaNumero][etiqueta] = {
                estado,
                horId: franja.hor_id ?? franja.id ?? null,
            };
        });
    });

    const franjasOrdenadas = Array.from(mapaFranjas.values()).sort((a, b) =>
        a.etiqueta.localeCompare(b.etiqueta)
    );

    return {
        agendaPorDia,
        franjas: franjasOrdenadas,
    };
}

export function CalendarioLaboratorio({
    laboratorioIdExterno = '',
    rol = 'docente',
    onSeleccionarFranja,
}) {
    const [laboratorios, setLaboratorios] = useState([]);
    const [labSeleccionado, setLabSeleccionado] = useState(laboratorioIdExterno);
    const [lunesActual, setLunesActual] = useState(() => obtenerLunesDeSemana(new Date()));
    const [agendaPorDia, setAgendaPorDia] = useState({});
    const [franjas, setFranjas] = useState([]);
    const [franjaSenalada, setFranjaSenalada] = useState(null);
    const [panelAbierto, setPanelAbierto] = useState(true);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [equiposLab, setEquiposLab] = useState([]);
    const [cargandoEquipos, setCargandoEquipos] = useState(false);

    useEffect(() => {
        if (laboratorioIdExterno !== '' && laboratorioIdExterno !== undefined) {
            setLabSeleccionado(Number(laboratorioIdExterno));
            setFranjaSenalada(null);
        }
    }, [laboratorioIdExterno]);

    useEffect(() => {
        let activo = true;
        listarLaboratorios()
            .then((data) => {
                if (!activo) return;
                const lista = Array.isArray(data) ? data.map(normalizarLaboratorio) : [];
                setLaboratorios(lista);
                if (lista.length > 0) {
                    setLabSeleccionado((actual) => actual || lista[0].lab_id);
                }
            })
            .catch((err) => {
                if (!activo) return;
                setError(err.message || 'No se pudieron cargar los laboratorios.');
            });

        return () => {
            activo = false;
        };
    }, []);

    const cargarDisponibilidad = useCallback(async (idLab, fechaLunes) => {
        if (!idLab) {
            setAgendaPorDia({});
            setFranjas([]);
            return;
        }

        try {
            setCargando(true);
            setError('');
            const fechaSemanaISO = formatearFechaISO(fechaLunes);
            const data = await obtenerDisponibilidad(idLab, fechaSemanaISO);
            const construida = construirAgendaPorDia(data);
            setAgendaPorDia(construida.agendaPorDia);
            setFranjas(construida.franjas);
        } catch (err) {
            setError(err.message || 'No se pudo cargar la disponibilidad del laboratorio.');
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        if (labSeleccionado !== '') {
            cargarDisponibilidad(labSeleccionado, lunesActual);
        }
    }, [labSeleccionado, lunesActual, cargarDisponibilidad]);

    const laboratorioActual = useMemo(() => {
        return (
            laboratorios.find((lab) => Number(lab.lab_id) === Number(labSeleccionado)) || null
        );
    }, [laboratorios, labSeleccionado]);

    const diasConFecha = useMemo(() => {
        return DIAS_SEMANA.map((dia, indice) => {
            const fechaDia = new Date(lunesActual);
            fechaDia.setDate(lunesActual.getDate() + indice);
            return {
                ...dia,
                fechaISO: formatearFechaISO(fechaDia),
            };
        });
    }, [lunesActual]);

    function cambiarSemana(deltaSemanas) {
        setFranjaSenalada(null);
        setLunesActual((prev) => {
            const siguiente = new Date(prev);
            siguiente.setDate(prev.getDate() + deltaSemanas * 7);
            return siguiente;
        });
    }

    function irHoy() {
        setFranjaSenalada(null);
        setLunesActual(obtenerLunesDeSemana(new Date()));
    }

    function handleCambioLaboratorio(e) {
        const nuevoId = Number(e.target.value);
        setLabSeleccionado(nuevoId);
        setFranjaSenalada(null);
        if (onSeleccionarFranja) {
            onSeleccionarFranja(null);
        }
    }

    function handleToggleSenalarFranja(datosFranja) {
        const yaSenalada =
            franjaSenalada &&
            franjaSenalada.lab_id === Number(labSeleccionado) &&
            franjaSenalada.diaNumero === datosFranja.diaNumero &&
            franjaSenalada.etiqueta === datosFranja.etiqueta;

        const siguienteSeleccion = yaSenalada
            ? null
            : {
                  ...datosFranja,
                  lab_id: Number(labSeleccionado),
              };

        setFranjaSenalada(siguienteSeleccion);
        if (onSeleccionarFranja) {
            onSeleccionarFranja(siguienteSeleccion);
        }
    }

    const finSemanaISO = diasConFecha[diasConFecha.length - 1]?.fechaISO || '';

    useEffect(() => {
        if (labSeleccionado === '' || labSeleccionado === undefined) {
            setEquiposLab([]);
            return;
        }

        let activo = true;
        setCargandoEquipos(true);

        listarEquipos({ labId: Number(labSeleccionado) })
            .then((data) => {
                if (!activo) return;
                const lista = Array.isArray(data)
                    ? data.filter((eq) => Number(eq.lab_id) === Number(labSeleccionado))
                    : [];
                setEquiposLab(lista);
            })
            .catch(() => {
                if (!activo) return;
                setEquiposLab([]);
            })
            .finally(() => {
                if (activo) setCargandoEquipos(false);
            });

        return () => {
            activo = false;
        };
    }, [labSeleccionado]);

    const franjaActivaDelLab =
        franjaSenalada?.lab_id === Number(labSeleccionado) ? franjaSenalada : null;

    return (
        <>
            <section
                className={`calendario-lab-contenedor ${
                    panelAbierto ? 'con-panel-abierto' : 'con-panel-colapsado'
                }`}
                aria-label="Calendario de laboratorio"
            >
                <div className="calendario-lab-barra">
                    <div className="calendario-lab-selector">
                        <label htmlFor="selector-lab-calendario" className="calendario-lab-etiqueta">
                            Laboratorio
                        </label>
                        <select
                            id="selector-lab-calendario"
                            className="calendario-lab-select"
                            value={labSeleccionado}
                            onChange={handleCambioLaboratorio}
                        >
                            {laboratorios.map((lab) => (
                                <option key={lab.lab_id} value={lab.lab_id}>
                                    {lab.lab_nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="calendario-lab-navegacion">
                        <button
                            type="button"
                            className="calendario-btn-nav"
                            onClick={() => cambiarSemana(-1)}
                        >
                            Anterior
                        </button>
                        <button
                            type="button"
                            className="calendario-btn-nav calendario-btn-hoy"
                            onClick={irHoy}
                        >
                            Hoy
                        </button>
                        <button
                            type="button"
                            className="calendario-btn-nav"
                            onClick={() => cambiarSemana(1)}
                        >
                            Siguiente
                        </button>
                        <span className="calendario-rango-semana">
                            {formatearFechaISO(lunesActual)} — {finSemanaISO}
                        </span>
                    </div>

                    <div className="calendario-leyenda">
                        <span className="calendario-leyenda-item">
                            <span className="muestra-color muestra-libre" /> Libre
                        </span>
                        <span className="calendario-leyenda-item">
                            <span className="muestra-color muestra-senalada" /> Señalada
                        </span>
                        <span className="calendario-leyenda-item">
                            <span className="muestra-color muestra-reservada" /> Reservada
                        </span>
                        <span className="calendario-leyenda-item">
                            <span className="muestra-color muestra-bloqueada" /> Bloqueada
                        </span>
                    </div>
                </div>

                {error && (
                    <p className="calendario-mensaje-error" role="alert">
                        {error}
                    </p>
                )}

                {cargando ? (
                    <div className="calendario-estado-carga">Cargando franjas...</div>
                ) : (
                    <div className="calendario-cuadricula-dias">
                        {diasConFecha.map((dia) => (
                            <TarjetaDia
                                key={dia.numero}
                                dia={dia}
                                fechaISO={dia.fechaISO}
                                franjas={franjas}
                                agendaDia={agendaPorDia[dia.numero] || {}}
                                franjaSenalada={franjaActivaDelLab}
                                onSeleccionarFranja={handleToggleSenalarFranja}
                            />
                        ))}
                    </div>
                )}

                {/* <-- AQUÍ: Botón y pestaña flotante debajo del calendario --> */}
                <BarraAccionCalendario
                    rol={rol}
                    laboratorio={laboratorioActual}
                    franjaSenalada={franjaActivaDelLab}
                    onCompletarAccion={() => {
                        setFranjaSenalada(null);
                        if (labSeleccionado !== '') {
                            cargarDisponibilidad(labSeleccionado, lunesActual);
                        }
                    }}
                />
            </section>

            <PanelLateralLaboratorio
                laboratorio={laboratorioActual}
                equipos={equiposLab}
                cargandoEquipos={cargandoEquipos}
                franjaSenalada={franjaActivaDelLab}
                abierto={panelAbierto}
                onToggleAbrir={() => setPanelAbierto((prev) => !prev)}
            />
        </>
    );
}