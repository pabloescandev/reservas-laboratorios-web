import { useEffect, useState } from 'react';
import { listarEquipos, obtenerEquipo, editarEquipo, crearEquipo } from '../../services/equipoService';
import { listarLaboratorios } from '../../services/laboratorioService';
import './GestionEquipos.css';

const ETIQUETAS_ESTADO = {
    O: 'Operativo',
    D: 'Dañado',
    R: 'En reparación',
};

function normalizarLaboratorio(lab) {
    return {
        id: lab.lab_id ?? lab.id,
        nombre: lab.lab_nombre ?? lab.nombre ?? `Laboratorio #${lab.lab_id ?? lab.id}`,
    };
}

export function GestionEquipos() {
    const [laboratoriosDisponibles, setLaboratoriosDisponibles] = useState([]);
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');
    const [idBusqueda, setIdBusqueda] = useState('');
    const [filtroCodigo, setFiltroCodigo] = useState('');
    const [filtroLabId, setFiltroLabId] = useState('');
    const [formEdicion, setFormEdicion] = useState({
        equ_codigo: '',
        equ_tipo: '',
        equ_estado: 'O',
        lab_id: '',
    });

    async function cargarEquipos(labId = filtroLabId) {
        setCargando(true);
        setMensajeError('');
        try {
            const filtros = labId ? { labId: Number(labId) } : {};
            const data = await listarEquipos(filtros);
            setEquipos(Array.isArray(data) ? data : []);
        } catch (err) {
            setMensajeError(err.message || 'No se pudieron cargar los equipos');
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
            setMensajeError((prev) => prev || err.message || 'No se pudieron cargar los laboratorios');
        }
    }

    useEffect(() => {
        cargarLaboratorios();
    }, []);

    useEffect(() => {
        cargarEquipos(filtroLabId);
    }, [filtroLabId]);

    const equiposFiltrados = equipos.filter((equipo) => {
        const coincideCodigo = (equipo.equ_codigo ?? '')
            .toLowerCase()
            .includes(filtroCodigo.trim().toLowerCase());

        const coincideLab =
            !filtroLabId || Number(equipo.lab_id) === Number(filtroLabId);

        return coincideCodigo && coincideLab;
    });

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

    async function handleBuscarEquipo() {
        setMensajeError('');
        setMensajeExito('');

        if (!idBusqueda) {
            setMensajeError('Ingresa el ID del equipo para buscarlo');
            return;
        }

        try {
            const equipo = await obtenerEquipo(idBusqueda);
            setFormEdicion({
                equ_codigo: equipo.equ_codigo ?? '',
                equ_tipo: equipo.equ_tipo ?? '',
                equ_estado: equipo.equ_estado ?? 'O',
                lab_id: equipo.lab_id ?? '',
            });
        } catch (err) {
            setMensajeError(err.message || 'No se encontró el equipo');
        }
    }

    async function handleCrearEquipo(e) {
        e.preventDefault();
        setMensajeError('');
        setMensajeExito('');

        const form = e.currentTarget;
        const datos = new FormData(form);

        const nuevoEquipo = {
            equ_codigo: String(datos.get('equ_codigo') ?? '').trim(),
            equ_tipo: String(datos.get('equ_tipo') ?? '').trim(),
            equ_estado: String(datos.get('equ_estado') ?? 'O').trim().toUpperCase(),
            lab_id: Number(datos.get('lab_id')),
        };

        try {
            await crearEquipo(nuevoEquipo);
            setMensajeExito('Equipo registrado correctamente');
            form.reset();
            await cargarEquipos(filtroLabId);
        } catch (err) {
            setMensajeError(err.message || 'No se pudo registrar el equipo');
        }
    }

    async function handleActualizarEquipo(e) {
        e.preventDefault();
        setMensajeError('');
        setMensajeExito('');

        if (!idBusqueda) {
            setMensajeError('Ingresar un id válido del equipo a editar');
            return;
        }

        try {
            await editarEquipo(idBusqueda, {
                equ_codigo: formEdicion.equ_codigo,
                equ_tipo: formEdicion.equ_tipo,
                equ_estado: formEdicion.equ_estado,
                lab_id: Number(formEdicion.lab_id),
            });
            setMensajeExito('Equipo actualizado correctamente');
            await cargarEquipos(filtroLabId);
        } catch (err) {
            setMensajeError(err.message || 'No se pudo actualizar el equipo');
        }
    }

    return (
        <div className="contenedor-equipos">
            {mensajeError && <p className="mensaje-error">{mensajeError}</p>}
            {mensajeExito && <p className="mensaje-exito">{mensajeExito}</p>}

            {/* 1. Tarjeta Registrar nuevo equipo */}
            <form className="tarjeta-equipo" onSubmit={handleCrearEquipo}>
                <h2 className="titulo-equipo">Registrar nuevo equipo</h2>

                <div className="fila-doble-equipo">
                    <div className="campo-equipo">
                        <label className="etiqueta-equipo" htmlFor="codigo-equipo">
                            Código del equipo:
                        </label>
                        <input
                            id="codigo-equipo"
                            name="equ_codigo"
                            type="text"
                            className="caja-equipo"
                            minLength={3}
                            required
                            placeholder="Ej. EQ-PC01"
                        />
                    </div>

                    <div className="campo-equipo campo-estado-equipo">
                        <label className="etiqueta-equipo" htmlFor="estado-equipo">
                            Estado inicial:
                        </label>
                        <select
                            id="estado-equipo"
                            name="equ_estado"
                            className="selector-equipo"
                            defaultValue="O"
                            required
                        >
                            <option value="O">Operativo</option>
                            <option value="D">Dañado</option>
                            <option value="R">En reparación</option>
                        </select>
                    </div>
                </div>

                <div className="campo-equipo">
                    <label className="etiqueta-equipo" htmlFor="tipo-equipo">
                        Tipo de equipo:
                    </label>
                    <input
                        id="tipo-equipo"
                        name="equ_tipo"
                        type="text"
                        className="caja-equipo"
                        minLength={3}
                        required
                        placeholder="Ej. Computadora, Osciloscopio, Switch..."
                    />
                </div>

                <div className="campo-equipo">
                    <label className="etiqueta-equipo" htmlFor="lab-equipo">
                        Laboratorio asignado:
                    </label>
                    <select
                        id="lab-equipo"
                        name="lab_id"
                        className="selector-equipo"
                        required
                    >
                        <option value="">Selecciona un laboratorio...</option>
                        {laboratoriosDisponibles.map((lab) => (
                            <option key={lab.id} value={lab.id}>
                                {lab.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <button type="submit" className="boton-guardar-equipo">
                    Registrar equipo
                </button>
            </form>

            {/* 2. Tarjeta Modificar equipo */}
            <form className="tarjeta-equipo" onSubmit={handleActualizarEquipo}>
                <h2 className="titulo-equipo">Modificar equipo</h2>

                <div className="fila-busqueda-equipo">
                    <div className="campo-equipo">
                        <label className="etiqueta-equipo" htmlFor="buscar-id-equipo">
                            ID del equipo:
                        </label>
                        <input
                            id="buscar-id-equipo"
                            name="id"
                            type="number"
                            min={1}
                            className="caja-equipo"
                            value={idBusqueda}
                            onChange={(e) => setIdBusqueda(e.target.value)}
                            required
                            placeholder="Ej. 1"
                        />
                    </div>

                    <button
                        type="button"
                        className="boton-secundario-equipo"
                        onClick={handleBuscarEquipo}
                    >
                        Buscar equipo
                    </button>
                </div>

                <div className="fila-doble-equipo">
                    <div className="campo-equipo">
                        <label className="etiqueta-equipo" htmlFor="editar-codigo-equipo">
                            Código del equipo:
                        </label>
                        <input
                            id="editar-codigo-equipo"
                            name="equ_codigo"
                            type="text"
                            className="caja-equipo"
                            minLength={3}
                            value={formEdicion.equ_codigo}
                            onChange={(e) =>
                                setFormEdicion({ ...formEdicion, equ_codigo: e.target.value })
                            }
                            required
                        />
                    </div>

                    <div className="campo-equipo campo-estado-equipo">
                        <label className="etiqueta-equipo" htmlFor="editar-estado-equipo">
                            Estado:
                        </label>
                        <select
                            id="editar-estado-equipo"
                            name="equ_estado"
                            className="selector-equipo"
                            value={formEdicion.equ_estado}
                            onChange={(e) =>
                                setFormEdicion({ ...formEdicion, equ_estado: e.target.value })
                            }
                            required
                        >
                            <option value="O">Operativo</option>
                            <option value="D">Dañado</option>
                            <option value="R">En reparación</option>
                        </select>
                    </div>
                </div>

                <div className="campo-equipo">
                    <label className="etiqueta-equipo" htmlFor="editar-tipo-equipo">
                        Tipo de equipo:
                    </label>
                    <input
                        id="editar-tipo-equipo"
                        name="equ_tipo"
                        type="text"
                        className="caja-equipo"
                        minLength={3}
                        value={formEdicion.equ_tipo}
                        onChange={(e) =>
                            setFormEdicion({ ...formEdicion, equ_tipo: e.target.value })
                        }
                        required
                    />
                </div>

                <div className="campo-equipo">
                    <label className="etiqueta-equipo" htmlFor="editar-lab-equipo">
                        Laboratorio asignado:
                    </label>
                    <select
                        id="editar-lab-equipo"
                        name="lab_id"
                        className="selector-equipo"
                        value={formEdicion.lab_id}
                        onChange={(e) =>
                            setFormEdicion({ ...formEdicion, lab_id: e.target.value })
                        }
                        required
                    >
                        <option value="">Selecciona un laboratorio...</option>
                        {laboratoriosDisponibles.map((lab) => (
                            <option key={lab.id} value={lab.id}>
                                {lab.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    className="boton-secundario-equipo boton-derecha-equipo"
                >
                    Actualizar equipo
                </button>
            </form>

            {/* 3. Tarjeta Tabla de equipos */}
            <section className="tarjeta-tabla-equipos">
                <div className="encabezado-tabla-equipos">
                    <div className="titulo-y-buscador-equipos">
                        <h2 className="titulo-equipo">Equipos registrados</h2>

                        <input
                            type="text"
                            className="caja-equipo filtro-codigo-equipo"
                            placeholder="Buscar por código..."
                            aria-label="Buscar equipo por código"
                            value={filtroCodigo}
                            onChange={(e) => setFiltroCodigo(e.target.value)}
                        />
                    </div>

                    <div className="controles-filtro-equipos">
                        <select
                            aria-label="Filtrar equipos por laboratorio"
                            className="selector-equipo filtro-lab-equipo"
                            value={filtroLabId}
                            onChange={(e) => setFiltroLabId(e.target.value)}
                        >
                            <option value="">Todos los laboratorios</option>
                            {laboratoriosDisponibles.map((lab) => (
                                <option key={lab.id} value={lab.id}>
                                    {lab.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {cargando ? (
                    <p>Cargando equipos...</p>
                ) : equiposFiltrados.length === 0 ? (
                    <p>No se encontraron equipos con los filtros seleccionados.</p>
                ) : (
                    <table className="tabla-equipos">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Código</th>
                                <th>Tipo</th>
                                <th>Laboratorio</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {equiposFiltrados.map((equipo) => (
                                <tr key={equipo.equ_id}>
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
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
}