import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './GestionUsuarios.css';

const API = 'http://localhost:3001/api';
const ROLES = { A: 'Admin', D: 'Docente', E: 'Estudiante' };
const ESTADOS = { 1: 'Activo', 0: 'Inactivo' };

// Valores del formulario cuando se crea un usuario nuevo
const USUARIO_VACIO = { correo: '', password: '', rol: 'E', nombres: '', apellidos: '' };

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

// Campo de texto con etiqueta, asterisco si es obligatorio y ayuda opcional
function Campo({ id, etiqueta, ayuda, ...props }) {
    return (
        <div className="campo campo-ancho">
            <label className="etiqueta" htmlFor={id}>
                {etiqueta}
                {props.required && <span aria-hidden="true"> *</span>}
            </label>
            <input
                id={id}
                className="caja-texto"
                aria-describedby={ayuda ? `${id}-ayuda` : undefined}
                {...props}
            />
            {ayuda && <small id={`${id}-ayuda`} className="ayuda-campo">{ayuda}</small>}
        </div>
    );
}

// Lista desplegable a partir de un objeto { valor: texto }
function Lista({ id, etiqueta, opciones, ...props }) {
    return (
        <div className="campo campo-rol">
            <label className="etiqueta" htmlFor={id}>{etiqueta}</label>
            <select id={id} className="lista-opciones" {...props}>
                {Object.entries(opciones).map(([valor, texto]) => (
                    <option key={valor} value={valor}>{texto}</option>
                ))}
            </select>
        </div>
    );
}

const AYUDA_NOMBRE = 'Mínimo 3 letras, sin números.';

const soloLetras = {
    type: 'text',
    minLength: 3,
    pattern: '[A-Za-zÁÉÍÓÚáéíóúÑñ\\s]{3,}',
    title: 'Ingresa al menos 3 letras (sin números)',
    autoComplete: 'off',
};

