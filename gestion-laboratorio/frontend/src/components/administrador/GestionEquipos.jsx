import { useCallback, useEffect, useRef, useState } from 'react';
import { listarEquipos, obtenerEquipo, editarEquipo, crearEquipo } from '../../services/equipoService';
import { listarLaboratorios } from '../../services/laboratorioService';
import './GestionEquipos.css';

const ETIQUETAS_ESTADO = {
    O: 'Operativo',
    D: 'Dañado',
    R: 'En reparación',
};

const EQUIPO_VACIO = {
    equ_codigo: '',
    equ_tipo: '',
    equ_estado: 'O',
    lab_id: '',
};

function normalizarLaboratorio(lab) {
    return {
        id: lab.lab_id ?? lab.id,
        nombre: lab.lab_nombre ?? lab.nombre ?? `Laboratorio #${lab.lab_id ?? lab.id}`,
    };
}

function Campo({ id, etiqueta, ayuda, ...props }) {
    return (
        <div className="campo-equipo">
            <label className="etiqueta-equipo" htmlFor={id}>
                {etiqueta}
                {props.required && <span aria-hidden="true"> *</span>}
            </label>
            <input
                id={id}
                className="caja-equipo"
                aria-describedby={ayuda ? `${id}-ayuda` : undefined}
                {...props}
            />
            {ayuda && (
                <small id={`${id}-ayuda`} className="ayuda-equipo">
                    {ayuda}
                </small>
            )}
        </div>
    );
}

