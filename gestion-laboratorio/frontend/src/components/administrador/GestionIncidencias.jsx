import { useEffect, useMemo, useState } from 'react';
import { IncidenciaItem } from './IncidenciaItem';
import { ESTADOS_INCIDENCIA } from '../shared/estadosIncidencia';

import './GestionIncidencias.css';

const API = 'http://localhost:3001/api';

const PRIORIDADES = { 3: 'Alta', 2: 'Media', 1: 'Baja' };

async function pedir(ruta, opciones = {}) {
    const res = await fetch(`${API}${ruta}`, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
    });
    const datos = await res.json().catch(() => null);
    if (!res.ok) throw new Error(datos?.error ?? `Error ${res.status}`);
    return datos;
}

export function GestionIncidencias() {
    const [filtroEstado, setFiltroEstado] = useState('Todas');
    const [filtroEquipo, setFiltroEquipo] = useState('');
    const [filtroPrioridad, setFiltroPrioridad] = useState('');
    const [incidencias, setIncidencias] = useState([]);
    const [error, setError] = useState('');
    const [aviso, setAviso] = useState('');
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        document.title = 'Gestión de incidencias - Gestión de laboratorios';

        pedir('/incidencias')
            .then(setIncidencias)
            .catch((err) => setError(`No se cargaron las incidencias: ${err.message}`))
            .finally(() => setCargando(false));
    }, []);

    async function handleCambiarEstado(id, estado) {
        setError('');
        setAviso('');
        try {
            const actualizada = await pedir(`/incidencias/${id}/estado`, {
                method: 'PATCH',
                body: JSON.stringify({ estado }),
            });
            setIncidencias((prev) => prev.map((inc) => (inc.inc_id === id ? actualizada : inc)));
            setAviso(`Incidencia ${id} cambiada a: ${ESTADOS_INCIDENCIA[estado]}`);
        } catch (err) {
            setError(`No se pudo actualizar: ${err.message}`);
        }
    }

    // Códigos de equipo que aparecen en las incidencias, sin repetir y en orden alfabético
    const codigosEquipo = useMemo(
        () => [...new Set(incidencias.map((inc) => inc.equ_codigo))].sort(),
        [incidencias]
    );

    // Cuántos filtros de la caja de opciones están en uso (para mostrarlo en el botón)
    const filtrosActivos = (filtroEquipo ? 1 : 0) + (filtroPrioridad ? 1 : 0);

    function limpiarFiltros() {
        setFiltroEquipo('');
        setFiltroPrioridad('');
    }

    // Filtra por estado, código de equipo y prioridad, y ordena de mayor a menor prioridad
    const incidenciasVisibles = incidencias
        .filter((inc) => filtroEstado === 'Todas' || inc.inc_estado === filtroEstado)
        .filter((inc) => !filtroEquipo || inc.equ_codigo === filtroEquipo)
        .filter((inc) => !filtroPrioridad || inc.inc_prioridad === Number(filtroPrioridad))
        .sort((a, b) => b.inc_prioridad - a.inc_prioridad);

    return (
        <div className="contenedor-gestion-incidencias">
            <div className="tarjeta-cabecera-incidencias">
                <h1 className="titulo-gestion-incidencias">Incidencias reportadas en laboratorios</h1>

                <div className="filtros-incidencias" role="group" aria-label="Filtrar por estado">
                    {['Todas', 'A', 'P', 'R'].map((estado) => (
                        <button
                            key={estado}
                            type="button"
                            className={`boton-filtro-inc ${filtroEstado === estado ? 'activo' : ''}`}
                            aria-pressed={filtroEstado === estado}
                            onClick={() => setFiltroEstado(estado)}
                        >
                            {ESTADOS_INCIDENCIA[estado] ?? estado}
                        </button>
                    ))}
                </div>

                {/* Caja desplegable con los filtros por código de equipo y prioridad (#42) */}
                <details className="caja-filtros-inc">
                    <summary className="boton-filtro-inc">
                        Más filtros{filtrosActivos > 0 && ` (${filtrosActivos})`}
                    </summary>

                    <div className="panel-filtros-inc">
                        <label className="campo-filtro-inc">
                            Código de equipo
                            <select value={filtroEquipo} onChange={(e) => setFiltroEquipo(e.target.value)}>
                                <option value="">Todos</option>
                                {codigosEquipo.map((codigo) => (
                                    <option key={codigo} value={codigo}>{codigo}</option>
                                ))}
                            </select>
                        </label>

                        <label className="campo-filtro-inc">
                            Prioridad
                            <select value={filtroPrioridad} onChange={(e) => setFiltroPrioridad(e.target.value)}>
                                <option value="">Todas</option>
                                {Object.entries(PRIORIDADES)
                                    .sort(([a], [b]) => b - a)
                                    .map(([nivel, texto]) => (
                                        <option key={nivel} value={nivel}>{texto} ({nivel})</option>
                                    ))}
                            </select>
                        </label>

                        <button
                            type="button"
                            className="boton-limpiar-filtros-inc"
                            onClick={limpiarFiltros}
                            disabled={filtrosActivos === 0}
                        >
                            Limpiar filtros
                        </button>
                    </div>
                </details>
            </div>

            {/* Regiones siempre presentes, para que el lector anuncie su contenido al cambiar */}
            <div role="alert">{error && <p>{error}</p>}</div>
            <div role="status">{aviso && <p>{aviso}</p>}</div>

            <section aria-labelledby="titulo-lista-inc" aria-busy={cargando}>
                <h2 id="titulo-lista-inc" className="solo-lectores">
                    Lista de incidencias ({incidenciasVisibles.length})
                </h2>

                <div className="lista-incidencias-admin">
                    {!cargando && incidenciasVisibles.length === 0 && (
                        <p>No hay incidencias con este filtro.</p>
                    )}
                    {incidenciasVisibles.map((incidencia) => (
                        <IncidenciaItem
                            key={incidencia.inc_id}
                            incidencia={incidencia}
                            onCambiarEstado={handleCambiarEstado}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
}