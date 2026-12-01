import './RegistroIncidencias.css';
import { useEffect, useRef, useState } from 'react';
import { ESTADOS_INCIDENCIA } from './estadosIncidencia';

const API = 'http://localhost:3001/api';

const CLASES_ESTADO = {
    A: 'estado-pendiente-inc',
    P: 'estado-proceso-inc',
    R: 'estado-atendida',
};

const PRIORIDADES = { 1: 'Baja', 2: 'Media', 3: 'Alta' };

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
    const [exito, setExito] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [caracteres, setCaracteres] = useState(0);
    const campoEquipo = useRef(null);

    useEffect(() => {
        document.title = 'Reportar incidencia - Gestión de laboratorios';

        pedir('/equipos')
            .then(setEquipos)
            .catch((err) => setError(`No se cargaron los equipos: ${err.message}`));

        pedir('/incidencias/mias')
            .then(setIncidencias)
            .catch((err) => setError(`No se cargaron las incidencias: ${err.message}`));
    }, []);

    async function handleReportarIncidencia(e) {
        e.preventDefault();
        const formulario = e.target;
        const datos = new FormData(formulario);
        setExito('');
        setError('');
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
            setCaracteres(0);
            setExito('Incidencia registrada correctamente');
            campoEquipo.current?.focus();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    function renderizarPrioridad(nivel) {
        const clase = nivel === 3 ? 'prioridad-alta' : nivel === 2 ? 'prioridad-media' : 'prioridad-baja';
        return (
            <span className={`badge-incidencia ${clase}`}>
                {PRIORIDADES[nivel] ?? 'Baja'} ({nivel})
            </span>
        );
    }

    return (
        <div className="contenedor-incidencias">
            <form
                className="tarjeta-incidencia"
                onSubmit={handleReportarIncidencia}
                aria-labelledby="titulo-registro"
                aria-busy={enviando}
            >
                <h1 id="titulo-registro" className="titulo-incidencia">
                    Reportar incidencia de equipo
                </h1>
                <p>Los campos marcados con <span aria-hidden="true">*</span><span className="solo-lectores">asterisco</span> son obligatorios.</p>

                <div className="fila-doble-incidencia">
                    <div className="campo-incidencia">
                        <label className="etiqueta-incidencia" htmlFor="equipo-incidencia">
                            Equipo reportado <span aria-hidden="true">*</span>
                        </label>
                        <select
                            ref={campoEquipo}
                            id="equipo-incidencia"
                            name="idEquipo"
                            className="selector-incidencia"
                            required
                            aria-required="true"
                        >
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
                            Nivel de prioridad <span aria-hidden="true">*</span>
                        </label>
                        <select
                            id="prioridad-incidencia"
                            name="prioridad"
                            className="selector-incidencia"
                            defaultValue="2"
                            required
                            aria-required="true"
                        >
                            <option value="1">Baja (No impide el uso del equipo)</option>
                            <option value="2">Media (Falla parcial o accesorio)</option>
                            <option value="3">Alta (Equipo inoperativo / urgente)</option>
                        </select>
                    </div>
                </div>

                <div className="campo-incidencia">
                    <label className="etiqueta-incidencia" htmlFor="descripcion-incidencia">
                        Descripción del problema <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                        id="descripcion-incidencia"
                        name="descripcion"
                        className="area-descripcion"
                        minLength={3}
                        maxLength={500}
                        required
                        aria-required="true"
                        aria-describedby="ayuda-descripcion"
                        placeholder="Ej. El monitor parpadea"
                        onChange={(e) => setCaracteres(e.target.value.length)}
                    />
                    <small id="ayuda-descripcion">
                        Describe detalladamente la falla (mínimo 3 caracteres). {caracteres}/500
                    </small>
                </div>

                <button type="submit" className="boton-reportar" disabled={enviando}>
                    {enviando ? 'Registrando...' : 'Registrar incidencia'}
                </button>

                {/* Las regiones existen siempre, para que el lector anuncie su contenido al cambiar */}
                <div role="status">{exito && <p>{exito}</p>}</div>
                <div role="alert">{error && <p>{error}</p>}</div>
            </form>

            <section className="tarjeta-tabla-incidencias" aria-labelledby="titulo-mis-incidencias">
                <h2 id="titulo-mis-incidencias" className="titulo-incidencia">
                    Mis incidencias reportadas
                </h2>

                <table className="tabla-incidencias">
                    <caption className="solo-lectores">
                        Incidencias que has reportado, de la más reciente a la más antigua
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">Equipo</th>
                            <th scope="col">Descripción</th>
                            <th scope="col">Prioridad</th>
                            <th scope="col">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {incidencias.length === 0 && (
                            <tr>
                                <td colSpan={5}>Aún no has reportado incidencias.</td>
                            </tr>
                        )}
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