export function GestionEquipos() {
    const [laboratoriosDisponibles, setLaboratoriosDisponibles] = useState([]);
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [errorTabla, setErrorTabla] = useState('');

    const [filtroCodigo, setFiltroCodigo] = useState('');

    // 'crear' = equipo nuevo, 'editar' = equipo seleccionado desde la tabla, null = cerrado
    const [modo, setModo] = useState(null);
    // En modo 'editar' es null mientras se consulta el equipo por ID
    const [formulario, setFormulario] = useState(null);
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');
    const [enviando, setEnviando] = useState(false);

    const botonQueAbrio = useRef(null);

    const panelAbierto = modo !== null;
    const esCrear = modo === 'crear';
    const idSeleccionado = modo === 'editar' ? formulario?.id : null;
    const cargadoEnPanel = formulario ? (formulario.id ?? 'nuevo') : null;

    async function cargarEquipos() {
        setCargando(true);
        setErrorTabla('');
        try {
            const data = await listarEquipos();
            setEquipos(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorTabla(err.message || 'No se pudieron cargar los equipos');
        } finally {
            setCargando(false);
        }
    }

    async function cargarLaboratorios() {
        try {
            const data = await listarLaboratorios();
            const lista = Array.isArray(data) ? data.map(normalizarLaboratorio) : [];
            setLaboratoriosDisponibles(lista);
        } catch (err) {
            setErrorTabla((prev) => prev || err.message || 'No se pudieron cargar los laboratorios');
        }
    }

    useEffect(() => {
        document.title = 'Gestión de equipos - Gestión de laboratorios';
        cargarLaboratorios();
        cargarEquipos();
    }, []);

    // Al abrir el panel o cambiar de equipo, enfoca el primer campo sin interrumpir al escribir
    useEffect(() => {
        if (panelAbierto && cargadoEnPanel !== null) {
            document.getElementById('panel-codigo-equipo')?.focus();
        }
    }, [panelAbierto, cargadoEnPanel]);

    const cerrarPanel = useCallback(() => {
        setModo(null);
        setFormulario(null);
        setMensajeError('');
        setMensajeExito('');
        botonQueAbrio.current?.focus();
    }, []);

    useEffect(() => {
        if (!panelAbierto) return;
        function alPresionarTecla(e) {
            if (e.key === 'Escape') cerrarPanel();
        }
        document.addEventListener('keydown', alPresionarTecla);
        return () => document.removeEventListener('keydown', alPresionarTecla);
    }, [panelAbierto, cerrarPanel]);

    const equiposFiltrados = equipos.filter((equipo) =>
        (equipo.equ_codigo ?? '')
            .toLowerCase()
            .includes(filtroCodigo.trim().toLowerCase())
    );

    function obtenerNombreLaboratorio(labId) {
        const lab = laboratoriosDisponibles.find((item) => Number(item.id) === Number(labId));
        return lab ? lab.nombre : `Lab #${labId}`;
    }

    function obtenerClaseEstado(estado) {
        if (estado === 'O') return 'estado-equipo equipo-operativo';
        if (estado === 'D') return 'estado-equipo equipo-danado';
        if (estado === 'R') return 'estado-equipo equipo-mantenimiento';
        return 'estado-equipo';
    }

    function limpiarMensajes() {
        setMensajeError('');
        setMensajeExito('');
    }

    function abrirCrear(e) {
        botonQueAbrio.current = e.currentTarget;
        limpiarMensajes();
        setModo('crear');
        setFormulario({ ...EQUIPO_VACIO });
    }

    async function seleccionarEquipo(e, id) {
        botonQueAbrio.current = e.currentTarget;
        limpiarMensajes();
        setModo('editar');
        setFormulario(null);

        try {
            const equipo = await obtenerEquipo(id);
            setFormulario({
                id: equipo.equ_id ?? id,
                equ_codigo: equipo.equ_codigo ?? '',
                equ_tipo: equipo.equ_tipo ?? '',
                equ_estado: equipo.equ_estado ?? 'O',
                lab_id: equipo.lab_id ?? '',
            });
        } catch (err) {
            setMensajeError(err.message || 'No se pudo cargar el equipo seleccionado');
        }
    }

    function enlazar(campo) {
        return {
            value: formulario?.[campo] ?? '',
            disabled: !formulario || enviando,
            onChange: (e) => setFormulario({ ...formulario, [campo]: e.target.value }),
        };
    }

    async function handleGuardar(e) {
        e.preventDefault();
        if (!formulario) return;
        limpiarMensajes();
        setEnviando(true);

        const payload = {
            equ_codigo: String(formulario.equ_codigo ?? '').trim(),
            equ_tipo: String(formulario.equ_tipo ?? '').trim(),
            equ_estado: String(formulario.equ_estado ?? 'O').trim().toUpperCase(),
            lab_id: Number(formulario.lab_id),
        };

        try {
            if (esCrear) {
                await crearEquipo(payload);
                setFormulario({ ...EQUIPO_VACIO });
                setMensajeExito('Equipo registrado correctamente');
            } else {
                await editarEquipo(formulario.id, payload);
                setMensajeExito('Equipo actualizado correctamente');
            }
            await cargarEquipos();
        } catch (err) {
            setMensajeError(
                err.message ||
                    (esCrear ? 'No se pudo registrar el equipo' : 'No se pudo actualizar el equipo')
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className={`contenedor-equipos ${panelAbierto ? 'con-panel-abierto' : ''}`}>
            <h1 className="solo-lectores">Gestión de equipos</h1>

            {/* Vista principal: tabla de equipos */}
            <section className="tarjeta-tabla-equipos" aria-labelledby="titulo-tabla-equipos" aria-busy={cargando}>
                <div className="encabezado-tabla-equipos">
                    <div className="titulo-y-buscador-equipos">
                        <h2 id="titulo-tabla-equipos" className="titulo-equipo">
                            Equipos registrados
                        </h2>

                        <div role="search">
                            <label htmlFor="filtro-codigo" className="solo-lectores">
                                Buscar equipo por código
                            </label>
                            <input
                                id="filtro-codigo"
                                type="search"
                                className="caja-equipo filtro-codigo-equipo"
                                placeholder="Buscar por código..."
                                value={filtroCodigo}
                                onChange={(e) => setFiltroCodigo(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="controles-filtro-equipos">
                        <button
                            type="button"
                            className="boton-guardar-equipo"
                            onClick={abrirCrear}
                        >
                            Nuevo equipo
                        </button>
                    </div>
                </div>

                <div role="alert">
                    {errorTabla && <p className="mensaje-error">{errorTabla}</p>}
                </div>

                <p className="solo-lectores" role="status">
                    {!cargando && `${equiposFiltrados.length} equipos encontrados`}
                </p>

                {cargando ? (
                    <p>Cargando equipos...</p>
                ) : equiposFiltrados.length === 0 ? (
                    <p>No se encontraron equipos con los filtros seleccionados.</p>
                ) : (
                    <table className="tabla-equipos">
                        <caption className="solo-lectores">
                            Equipos registrados con su código, tipo, laboratorio, estado y acción de edición
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Código</th>
                                <th scope="col">Tipo</th>
                                <th scope="col">Laboratorio</th>
                                <th scope="col">Estado</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {equiposFiltrados.map((equipo) => {
                                const estaSeleccionado = Number(idSeleccionado) === Number(equipo.equ_id);
                                return (
                                    <tr
                                        key={equipo.equ_id}
                                        className={estaSeleccionado ? 'fila-seleccionada' : undefined}
                                    >
                                        <td>{equipo.equ_id}</td>
                                        <td>
                                            <span className="codigo-badge">{equipo.equ_codigo}</span>
                                        </td>
                                        <td>{equipo.equ_tipo}</td>
                                        <td>{obtenerNombreLaboratorio(equipo.lab_id)}</td>
                                        <td>
                                            <span className={obtenerClaseEstado(equipo.equ_estado)}>
                                                {ETIQUETAS_ESTADO[equipo.equ_estado] || equipo.equ_estado}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="boton-secundario-equipo"
                                                onClick={(e) => seleccionarEquipo(e, equipo.equ_id)}
                                            >
                                                Editar
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </section>

            {/* Panel lateral unificado para crear o editar equipo */}
            {panelAbierto && (
                <aside
                    className="panel-lateral-equipo"
                    aria-labelledby="titulo-panel-equipo"
                >
                    <div className="encabezado-panel-equipo">
                        <h2 id="titulo-panel-equipo" className="titulo-equipo">
                            {esCrear ? 'Registrar nuevo equipo' : `Editar equipo #${formulario?.id ?? idSeleccionado ?? ''}`}
                        </h2>
                        <button
                            type="button"
                            className="boton-cerrar-panel"
                            onClick={cerrarPanel}
                            aria-label="Cerrar panel"
                        >
                            ×
                        </button>
                    </div>

                    <div role="alert">
                        {mensajeError && <p className="mensaje-error">{mensajeError}</p>}
                    </div>
                    <div role="status">
                        {mensajeExito && <p className="mensaje-exito">{mensajeExito}</p>}
                    </div>

                    {!esCrear && !formulario && !mensajeError ? (
                        <p className="ayuda-equipo">Cargando datos del equipo...</p>
                    ) : (
                        <form className="formulario-panel-equipo" onSubmit={handleGuardar}>
                            <div className="fila-doble-equipo">
                                <Campo
                                    id="panel-codigo-equipo"
                                    name="equ_codigo"
                                    etiqueta="Código del equipo"
                                    ayuda="Mínimo 3 caracteres. Ej. EQ-PC01"
                                    type="text"
                                    minLength={3}
                                    required
                                    autoComplete="off"
                                    {...enlazar('equ_codigo')}
                                />

                                <div className="campo-equipo campo-estado-equipo">
                                    <label className="etiqueta-equipo" htmlFor="panel-estado-equipo">
                                        {esCrear ? 'Estado inicial' : 'Estado'}
                                        <span aria-hidden="true"> *</span>
                                    </label>
                                    <select
                                        id="panel-estado-equipo"
                                        name="equ_estado"
                                        className="selector-equipo"
                                        required
                                        {...enlazar('equ_estado')}
                                    >
                                        <option value="O">Operativo</option>
                                        <option value="D">Dañado</option>
                                        <option value="R">En reparación</option>
                                    </select>
                                </div>
                            </div>

                            <Campo
                                id="panel-tipo-equipo"
                                name="equ_tipo"
                                etiqueta="Tipo de equipo"
                                ayuda="Mínimo 3 caracteres. Ej. Computadora, Osciloscopio, Switch"
                                type="text"
                                minLength={3}
                                required
                                autoComplete="off"
                                {...enlazar('equ_tipo')}
                            />

                            <div className="campo-equipo">
                                <label className="etiqueta-equipo" htmlFor="panel-lab-equipo">
                                    Laboratorio asignado
                                    <span aria-hidden="true"> *</span>
                                </label>
                                <select
                                    id="panel-lab-equipo"
                                    name="lab_id"
                                    className="selector-equipo"
                                    required
                                    {...enlazar('lab_id')}
                                >
                                    <option value="">Selecciona un laboratorio...</option>
                                    {laboratoriosDisponibles.map((lab) => (
                                        <option key={lab.id} value={lab.id}>
                                            {lab.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="acciones-panel-equipo">
                                <button
                                    type="button"
                                    className="boton-secundario-equipo"
                                    onClick={cerrarPanel}
                                    disabled={enviando}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="boton-guardar-equipo"
                                    disabled={!formulario || enviando}
                                >
                                    {enviando
                                        ? 'Guardando...'
                                        : esCrear
                                          ? 'Registrar equipo'
                                          : 'Actualizar equipo'}
                                </button>
                            </div>
                        </form>
                    )}
                </aside>
            )}
        </div>
    );
}