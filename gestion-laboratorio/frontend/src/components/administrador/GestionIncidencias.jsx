import { useEffect, useState } from 'react';
import { IncidenciaItem } from './IncidenciaItem';
import { ESTADOS_INCIDENCIA } from '../shared/estadosIncidencia';

import './GestionIncidencias.css';

const API = 'http://localhost:3001/api';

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

    // Filtra por estado y ordena de mayor a menor prioridad (sin modificar el estado original)
    const incidenciasVisibles = incidencias
        .filter((inc) => filtroEstado === 'Todas' || inc.inc_estado === filtroEstado)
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