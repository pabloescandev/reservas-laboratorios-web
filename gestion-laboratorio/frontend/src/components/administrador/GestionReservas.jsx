import { useCallback, useEffect, useState } from 'react';
import { SolicitudReservaItem } from './SolicitudReservaItem';
import { ESTADOS_RESERVA, listarReservas, responderSolicitud } from '../../services/reservaService';
import './GestionReservas.css';
import { MiniHorarioDia } from './MiniHorarioDia';

const FILTROS = [
    { codigo: '', texto: 'Todas' },
    { codigo: 'P', texto: 'Pendiente' },
    { codigo: 'A', texto: 'Aprobada' },
    { codigo: 'R', texto: 'Rechazada' },
];

function aSolicitud(reserva) {
    return {
        id: reserva.res_id,
        solicitante: `${reserva.usu_nombres} ${reserva.usu_apellidos}`,
        laboratorio: reserva.lab_nombre,
        fecha: reserva.res_fecha,
        franja: `${reserva.hor_entrada} – ${reserva.hor_salida}`,
        asignatura: reserva.res_asignatura,
        motivo: reserva.res_motivo,
        codigoEstado: reserva.res_estado,
        estado: ESTADOS_RESERVA[reserva.res_estado],
        mensajeRespuesta: reserva.res_mensaje_respuesta || '',
        labId: reserva.lab_id,
        horId: reserva.hor_id,
    };
}

function normalizar(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function GestionReservas() {
    const [filtroEstado, setFiltroEstado] = useState('P');
    const [solicitudes, setSolicitudes] = useState([]);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [seleccionadaId, setSeleccionadaId] = useState(null);
    const [versionHorario, setVersionHorario] = useState(0);

    const cargarSolicitudes = useCallback(() => {
        setCargando(true);
        listarReservas({ estado: filtroEstado })
            .then((reservas) => setSolicitudes(reservas.filter((r) => r.res_tipo === 'L').map(aSolicitud)))
            .catch((err) => setError(err.message))
            .finally(() => setCargando(false));
    }, [filtroEstado]);

    useEffect(() => {
        document.title = 'Gestión de reservas - Gestión de laboratorios';
    }, []);

    useEffect(() => {
        cargarSolicitudes();
    }, [cargarSolicitudes]);

    async function handleResponderSolicitud(idReserva, decision, mensajeRespuesta) {
        setError('');
        setExito('');
        try {
            await responderSolicitud(idReserva, decision, mensajeRespuesta);
            setExito(`Solicitud #${idReserva} ${decision === 'A' ? 'aprobada' : 'rechazada'}.`);
            cargarSolicitudes();
        } catch (err) {
            setError(`Solicitud #${idReserva}: ${err.message}`);
        }
    }

    const solicitudesVisibles = solicitudes.filter((s) =>
        normalizar(s.laboratorio).includes(normalizar(busqueda))
    );

    const seleccionada = solicitudes.find((s) => s.id === seleccionadaId) ?? null;

    return (
        <div className="contenedor-gestion-reservas">
            <div className="tarjeta-encabezado-reservas">
                <h1 className="titulo-gestion-reservas">Solicitudes de reserva</h1>

                <div role="search">
                    <label htmlFor="buscar-laboratorio" className="solo-lectores">
                        Buscar por nombre de laboratorio
                    </label>
                    <input
                        id="buscar-laboratorio"
                        type="search"
                        className="buscador-reservas"
                        placeholder="Buscar laboratorio..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                <div className="filtros-reservas" role="group" aria-label="Filtrar por estado">
                    {FILTROS.map((filtro) => (
                        <button
                            key={filtro.texto}
                            type="button"
                            className={`boton-filtro ${filtroEstado === filtro.codigo ? 'activo' : ''}`}
                            aria-pressed={filtroEstado === filtro.codigo}
                            onClick={() => setFiltroEstado(filtro.codigo)}
                        >
                            {filtro.texto}
                        </button>
                    ))}
                </div>
            </div>

            {/* Regiones siempre presentes, para que el lector anuncie su contenido al cambiar */}
            <div role="alert">
                {error && <p className="mensaje-gestion mensaje-gestion-error">{error}</p>}
            </div>
            <div role="status">
                {exito && <p className="mensaje-gestion mensaje-gestion-exito">{exito}</p>}
            </div>

            <div className="reservas-dos-columnas">
                <MiniHorarioDia solicitud={seleccionada} version={versionHorario} />

                <section aria-labelledby="titulo-lista-solicitudes" aria-busy={cargando}>
                    <h2 id="titulo-lista-solicitudes" className="solo-lectores">
                        Lista de solicitudes ({solicitudesVisibles.length})
                    </h2>

                    <div className="lista-solicitudes">
                        {!cargando && solicitudesVisibles.length === 0 && (
                            <p className="respuesta-registrada">
                                {busqueda.trim()
                                    ? 'No hay solicitudes de ese laboratorio con este filtro.'
                                    : 'No hay solicitudes en este estado.'}
                            </p>
                        )}
                        {solicitudesVisibles.map((solicitud) => (
                            <SolicitudReservaItem
                                key={solicitud.id}
                                solicitud={solicitud}
                                seleccionada={solicitud.id === seleccionadaId}
                                onSeleccionar={() => setSeleccionadaId(solicitud.id)}
                                onResponder={handleResponderSolicitud}
                            />
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}