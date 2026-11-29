import { useState } from 'react';
import './LoginPage.css';
import { useNavigate } from 'react-router';

export function LoginPage() {
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);
    const navigate = useNavigate();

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
        <div className="login-contenedor">
            <form className="login-tarjeta" onSubmit={handleLogin}>
                <h1>Gestión de Laboratorios</h1>

                <label htmlFor="correo">Correo</label>
                <input id="correo" name="correo" type="email" autoComplete="username" required />

                <label htmlFor="contrasena">Contraseña</label>
                <input id="contrasena" name="contrasena" type="password" autoComplete="current-password" required />

                <button type="submit" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                </button>

                {mensaje && <p role="status">{mensaje}</p>}
            </form>
        </div>
    );
}