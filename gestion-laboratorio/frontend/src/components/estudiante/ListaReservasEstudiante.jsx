import { useCallback, useEffect, useState } from 'react';
import {
    ESTADOS_RESERVA,
    cancelarReserva,
    listarReservas,
} from '../../services/reservaService';
import './ListaReservasEstudiante.css';

const CLASES_ESTADO = {
    A: 'badge-estado estado-aprobada',
    R: 'badge-estado estado-rechazada',
    C: 'badge-estado estado-cancelada',
    F: 'badge-estado estado-finalizada',
    P: 'badge-estado estado-pendiente',
};

const FILTROS_ESTADO = [
    { codigo: '', texto: 'Todas' },
    { codigo: 'A', texto: 'Aprobada' },
    { codigo: 'P', texto: 'Pendiente' },
    { codigo: 'F', texto: 'Finalizada' },
    { codigo: 'C', texto: 'Cancelada' },
    { codigo: 'R', texto: 'Rechazada' },
];

const TIPOS = { P: 'Puesto', E: 'Equipo' };

export function ListaReservasEstudiante({ version = 0 }) {
    const [reservas, setReservas] = useState([]);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');
    const [filtroLab, setFiltroLab] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('');
    const [fechaDesde, setFechaDesde] = useState('');
    const [fechaHasta, setFechaHasta] = useState('');

    const cargarReservas = useCallback(() => {
        listarReservas()
            .then(setReservas)
            .catch((err) => setError(err.message));
    }, []);

    // "version" permite recargar la lista desde fuera tras una nueva reserva
    useEffect(() => {
        cargarReservas();
    }, [cargarReservas, version]);

    async function handleCancelar(resId) {
        setError('');
        setExito('');
        try {
            await cancelarReserva(resId);
            setExito(`Reserva ${resId} cancelada.`);
            cargarReservas();
        } catch (err) {
            setError(err.message);
        }
    }

    const laboratorios = [...new Set(reservas.map((r) => r.lab_nombre))].sort();

    const filtrosActivos = [filtroLab, filtroTipo, fechaDesde, fechaHasta].filter(Boolean).length;

    const reservasVisibles = reservas.filter((r) =>
        (!filtroEstado || r.res_estado === filtroEstado) &&
        (!filtroLab || r.lab_nombre === filtroLab) &&
        (!filtroTipo || r.res_tipo === filtroTipo) &&
        (!fechaDesde || r.res_fecha >= fechaDesde) &&
        (!fechaHasta || r.res_fecha <= fechaHasta)
    );

    function limpiarFiltros() {
        setFiltroLab('');
        setFiltroTipo('');
        setFechaDesde('');
        setFechaHasta('');
    }

    return (
        <section className="tarjeta-historial lista-estudiante" aria-labelledby="titulo-mis-reservas">
            <div className="encabezado-historial">
                <h2 id="titulo-mis-reservas" className="titulo-tarjeta">Mis reservas</h2>
            </div>

            <div role="alert">
                {error && <p className="mensaje-reserva mensaje-reserva-error">{error}</p>}
            </div>
            <div role="status">
                {exito && <p className="mensaje-reserva mensaje-reserva-exito">{exito}</p>}
            </div>

            <div className="barra-filtros-res">
                <div className="filtros-estado-res" role="group" aria-label="Filtrar por estado">
                    {FILTROS_ESTADO.map((f) => (
                        <button
                            key={f.texto}
                            type="button"
                            className={`boton-filtro-res ${filtroEstado === f.codigo ? 'activo' : ''}`}
                            aria-pressed={filtroEstado === f.codigo}
                            onClick={() => setFiltroEstado(f.codigo)}
                        >
                            {f.texto}
                        </button>
                    ))}
                </div>

                <details className="caja-filtros-res">
                    <summary className="boton-filtro-res">
                        Más filtros{filtrosActivos > 0 && ` (${filtrosActivos})`}
                    </summary>

                    <div className="panel-filtros-res">
                        <label className="campo-filtro-res">
                            Laboratorio
                            <select value={filtroLab} onChange={(e) => setFiltroLab(e.target.value)}>
                                <option value="">Todos</option>
                                {laboratorios.map((lab) => (
                                    <option key={lab} value={lab}>{lab}</option>
                                ))}
                            </select>
                        </label>

                        <label className="campo-filtro-res">
                            Tipo
                            <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
                                <option value="">Todos</option>
                                <option value="P">Puesto</option>
                                <option value="E">Equipo</option>
                            </select>
                        </label>

                        <label className="campo-filtro-res">
                            Desde
                            <input type="date" value={fechaDesde} max={fechaHasta || undefined}
                                onChange={(e) => setFechaDesde(e.target.value)} />
                        </label>

                        <label className="campo-filtro-res">
                            Hasta
                            <input type="date" value={fechaHasta} min={fechaDesde || undefined}
                                onChange={(e) => setFechaHasta(e.target.value)} />
                        </label>

                        <button type="button" className="boton-limpiar-filtros-res"
                            onClick={limpiarFiltros} disabled={filtrosActivos === 0}>
                            Limpiar filtros
                        </button>
                    </div>
                </details>
            </div>

            <p className="solo-lectores" role="status">
                {reservasVisibles.length} reservas encontradas
            </p>

            {reservas.length === 0 ? (
                <p className="ayuda-reserva">Todavía no tienes reservas.</p>
            ) : reservasVisibles.length === 0 ? (
                <p className="ayuda-reserva">No hay reservas con estos filtros.</p>
            ) : (
                <table className="tabla-solicitudes">
                    <caption className="solo-lectores">
                        Reservas de puesto o equipo que has realizado, con su estado
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">Laboratorio</th>
                            <th scope="col">Fecha</th>
                            <th scope="col">Franja</th>
                            <th scope="col">Tipo</th>
                            <th scope="col">Equipo</th>
                            <th scope="col">Motivo</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reservasVisibles.map((reserva) => (
                            <tr key={reserva.res_id}>
                                <td>{reserva.res_id}</td>
                                <td>{reserva.lab_nombre}</td>
                                <td>{reserva.res_fecha}</td>
                                <td>
                                    {reserva.hor_entrada} – {reserva.hor_salida}
                                </td>
                                <td>{TIPOS[reserva.res_tipo] || '—'}</td>
                                <td>{reserva.equ_codigo || '—'}</td>
                                <td>{reserva.res_motivo || '—'}</td>
                                <td>
                                    <span className={CLASES_ESTADO[reserva.res_estado]}>
                                        {ESTADOS_RESERVA[reserva.res_estado]}
                                    </span>
                                </td>
                                <td>
                                    {['P', 'A'].includes(reserva.res_estado) && (
                                        <button
                                            type="button"
                                            className="boton-cancelar-solicitud"
                                            onClick={() => handleCancelar(reserva.res_id)}
                                        >
                                            Cancelar
                                            <span className="solo-lectores"> la reserva {reserva.res_id}</span>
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