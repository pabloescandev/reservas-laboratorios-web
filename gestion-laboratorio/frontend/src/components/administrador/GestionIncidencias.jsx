import { useEffect, useState } from 'react';
import { IncidenciaItem } from './IncidenciaItem';
import { ESTADOS_INCIDENCIA } from '../shared/EstadosIncidencia'; 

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

    useEffect(() => {
        pedir('/incidencias')
            .then(setIncidencias)
            .catch((err) => setError(`No se cargaron las incidencias: ${err.message}`));
    }, []);

    async function handleCambiarEstado(id, estado) {
        setError('');
        try {
            const actualizada = await pedir(`/incidencias/${id}/estado`, {
                method: 'PATCH',
                body: JSON.stringify({ estado }),
            });
            setIncidencias((prev) => prev.map((inc) => (inc.inc_id === id ? actualizada : inc)));
        } catch (err) {
            setError(`No se pudo actualizar: ${err.message}`);
        }
    }

    // Filtra por estado y ordena de mayor a menor prioridad
    const incidenciasVisibles = incidencias
        .filter((inc) => filtroEstado === 'Todas' || inc.inc_estado === filtroEstado)
        .sort((a, b) => b.inc_prioridad - a.inc_prioridad);

    return (
        <div className="contenedor-gestion-incidencias">
            <div className="tarjeta-cabecera-incidencias">
                <h2 className="titulo-gestion-incidencias">Incidencias reportadas en laboratorios</h2>

                <div className="filtros-incidencias">
                    {['Todas', 'A', 'P', 'R'].map((estado) => (
                        <button
                            key={estado}
                            type="button"
                            className={`boton-filtro-inc ${filtroEstado === estado ? 'activo' : ''}`}
                            onClick={() => setFiltroEstado(estado)}
                        >
                            {ESTADOS_INCIDENCIA[estado] ?? estado}
                        </button>
                    ))}
                </div>
            </div>

            {error && <p role="alert">{error}</p>}

            <div className="lista-incidencias-admin">
                {incidenciasVisibles.map((incidencia) => (
                    <IncidenciaItem
                        key={incidencia.inc_id}
                        incidencia={incidencia}
                        onCambiarEstado={handleCambiarEstado}
                    />
                ))}
            </div>
        </div>
    );
}