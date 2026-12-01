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

// Campo de texto con su etiqueta
function Campo({ id, etiqueta, ...props }) {
    return (
        <div className="campo campo-ancho">
            <label className="etiqueta" htmlFor={id}>{etiqueta}</label>
            <input id={id} className="caja-texto" {...props} />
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

const soloLetras = {
    type: 'text',
    minLength: 3,
    pattern: '[A-Za-zÁÉÍÓÚáéíóúÑñ\\s]{3,}',
    title: 'Ingresa al menos 3 letras (sin números)',
};

export function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [mensaje, setMensaje] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [idBuscado, setIdBuscado] = useState('');
    const [edicion, setEdicion] = useState(null);
    const [mensajeEdicion, setMensajeEdicion] = useState('');


    async function cargarUsuarios() {
        try {
            setUsuarios(await pedir('/usuarios'));
        } catch (err) {
            setMensaje(`No se cargaron los usuarios: ${err.message}`);
        }
    }

    useEffect(() => {
        cargarUsuarios();
    }, []);

    async function handleCrearUsuario(e) {
        e.preventDefault();
        const formulario = e.target;
        const nuevoUsuario = Object.fromEntries(new FormData(formulario));
        setMensaje('');
        setEnviando(true);

        try {
            await pedir('/usuarios', { method: 'POST', body: JSON.stringify(nuevoUsuario) });
            formulario.reset();
            setMensaje('Usuario creado correctamente');
            await cargarUsuarios();
        } catch (err) {
            setMensaje(err.message);
        } finally {
            setEnviando(false);
        }
    }

    async function buscarUsuario() {
        setMensajeEdicion('');
        setEdicion(null);
        if (!idBuscado) return setMensajeEdicion('Ingresa un ID');
        try {
            const u = await pedir(`/usuarios/${idBuscado}`);
            setEdicion({
                id: u.usu_id, correo: u.usu_correo, password: '', rol: u.usu_rol,
                nombres: u.usu_nombres, apellidos: u.usu_apellidos, estado: u.usu_estado,
            });
        } catch (err) {
            setMensajeEdicion(err.message);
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
        try {
            await pedir(`/usuarios/${edicion.id}`, { method: 'PUT', body: JSON.stringify(edicion) });
            setEdicion({ ...edicion, password: '' });
            setMensajeEdicion('Usuario actualizado correctamente');
            await cargarUsuarios();
        } catch (err) {
            setMensajeEdicion(err.message);
        }
    }

    return (
        <div className="contenedor-gestion">
            {/* 1. Registrar */}
            <form className="tarjeta-formulario" onSubmit={handleCrearUsuario}>
                <h2 className="titulo-formulario">Registrar nuevo usuario</h2>

                <div className="fila-doble">
                    <Campo id="correo" name="correo" etiqueta="Correo:" type="email" required />
                    <Lista id="rol" name="rol" etiqueta="Rol:" opciones={ROLES} defaultValue="E" />
                </div>

                <Campo id="password" name="password" etiqueta="Contraseña:" type="password"
                    minLength={3} autoComplete="new-password" required />

                <div className="fila-doble">
                    <Campo id="nombres" name="nombres" etiqueta="Nombres:" {...soloLetras} required />
                    <Campo id="apellidos" name="apellidos" etiqueta="Apellidos:" {...soloLetras} required />
                </div>

                <button type="submit" className="boton-crear" disabled={enviando}>
                    {enviando ? 'Creando...' : 'Crear usuario'}
                </button>
                {mensaje && <p role="status">{mensaje}</p>}
            </form>

            {/* 2. Modificar: desactivado porque el backend aún no permite actualizar */}
            <form className="tarjeta-formulario tarjeta-modificar" onSubmit={handleActualizarUsuario}>
                <h2 className="titulo-formulario">Modificar usuario</h2>

                <div className="fila-busqueda">
                    <Campo id="buscar-id" etiqueta="ID de usuario:" type="number" min={1}
                        value={idBuscado}
                        onChange={(e) => { setIdBuscado(e.target.value); setEdicion(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); buscarUsuario(); } }} />
                    <button type="button" className="boton-accion" onClick={buscarUsuario}>Buscar usuario</button>
                </div>

                <div className="fila-doble">
                    <Campo id="editar-correo" etiqueta="Correo:" type="email" required {...enlazar('correo')} />
                    <Lista id="editar-rol" etiqueta="Rol:" opciones={ROLES} {...enlazar('rol')} />
                </div>

                <div className="fila-doble">
                    <Campo id="editar-password" etiqueta="Nueva contraseña:" type="password" minLength={3}
                        autoComplete="new-password" placeholder="Dejar vacío para no cambiar" {...enlazar('password')} />
                    <Lista id="editar-estado" etiqueta="Estado:" opciones={ESTADOS} {...enlazar('estado')} />
                </div>

                <div className="fila-doble">
                    <Campo id="editar-nombres" etiqueta="Nombres:" {...soloLetras} required {...enlazar('nombres')} />
                    <Campo id="editar-apellidos" etiqueta="Apellidos:" {...soloLetras} required {...enlazar('apellidos')} />
                </div>

                <button type="submit" className="boton-accion boton-derecha" disabled={!edicion}>
                    Actualizar datos
                </button>
                {mensajeEdicion && <p role="status">{mensajeEdicion}</p>}
            </form>

            {/* 3. Tabla */}
            <section className="tarjeta-tabla">
                <h2 className="titulo-formulario">Usuarios del sistema</h2>

                <table className="tabla-usuarios">
                    <thead>
                        <tr>
                            <th>ID</th><th>Correo</th><th>Nombres</th><th>Apellidos</th>
                            <th>Rol</th><th>Estado</th><th>Fecha creación</th>
                        </tr>
                    </thead>
                    <tbody>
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