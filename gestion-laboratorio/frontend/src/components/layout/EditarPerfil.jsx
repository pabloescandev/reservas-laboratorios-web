import './EditarPerfil.css';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const API = 'http://localhost:3001/api';
const ROLES = { A: 'Administrador', D: 'Docente', E: 'Estudiante' };

// Mismo patrón que el backend: al menos 3 letras, sin números
const PATRON_NOMBRE = '[A-Za-zÁÉÍÓÚáéíóúÑñÜü\\s]{3,}';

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

// Ventana para que el usuario de la sesión edite su propio perfil (#25)
export function EditarPerfil({ abierto, onCerrar, onGuardado }) {
    const dialogo = useRef(null);
    const [perfil, setPerfil] = useState(null);
    const [exito, setExito] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Abre o cierra el <dialog> nativo según la prop "abierto" y carga los datos al abrir
    useEffect(() => {
        const ventana = dialogo.current;
        if (!ventana) return;

        if (!abierto) {
            if (ventana.open) ventana.close();
            return;
        }

        // showModal() bloquea el resto de la página, mantiene el foco dentro y cierra con Esc
        if (!ventana.open) ventana.showModal();

        let vigente = true;
        pedir('/perfil')
            .then((u) => {
                if (!vigente) return;
                setPerfil(u);
                setExito('');
                setError('');
            })
            .catch((err) => {
                if (vigente) setError(`No se cargó tu perfil: ${err.message}`);
            });
        return () => {
            vigente = false;
        };
    }, [abierto]);

    // Al cerrar se borra el perfil: al volver a abrir, los campos se crean de nuevo con los datos guardados
    // (sin esto quedaría lo que se escribió y no se guardó)
    function cerrar() {
        setPerfil(null);
        setExito('');
        setError('');
        onCerrar();
    }

    async function handleGuardar(e) {
        e.preventDefault();
        const formulario = e.target;
        const datos = Object.fromEntries(new FormData(formulario));
        setExito('');
        setError('');

        if (datos.passwordNueva !== datos.confirmarPassword) {
            setError('La nueva contraseña y su confirmación no coinciden');
            return;
        }

        setEnviando(true);
        try {
            // Solo se envían los campos que el backend permite; nunca rol ni estado
            const actualizado = await pedir('/perfil', {
                method: 'PUT',
                body: JSON.stringify({
                    nombres: datos.nombres,
                    apellidos: datos.apellidos,
                    passwordActual: datos.passwordActual || undefined,
                    passwordNueva: datos.passwordNueva || undefined,
                }),
            });
            setPerfil(actualizado);
            // Se limpian solo las contraseñas; los nombres quedan con lo guardado
            formulario.passwordActual.value = '';
            formulario.passwordNueva.value = '';
            formulario.confirmarPassword.value = '';
            setExito(datos.passwordNueva ? 'Perfil y contraseña actualizados' : 'Perfil actualizado');
            onGuardado?.(actualizado);
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <dialog
            ref={dialogo}
            className="ventana-perfil"
            aria-labelledby="titulo-perfil"
            // Se dispara al cerrar con Esc o con dialog.close(): avisa al padre
            onClose={cerrar}
        >
            <form className="formulario-perfil" onSubmit={handleGuardar} aria-busy={enviando}>
                <div className="encabezado-perfil">
                    <h2 id="titulo-perfil">Mi perfil</h2>
                    <button
                        type="button"
                        className="boton-cerrar-perfil"
                        onClick={cerrar}
                        aria-label="Cerrar mi perfil"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                {!perfil && !error && <p className="texto-perfil">Cargando tu perfil...</p>}

                {perfil && (
                    <>
                        <dl className="datos-fijos-perfil">
                            <div>
                                <dt>Correo</dt>
                                <dd>{perfil.usu_correo}</dd>
                            </div>
                            <div>
                                <dt>Rol</dt>
                                <dd>{ROLES[perfil.usu_rol]}</dd>
                            </div>
                        </dl>
                        <p className="texto-perfil">
                            El correo y el rol solo los puede cambiar un administrador.
                        </p>

                        <div className="campo-perfil">
                            <label htmlFor="perfil-nombres">Nombres <span aria-hidden="true">*</span></label>
                            <input
                                id="perfil-nombres"
                                name="nombres"
                                type="text"
                                defaultValue={perfil.usu_nombres}
                                pattern={PATRON_NOMBRE}
                                title="Ingresa al menos 3 letras (sin números)"
                                autoComplete="given-name"
                                // Al terminar de cargar, el foco va directo al primer campo editable
                                autoFocus
                                required
                            />
                        </div>

                        <div className="campo-perfil">
                            <label htmlFor="perfil-apellidos">Apellidos <span aria-hidden="true">*</span></label>
                            <input
                                id="perfil-apellidos"
                                name="apellidos"
                                type="text"
                                defaultValue={perfil.usu_apellidos}
                                pattern={PATRON_NOMBRE}
                                title="Ingresa al menos 3 letras (sin números)"
                                autoComplete="family-name"
                                required
                            />
                        </div>

                        <fieldset className="grupo-password-perfil">
                            <legend>Cambiar contraseña (opcional)</legend>
                            <p className="texto-perfil" id="ayuda-password-perfil">
                                Déjalo vacío para mantener tu contraseña actual.
                            </p>

                            <div className="campo-perfil">
                                <label htmlFor="perfil-password-actual">Contraseña actual</label>
                                <input
                                    id="perfil-password-actual"
                                    name="passwordActual"
                                    type="password"
                                    autoComplete="current-password"
                                    aria-describedby="ayuda-password-perfil"
                                />
                            </div>

                            <div className="campo-perfil">
                                <label htmlFor="perfil-password-nueva">Nueva contraseña</label>
                                <input
                                    id="perfil-password-nueva"
                                    name="passwordNueva"
                                    type="password"
                                    minLength={3}
                                    autoComplete="new-password"
                                />
                            </div>

                            <div className="campo-perfil">
                                <label htmlFor="perfil-password-confirmar">Confirmar nueva contraseña</label>
                                <input
                                    id="perfil-password-confirmar"
                                    name="confirmarPassword"
                                    type="password"
                                    minLength={3}
                                    autoComplete="new-password"
                                />
                            </div>
                        </fieldset>

                        <button type="submit" className="boton-guardar-perfil" disabled={enviando}>
                            {enviando ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </>
                )}

                <div role="status">{exito && <p className="mensaje-exito-perfil">{exito}</p>}</div>
                <div role="alert">{error && <p className="mensaje-error-perfil">{error}</p>}</div>
            </form>
        </dialog>
    );
}
