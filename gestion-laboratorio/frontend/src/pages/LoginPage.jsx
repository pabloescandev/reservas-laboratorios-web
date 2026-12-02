import { useEffect, useRef, useState } from 'react';
import './LoginPage.css';
import { useNavigate } from 'react-router';

export function LoginPage() {
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);
    const navigate = useNavigate();
    const campoCorreo = useRef(null);

    useEffect(() => {
        document.title = 'Iniciar sesión - Gestión de laboratorios';
    }, []);

    async function handleLogin(e) {
        e.preventDefault();
        const datos = new FormData(e.target);
        setMensaje('');
        setCargando(true);

        try {
            const res = await fetch('http://localhost:3001/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    correo: datos.get('correo'),
                    password: datos.get('contrasena'),
                }),
            });
            const respuesta = await res.json();

            if (!res.ok) {
                setMensaje(respuesta.error);
                campoCorreo.current?.focus();
                return;
            }

            localStorage.setItem('token', respuesta.token);
            localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
            navigate('/inicio');
        } catch (err) {
            console.error(err);
            setMensaje('No se pudo conectar con el servidor');
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="login-contenedor">
            <form className="login-tarjeta" onSubmit={handleLogin} aria-busy={cargando}>
                <h1>Gestión de Laboratorios</h1>

                <label htmlFor="correo">Correo</label>
                <input
                    ref={campoCorreo}
                    id="correo"
                    name="correo"
                    type="email"
                    autoComplete="username"
                    aria-describedby={mensaje ? 'login-error' : undefined}
                    aria-invalid={mensaje ? true : undefined}
                    required
                />

                <label htmlFor="contrasena">Contraseña</label>
                <input
                    id="contrasena"
                    name="contrasena"
                    type="password"
                    autoComplete="current-password"
                    aria-describedby={mensaje ? 'login-error' : undefined}
                    aria-invalid={mensaje ? true : undefined}
                    required
                />

                <button type="submit" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                </button>

                {/* El contenedor siempre existe, para que el lector anuncie el error al aparecer */}
                <div role="alert">
                    {mensaje && <p id="login-error">{mensaje}</p>}
                </div>
            </form>
        </main>
    );
}