import { useEffect, useState } from 'react';
import './GestionUsuarios.css';

const API = 'http://localhost:3001/api';
const ROLES = { A: 'Admin', D: 'Docente', E: 'Estudiante' };
const ESTADOS = { 1: 'Activo', 0: 'Inactivo' };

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
    const [exito, setExito] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [idBuscado, setIdBuscado] = useState('');
    const [edicion, setEdicion] = useState(null);
    const [exitoEdicion, setExitoEdicion] = useState('');
    const [errorEdicion, setErrorEdicion] = useState('');

    async function cargarUsuarios() {
        try {
            setUsuarios(await pedir('/usuarios'));
        } catch (err) {
            setError(`No se cargaron los usuarios: ${err.message}`);
        }
    }

    useEffect(() => {
        document.title = 'Gestión de usuarios - Gestión de laboratorios';
        cargarUsuarios();
    }, []);

    // Al encontrar un usuario, el foco pasa al primer campo editable
    useEffect(() => {
        if (edicion?.id) document.getElementById('editar-correo')?.focus();
    }, [edicion?.id]);

    async function handleCrearUsuario(e) {
        e.preventDefault();
        const formulario = e.target;
        const nuevoUsuario = Object.fromEntries(new FormData(formulario));
        setExito('');
        setError('');
        setEnviando(true);

        try {
            await pedir('/usuarios', { method: 'POST', body: JSON.stringify(nuevoUsuario) });
            formulario.reset();
            setExito('Usuario creado correctamente');
            await cargarUsuarios();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    async function buscarUsuario() {
        setExitoEdicion('');
        setErrorEdicion('');
        setEdicion(null);
        if (!idBuscado) return setErrorEdicion('Ingresa el ID del usuario que quieres buscar');
        try {
            const u = await pedir(`/usuarios/${idBuscado}`);
            setEdicion({
                id: u.usu_id, correo: u.usu_correo, password: '', rol: u.usu_rol,
                nombres: u.usu_nombres, apellidos: u.usu_apellidos, estado: u.usu_estado,
            });
            setExitoEdicion(`Usuario ${u.usu_id} encontrado. Ya puedes modificar sus datos.`);
        } catch (err) {
            setErrorEdicion(err.message);
        }
    }

    // Propiedades comunes de cada campo editable
    function enlazar(campo) {
        return {
            value: edicion?.[campo] ?? '',
            disabled: !edicion,
            onChange: (e) => setEdicion({ ...edicion, [campo]: e.target.value }),
        };
    }

    async function handleActualizarUsuario(e) {
        e.preventDefault();
        if (!edicion) return;
        setExitoEdicion('');
        setErrorEdicion('');
        try {
            await pedir(`/usuarios/${edicion.id}`, { method: 'PUT', body: JSON.stringify(edicion) });
            setEdicion({ ...edicion, password: '' });
            setExitoEdicion('Usuario actualizado correctamente');
            await cargarUsuarios();
        } catch (err) {
            setErrorEdicion(err.message);
        }
    }

    return (
        <div className="contenedor-gestion">
            {/* Título principal de la página */}
            <h1 className="solo-lectores">Gestión de usuarios</h1>

            {/* 1. Apartado para Registrar */}
            <form
                className="tarjeta-formulario"
                onSubmit={handleCrearUsuario}
                aria-labelledby="titulo-registrar"
                aria-busy={enviando}
            >
                <h2 id="titulo-registrar" className="titulo-formulario">Registrar nuevo usuario</h2>
                <p className="ayuda-campo">
                    Los campos marcados con <span aria-hidden="true">*</span>
                    <span className="solo-lectores">asterisco</span> son obligatorios.
                </p>

                <div className="fila-doble">
                    <Campo id="correo" name="correo" etiqueta="Correo:" type="email"
                        autoComplete="off" required />
                    <Lista id="rol" name="rol" etiqueta="Rol:" opciones={ROLES} defaultValue="E" />
                </div>

                <Campo id="password" name="password" etiqueta="Contraseña:" type="password"
                    ayuda="Mínimo 3 caracteres." minLength={3} autoComplete="new-password" required />

                <div className="fila-doble">
                    <Campo id="nombres" name="nombres" etiqueta="Nombres:"
                        ayuda={AYUDA_NOMBRE} {...soloLetras} required />
                    <Campo id="apellidos" name="apellidos" etiqueta="Apellidos:"
                        ayuda={AYUDA_NOMBRE} {...soloLetras} required />
                </div>

                <button type="submit" className="boton-crear" disabled={enviando}>
                    {enviando ? 'Creando...' : 'Crear usuario'}
                </button>

                <div role="status">{exito && <p>{exito}</p>}</div>
                <div role="alert">{error && <p>{error}</p>}</div>
            </form>

            {/* 2. Apartado para Modificar */}
            <form
                className="tarjeta-formulario tarjeta-modificar"
                onSubmit={handleActualizarUsuario}
                aria-labelledby="titulo-modificar"
            >
                <h2 id="titulo-modificar" className="titulo-formulario">Modificar usuario</h2>
                <p className="ayuda-campo">
                    Busca un usuario por su ID para habilitar los campos de edición.
                </p>

                <div className="fila-busqueda">
                    <Campo id="buscar-id" etiqueta="ID de usuario:" type="number" min={1}
                        value={idBuscado}
                        onChange={(e) => { setIdBuscado(e.target.value); setEdicion(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); buscarUsuario(); } }} />
                    <button type="button" className="boton-accion" onClick={buscarUsuario}>
                        Buscar usuario
                    </button>
                </div>

                <div className="fila-doble">
                    <Campo id="editar-correo" etiqueta="Correo:" type="email" autoComplete="off"
                        required {...enlazar('correo')} />
                    <Lista id="editar-rol" etiqueta="Rol:" opciones={ROLES} {...enlazar('rol')} />
                </div>

                <div className="fila-doble">
                    <Campo id="editar-password" etiqueta="Nueva contraseña:" type="password"
                        ayuda="Déjala vacía para no cambiarla. Mínimo 3 caracteres."
                        minLength={3} autoComplete="new-password" {...enlazar('password')} />
                    <Lista id="editar-estado" etiqueta="Estado:" opciones={ESTADOS} {...enlazar('estado')} />
                </div>

                <div className="fila-doble">
                    <Campo id="editar-nombres" etiqueta="Nombres:" ayuda={AYUDA_NOMBRE}
                        {...soloLetras} required {...enlazar('nombres')} />
                    <Campo id="editar-apellidos" etiqueta="Apellidos:" ayuda={AYUDA_NOMBRE}
                        {...soloLetras} required {...enlazar('apellidos')} />
                </div>

                <button type="submit" className="boton-accion boton-derecha" disabled={!edicion}>
                    Actualizar datos
                </button>

                <div role="status">{exitoEdicion && <p>{exitoEdicion}</p>}</div>
                <div role="alert">{errorEdicion && <p>{errorEdicion}</p>}</div>
            </form>

            {/* 3. Apartado para la Tabla de los usuarios */}
            <section className="tarjeta-tabla" aria-labelledby="titulo-tabla-usuarios">
                <h2 id="titulo-tabla-usuarios" className="titulo-formulario">Usuarios del sistema</h2>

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
                            <th scope="col">Fecha creación</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.length === 0 && (
                            <tr><td colSpan={7}>No hay usuarios para mostrar.</td></tr>
                        )}
                        {usuarios.map((u) => (
                            <tr key={u.usu_id}>
                                <td>{u.usu_id}</td>
                                <td>{u.usu_correo}</td>
                                <td>{u.usu_nombres}</td>
                                <td>{u.usu_apellidos}</td>
                                <td>{ROLES[u.usu_rol]}</td>
                                <td>{ESTADOS[u.usu_estado]}</td>
                                <td>{u.usu_fecha_creacion?.slice(0, 10)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}