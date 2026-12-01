import './RegistroIncidencias.css';
import { useEffect, useState } from 'react';
import { ESTADOS_INCIDENCIA } from './EstadosIncidencia';

const API = 'http://localhost:3001/api';

const CLASES_ESTADO = {
    A: 'estado-pendiente-inc',
    P: 'estado-proceso-inc',
    R: 'estado-atendida',
};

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

export function RegistroIncidencias() {
    const [equipos, setEquipos] = useState([]);
    const [incidencias, setIncidencias] = useState([]);
    const [mensaje, setMensaje] = useState('');
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        pedir('/equipos')
            .then(setEquipos)
            .catch((err) => setMensaje(`No se cargaron los equipos: ${err.message}`));

        pedir('/incidencias/mias')
            .then(setIncidencias)
            .catch((err) => setMensaje(`No se cargaron las incidencias: ${err.message}`));
    }, []);

    async function handleReportarIncidencia(e) {
        e.preventDefault();
        const formulario = e.target;
        const datos = new FormData(formulario);
        setMensaje('');
        setEnviando(true);

        try {
            const creada = await pedir('/incidencias', {
                method: 'POST',
                body: JSON.stringify({
                    idEquipo: Number(datos.get('idEquipo')),
                    prioridad: Number(datos.get('prioridad')),
                    descripcion: datos.get('descripcion'),
                }),
            });
            setIncidencias((anteriores) => [creada, ...anteriores]);
            formulario.reset();
            setMensaje('Incidencia registrada correctamente');
        } catch (err) {
            setMensaje(err.message);
        } finally {
            setEnviando(false);
        }
    }

    function renderizarPrioridad(nivel) {
        if (nivel === 3) return <span className="badge-incidencia prioridad-alta">Alta (3)</span>;
        if (nivel === 2) return <span className="badge-incidencia prioridad-media">Media (2)</span>;
        return <span className="badge-incidencia prioridad-baja">Baja (1)</span>;
    }

    return (
        <div className="contenedor-incidencias">
            <form className="tarjeta-incidencia" onSubmit={handleReportarIncidencia}>
                <h2 className="titulo-incidencia">Reportar incidencia de equipo</h2>

                <div className="fila-doble-incidencia">
                    <div className="campo-incidencia">
                        <label className="etiqueta-incidencia" htmlFor="equipo-incidencia">
                            Equipo reportado:
                        </label>
                        <select id="equipo-incidencia" name="idEquipo" className="selector-incidencia" required>
                            <option value="">Selecciona el código del equipo...</option>
                            {equipos.map((eq) => (
                                <option key={eq.equ_id} value={eq.equ_id}>
                                    {eq.equ_codigo} — {eq.equ_tipo}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="campo-incidencia">
                        <label className="etiqueta-incidencia" htmlFor="prioridad-incidencia">
                            Nivel de prioridad:
                        </label>
                        <select id="prioridad-incidencia" name="prioridad" className="selector-incidencia" defaultValue="2" required>
                            <option value="1">Baja (No impide el uso del equipo)</option>
                            <option value="2">Media (Falla parcial o accesorio)</option>
                            <option value="3">Alta (Equipo inoperativo / urgente)</option>
                        </select>
                    </div>
                </div>

                <div className="campo-incidencia">
                    <label className="etiqueta-incidencia" htmlFor="descripcion-incidencia">
                        Descripción del problema:
                    </label>
                    <textarea
                        id="descripcion-incidencia"
                        name="descripcion"
                        className="area-descripcion"
                        minLength={3}
                        maxLength={500}
                        required
                        placeholder="Describe detalladamente la falla presentada (mínimo 3 caracteres)"
                    />
                </div>

                <button type="submit" className="boton-reportar" disabled={enviando}>
                    {enviando ? 'Registrando...' : 'Registrar incidencia'}
                </button>

                {mensaje && <p role="status">{mensaje}</p>}
            </form>

            <section className="tarjeta-tabla-incidencias">
                <h2 className="titulo-incidencia">Mis incidencias reportadas</h2>

                <table className="tabla-incidencias">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Equipo</th>
                            <th>Descripción</th>
                            <th>Prioridad</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {incidencias.map((inc) => (
                            <tr key={inc.inc_id}>
                                <td>{inc.inc_id}</td>
                                <td>
                                    <span className="codigo-equipo-tag">{inc.equ_codigo}</span>
                                </td>
                                <td>{inc.inc_descripcion}</td>
                                <td>{renderizarPrioridad(inc.inc_prioridad)}</td>
                                <td>
                                    <span className={`badge-incidencia ${CLASES_ESTADO[inc.inc_estado]}`}>
                                        {ESTADOS_INCIDENCIA[inc.inc_estado]}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}