export function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [errorTabla, setErrorTabla] = useState('');
    // Filtros de la cabecera (#37); '' significa sin filtro
    const [busqueda, setBusqueda] = useState('');
    // Texto de búsqueda que de verdad se envía, 300 ms después de la última tecla
    const [busquedaAplicada, setBusquedaAplicada] = useState('');
    const [filtroRol, setFiltroRol] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');
    // Modo del panel lateral: null = cerrado, 'crear' = usuario nuevo, 'editar' = usuario seleccionado
    const [modo, setModo] = useState(null);
    // Datos del formulario del panel; en modo editar es null mientras se carga el usuario
    const [formulario, setFormulario] = useState(null);
    const [exito, setExito] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    // Botón que abrió el panel, para devolverle el foco al cerrarlo
    const botonQueAbrio = useRef(null);

    const panelAbierto = modo !== null;
    const idSeleccionado = modo === 'editar' ? formulario?.id : null;

    const filtrosActivos = [busqueda.trim(), filtroRol, filtroEstado].filter(Boolean).length;

    // Parte de la URL con los filtros en uso, por ejemplo "?busqueda=ana&rol=E"
    const consulta = useMemo(() => {
        const parametros = new URLSearchParams();
        if (busquedaAplicada.trim()) parametros.set('busqueda', busquedaAplicada.trim());
        if (filtroRol) parametros.set('rol', filtroRol);
        if (filtroEstado !== '') parametros.set('estado', filtroEstado);
        const texto = parametros.toString();
        return texto ? `?${texto}` : '';
    }, [busquedaAplicada, filtroRol, filtroEstado]);

    // Recarga la tabla con los filtros actuales (se usa después de crear o editar)
    async function cargarUsuarios() {
        try {
            setUsuarios(await pedir(`/usuarios${consulta}`));
            setErrorTabla('');
        } catch (err) {
            setErrorTabla(`No se cargaron los usuarios: ${err.message}`);
        }
    }

    useEffect(() => {
        document.title = 'Gestión de usuarios - Gestión de laboratorios';
    }, []);

    // Espera 300 ms sin teclear antes de aplicar la búsqueda, para no pedir al backend en cada letra
    useEffect(() => {
        const temporizador = setTimeout(() => setBusquedaAplicada(busqueda), 300);
        return () => clearTimeout(temporizador);
    }, [busqueda]);

    // Cada vez que cambian los filtros, pide la lista al backend
    useEffect(() => {
        // Si el filtro cambia antes de que llegue la respuesta, esa respuesta vieja se ignora
        let vigente = true;
        pedir(`/usuarios${consulta}`)
            .then((datos) => {
                if (!vigente) return;
                setUsuarios(datos);
                setErrorTabla('');
            })
            .catch((err) => {
                if (vigente) setErrorTabla(`No se cargaron los usuarios: ${err.message}`);
            });
        return () => {
            vigente = false;
        };
    }, [consulta]);

    function limpiarFiltros() {
        setBusqueda('');
        setBusquedaAplicada('');
        setFiltroRol('');
        setFiltroEstado('');
    }

    // Qué hay cargado en el panel: null (nada o cargando), 'nuevo' o el id del usuario
    const cargadoEnPanel = formulario ? (formulario.id ?? 'nuevo') : null;

    // Al abrir el panel o cambiar de usuario, el foco pasa al primer campo (no en cada tecla)
    useEffect(() => {
        if (panelAbierto && cargadoEnPanel !== null) document.getElementById('panel-correo')?.focus();
    }, [panelAbierto, cargadoEnPanel]);

    function limpiarMensajes() {
        setExito('');
        setError('');
    }

    function abrirCrear(e) {
        botonQueAbrio.current = e.currentTarget;
        limpiarMensajes();
        setModo('crear');
        setFormulario({ ...USUARIO_VACIO });
    }

    // Antes era buscarUsuario(): ahora el ID llega desde la fila de la tabla
    async function seleccionarUsuario(e, id) {
        botonQueAbrio.current = e.currentTarget;
        limpiarMensajes();
        setModo('editar');
        setFormulario(null);
        try {
            const u = await pedir(`/usuarios/${id}`);
            setFormulario({
                id: u.usu_id, correo: u.usu_correo, password: '', rol: u.usu_rol,
                nombres: u.usu_nombres, apellidos: u.usu_apellidos, estado: u.usu_estado,
            });
        } catch (err) {
            setError(err.message);
        }
    }

    // useCallback la mantiene igual entre renders, para poder usarla dentro del useEffect de abajo
    const cerrarPanel = useCallback(() => {
        setModo(null);
        setFormulario(null);
        setExito('');
        setError('');
        botonQueAbrio.current?.focus();
    }, []);

    // Con el panel abierto, la tecla Escape lo cierra (aunque el foco se haya perdido tras guardar)
    useEffect(() => {
        if (!panelAbierto) return;
        function alPresionarTecla(e) {
            if (e.key === 'Escape') cerrarPanel();
        }
        document.addEventListener('keydown', alPresionarTecla);
        // Al cerrar el panel o salir de la vista se quita el escuchador
        return () => document.removeEventListener('keydown', alPresionarTecla);
    }, [panelAbierto, cerrarPanel]);

    // Propiedades comunes de cada campo del panel
    function enlazar(campo) {
        return {
            value: formulario?.[campo] ?? '',
            disabled: !formulario,
            onChange: (e) => setFormulario({ ...formulario, [campo]: e.target.value }),
        };
    }

    // Un solo envío para los dos modos: crear (POST) o actualizar (PUT)
    async function handleGuardar(e) {
        e.preventDefault();
        if (!formulario) return;
        limpiarMensajes();
        setEnviando(true);

        try {
            if (modo === 'crear') {
                const { correo, password, rol, nombres, apellidos } = formulario;
                await pedir('/usuarios', {
                    method: 'POST',
                    body: JSON.stringify({ correo, password, rol, nombres, apellidos }),
                });
                setFormulario({ ...USUARIO_VACIO });
                setExito('Usuario creado correctamente');
            } else {
                await pedir(`/usuarios/${formulario.id}`, { method: 'PUT', body: JSON.stringify(formulario) });
                setFormulario({ ...formulario, password: '' });
                setExito('Usuario actualizado correctamente');
            }
            await cargarUsuarios();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    const esCrear = modo === 'crear';

    return (
        <div className={`contenedor-gestion ${panelAbierto ? 'con-panel-abierto' : ''}`}>
            {/* Tabla de usuarios: vista principal, en el centro */}
            <section className="tarjeta-tabla" aria-labelledby="titulo-tabla-usuarios">
                <div className="cabecera-usuarios">
                    <h1 id="titulo-tabla-usuarios" className="titulo-cabecera-usuarios">
                        Gestión de usuarios
                    </h1>

                    {/* Filtros de búsqueda (#37): se aplican en el backend con GET /usuarios?... */}
                    <div className="filtros-usuarios" role="search" aria-label="Filtrar usuarios">
                        <label className="campo-filtro-usuarios campo-busqueda-usuarios">
                            <span>Buscar</span>
                            <input
                                type="search"
                                className="caja-texto"
                                placeholder="Nombre, apellido o correo"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </label>

                        <label className="campo-filtro-usuarios">
                            <span>Rol</span>
                            <select
                                className="lista-opciones"
                                value={filtroRol}
                                onChange={(e) => setFiltroRol(e.target.value)}
                            >
                                <option value="">Todos</option>
                                {Object.entries(ROLES).map(([valor, texto]) => (
                                    <option key={valor} value={valor}>{texto}</option>
                                ))}
                            </select>
                        </label>

                        <label className="campo-filtro-usuarios">
                            <span>Estado</span>
                            <select
                                className="lista-opciones"
                                value={filtroEstado}
                                onChange={(e) => setFiltroEstado(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="1">Activo</option>
                                <option value="0">Inactivo</option>
                            </select>
                        </label>

                        <button
                            type="button"
                            className="boton-limpiar-filtros-usuarios"
                            onClick={limpiarFiltros}
                            disabled={filtrosActivos === 0}
                        >
                            Limpiar
                        </button>
                    </div>

                    <button
                        type="button"
                        className="boton-crear boton-nuevo-usuario"
                        onClick={abrirCrear}
                        aria-controls="panel-usuario"
                        aria-expanded={esCrear}
                    >
                        + Nuevo usuario
                    </button>
                </div>

                <div role="alert">{errorTabla && <p className="mensaje-error">{errorTabla}</p>}</div>

                {/* Anuncia al lector de pantalla cuántos usuarios quedan tras filtrar */}
                <p className="conteo-usuarios" role="status">
                    {usuarios.length === 1 ? '1 usuario' : `${usuarios.length} usuarios`}
                    {filtrosActivos > 0 && ' con los filtros aplicados'}
                </p>

                <div className="envoltura-tabla-usuarios">
                    <table className="tabla-usuarios">
                        <caption className="solo-lectores">
                            Lista de usuarios registrados: {usuarios.length}
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Correo</th>
                                <th scope="col">Nombres</th>
                                <th scope="col">Apellidos</th>
                                <th scope="col">Rol</th>
                                <th scope="col">Estado</th>
                                <th scope="col" className="col-fecha">Fecha creación</th>
                                <th scope="col"><span className="solo-lectores">Acciones</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.length === 0 && (
                                <tr>
                                    <td colSpan={8}>
                                        {filtrosActivos > 0
                                            ? 'Ningún usuario coincide con los filtros.'
                                            : 'No hay usuarios para mostrar.'}
                                    </td>
                                </tr>
                            )}
                            {usuarios.map((u) => (
                                <tr
                                    key={u.usu_id}
                                    className={u.usu_id === idSeleccionado ? 'fila-seleccionada' : undefined}
                                >
                                    <td>{u.usu_id}</td>
                                    <td>{u.usu_correo}</td>
                                    <td>{u.usu_nombres}</td>
                                    <td>{u.usu_apellidos}</td>
                                    <td>{ROLES[u.usu_rol]}</td>
                                    <td>{ESTADOS[u.usu_estado]}</td>
                                    <td className="col-fecha">{u.usu_fecha_creacion?.slice(0, 10)}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="boton-editar-fila"
                                            onClick={(e) => seleccionarUsuario(e, u.usu_id)}
                                            aria-label={`Editar usuario ${u.usu_correo}`}
                                            aria-pressed={u.usu_id === idSeleccionado}
                                        >
                                            Editar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Panel lateral derecho: crear o editar (hidden lo oculta también al lector de pantalla) */}
            <aside
                id="panel-usuario"
                className="panel-lateral-usuarios"
                aria-labelledby="titulo-panel-usuario"
                hidden={!panelAbierto}
            >
                <form
                    className="tarjeta-formulario"
                    onSubmit={handleGuardar}
                    aria-labelledby="titulo-panel-usuario"
                    aria-busy={enviando}
                >
                    <div className="encabezado-panel-usuarios">
                        <h2 id="titulo-panel-usuario" className="titulo-formulario">
                            {esCrear ? 'Registrar nuevo usuario' : 'Modificar usuario'}
                        </h2>
                        <button
                            type="button"
                            className="boton-cerrar-panel-usuarios"
                            onClick={cerrarPanel}
                            aria-label="Cerrar formulario de usuario"
                        >
                            ✕
                        </button>
                    </div>

                    <p className="ayuda-campo">
                        {modo === 'editar' && !formulario && !error
                            ? 'Cargando usuario...'
                            : <>Los campos marcados con <span aria-hidden="true">*</span>
                                <span className="solo-lectores">asterisco</span> son obligatorios.</>}
                    </p>

                    <Campo id="panel-correo" etiqueta="Correo:" type="email" autoComplete="off"
                        required {...enlazar('correo')} />

                    <Campo id="panel-password"
                        etiqueta={esCrear ? 'Contraseña:' : 'Nueva contraseña:'}
                        type="password"
                        ayuda={esCrear ? 'Mínimo 3 caracteres.' : 'Déjala vacía para no cambiarla. Mínimo 3 caracteres.'}
                        minLength={3} autoComplete="new-password" required={esCrear}
                        {...enlazar('password')} />

                    <Campo id="panel-nombres" etiqueta="Nombres:" ayuda={AYUDA_NOMBRE}
                        {...soloLetras} required {...enlazar('nombres')} />

                    <Campo id="panel-apellidos" etiqueta="Apellidos:" ayuda={AYUDA_NOMBRE}
                        {...soloLetras} required {...enlazar('apellidos')} />

                    <div className="fila-doble">
                        <Lista id="panel-rol" etiqueta="Rol:" opciones={ROLES} {...enlazar('rol')} />
                        {/* El estado solo se cambia al editar: un usuario nuevo siempre empieza activo */}
                        {!esCrear && (
                            <Lista id="panel-estado" etiqueta="Estado:" opciones={ESTADOS} {...enlazar('estado')} />
                        )}
                    </div>

                    {/* Al editar, Guardar solo funciona con un usuario seleccionado y cargado */}
                    <button type="submit" className="boton-crear" disabled={!formulario || enviando}>
                        {enviando ? 'Guardando...' : esCrear ? 'Crear usuario' : 'Guardar cambios'}
                    </button>

                    <div role="status">{exito && <p>{exito}</p>}</div>
                    <div role="alert">{error && <p className="mensaje-error">{error}</p>}</div>
                </form>
            </aside>
        </div>
    );
}