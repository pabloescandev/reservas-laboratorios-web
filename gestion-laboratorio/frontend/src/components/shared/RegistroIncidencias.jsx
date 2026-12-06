import './RegistroIncidencias.css';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ESTADOS_INCIDENCIA } from './estadosIncidencia';

const API = 'http://localhost:3001/api';

const CLASES_ESTADO = {
    A: 'estado-pendiente-inc',
    P: 'estado-proceso-inc',
    R: 'estado-atendida',
};

const PRIORIDADES = { 1: 'Baja', 2: 'Media', 3: 'Alta' };

function obtenerLabIdEquipo(equipo) {
    return (
        equipo?.lab_id ??
        equipo?.id_laboratorio ??
        equipo?.laboratorio_id ??
        equipo?.labId ??
        ''
    );
}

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
    const location = useLocation();
    const equipoInicialId = location.state?.equipoSeleccionado ?? '';

    const [equipos, setEquipos] = useState([]);
    const [laboratorios, setLaboratorios] = useState([]);
    const [incidencias, setIncidencias] = useState([]);
    const [exito, setExito] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [caracteres, setCaracteres] = useState(0);
    const [panelAbierto, setPanelAbierto] = useState(false);
    const [filtroLaboratorio, setFiltroLaboratorio] = useState('');
    const [filtroEquipo, setFiltroEquipo] = useState('');
    const [equipoIdForm, setEquipoIdForm] = useState(
        equipoInicialId ? String(equipoInicialId) : ''
    );
    const [aplicadoDesdeRuta, setAplicadoDesdeRuta] = useState(false);

    const campoEquipo = useRef(null);
    const botonAbrirPanel = useRef(null);

    useEffect(() => {
        document.title = 'Reportar incidencia - Gestión de laboratorios';

        pedir('/equipos')
            .then(setEquipos)
            .catch((err) => setError(`No se cargaron los equipos: ${err.message}`));

        pedir('/laboratorios')
            .then(setLaboratorios)
            .catch((err) => setError(`No se cargaron los laboratorios: ${err.message}`));

        pedir('/incidencias/mias')
            .then(setIncidencias)
            .catch((err) => setError(`No se cargaron las incidencias: ${err.message}`));
    }, []);

    // Cuando llegan los equipos y hay un ID enviado por navegación, selecciona el equipo y su laboratorio
    useEffect(() => {
        if (!equipoInicialId || aplicadoDesdeRuta || equipos.length === 0) return;

        const eqEncontrado = equipos.find(
            (eq) => String(eq.equ_id ?? eq.id) === String(equipoInicialId)
        );

        if (eqEncontrado) {
            const idReal = String(eqEncontrado.equ_id ?? eqEncontrado.id);
            const labId = obtenerLabIdEquipo(eqEncontrado);

            setEquipoIdForm(idReal);
            setFiltroEquipo(idReal);
            if (labId) {
                setFiltroLaboratorio(String(labId));
            }
            setPanelAbierto(true);
            setAplicadoDesdeRuta(true);
        }
    }, [equipoInicialId, aplicadoDesdeRuta, equipos]);

    // Al abrir el panel, el foco va al primer campo del formulario
    useEffect(() => {
        if (panelAbierto) campoEquipo.current?.focus();
    }, [panelAbierto]);

    function abrirPanel() {
        setExito('');
        setError('');
        setPanelAbierto(true);
    }

    function cerrarPanel() {
        setPanelAbierto(false);
        botonAbrirPanel.current?.focus();
    }

    function alternarPanel() {
        if (panelAbierto) cerrarPanel();
        else abrirPanel();
    }

    function handleTeclaPanel(e) {
        if (e.key === 'Escape') cerrarPanel();
    }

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
                    idEquipo: Number(equipoIdForm || datos.get('idEquipo')),
                    prioridad: Number(datos.get('prioridad')),
                    descripcion: datos.get('descripcion'),
                }),
            });
            setIncidencias((anteriores) => [creada, ...anteriores]);
            formulario.reset();
            setEquipoIdForm('');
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

    const laboratorioActual = laboratorios.find(
        (lab) => String(lab.lab_id ?? lab.id) === String(filtroLaboratorio)
    );

    return (
        <div className={`contenedor-incidencias ${panelAbierto ? 'con-panel-abierto' : ''}`}>
            <div role="alert" className="alerta-incidencias">{error && <p>{error}</p>}</div>

            <section className="tarjeta-tabla-incidencias" aria-labelledby="titulo-mis-incidencias">
                <div className="cabecera-incidencias">
                    <h1 id="titulo-mis-incidencias" className="titulo-cabecera-inc">
                        Mis incidencias reportadas
                    </h1>

                    <div className="filtros-cabecera-inc">
                        <label className="campo-filtro-cabecera">
                            <span>Laboratorio</span>
                            <select
                                className="selector-filtro-cabecera"
                                value={filtroLaboratorio}
                                onChange={(e) => setFiltroLaboratorio(e.target.value)}
                            >
                                <option value="">Todos</option>
                                {laboratorios.map((lab) => (
                                    <option key={lab.lab_id} value={lab.lab_id}>
                                        {lab.lab_nombre}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="campo-filtro-cabecera">
                            <span>Equipo</span>
                            <select
                                className="selector-filtro-cabecera"
                                value={filtroEquipo}
                                onChange={(e) => setFiltroEquipo(e.target.value)}
                            >
                                <option value="">Todos</option>
                                {equipos.map((eq) => (
                                    <option key={eq.equ_id} value={eq.equ_id}>
                                        {eq.equ_codigo}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <button
                        ref={botonAbrirPanel}
                        type="button"
                        className="boton-abrir-panel-inc"
                        onClick={alternarPanel}
                        aria-expanded={panelAbierto}
                        aria-controls="panel-reporte-incidencia"
                    >
                        {panelAbierto ? 'Ocultar formulario' : '+ Reportar incidencia'}
                    </button>
                </div>

                <div className="envoltura-tabla-inc">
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
                </div>
            </section>

            <aside
                id="panel-reporte-incidencia"
                className="panel-lateral-inc"
                aria-labelledby="titulo-registro"
                hidden={!panelAbierto}
                onKeyDown={handleTeclaPanel}
            >
                <form
                    className="tarjeta-incidencia"
                    onSubmit={handleReportarIncidencia}
                    aria-labelledby="titulo-registro"
                    aria-busy={enviando}
                >
                    <div className="encabezado-panel-inc">
                        <h2 id="titulo-registro" className="titulo-incidencia">
                            Reportar incidencia de equipo
                        </h2>
                        <button
                            type="button"
                            className="boton-cerrar-panel-inc"
                            onClick={cerrarPanel}
                            aria-label="Cerrar formulario de incidencia"
                        >
                            ✕
                        </button>
                    </div>
                    <p>Los campos marcados con <span aria-hidden="true">*</span><span className="solo-lectores">asterisco</span> son obligatorios.</p>

                    {laboratorioActual && (
                        <div className="campo-incidencia">
                            <span className="etiqueta-incidencia">Laboratorio del equipo</span>
                            <p>{laboratorioActual.lab_nombre}</p>
                        </div>
                    )}

                    <div className="campo-incidencia">
                        <label className="etiqueta-incidencia" htmlFor="equipo-incidencia">
                            Equipo reportado <span aria-hidden="true">*</span>
                        </label>
                        <select
                            ref={campoEquipo}
                            id="equipo-incidencia"
                            name="idEquipo"
                            className="selector-incidencia"
                            value={equipoIdForm}
                            onChange={(e) => setEquipoIdForm(e.target.value)}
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

                    <div role="status">{exito && <p>{exito}</p>}</div>
                </form>
            </aside>
        </div>
    );
}