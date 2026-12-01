import { useEffect, useState } from 'react';
import './GestionReportes.css';

export function GestionReportes() {
    const [datos, setDatos] = useState({ laboratorios: [], equipos: [] });
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('http://localhost:3001/api/reportes', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Error ${res.status}`))))
            .then(setDatos)
            .catch((err) => setError(err.message));
    }, []);

    return (
        <div className="reportes">
            {error && <p role="alert">{error}</p>}

            <section>
                <h2>Ocupación por laboratorio (número de reservas)</h2>
                <table>
                    <thead><tr><th>Laboratorio</th><th>Reservas</th></tr></thead>
                    <tbody>
                        {datos.laboratorios.map((lab) => (
                            <tr key={lab.lab_id}><td>{lab.lab_nombre}</td><td>{lab.total}</td></tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section>
                <h2>Equipos con más incidencias</h2>
                <table>
                    <thead><tr><th>Equipo</th><th>Laboratorio</th><th>Incidencias</th></tr></thead>
                    <tbody>
                        {datos.equipos.map((eq) => (
                            <tr key={eq.equ_id}><td>{eq.equ_codigo}</td><td>{eq.lab_nombre}</td><td>{eq.total}</td></tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}