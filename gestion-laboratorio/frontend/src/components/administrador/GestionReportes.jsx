import { useEffect, useState } from 'react';
import './GestionReportes.css';

export function GestionReportes() {
    const [datos, setDatos] = useState({ laboratorios: [], equipos: [] });
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        document.title = 'Reportes - Gestión de laboratorios';

        fetch('http://localhost:3001/api/reportes', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Error ${res.status}`))))
            .then(setDatos)
            .catch((err) => setError(`No se cargaron los reportes: ${err.message}`))
            .finally(() => setCargando(false));
    }, []);

    return (
        <div className="reportes" aria-busy={cargando}>
            <h1 className="solo-lectores">Reportes</h1>

            {/* Región siempre presente, para que el lector anuncie el error al aparecer */}
            <div role="alert">{error && <p>{error}</p>}</div>

            <section aria-labelledby="titulo-ocupacion">
                <h2 id="titulo-ocupacion">Ocupación por laboratorio (número de reservas)</h2>
                <table>
                    <caption className="solo-lectores">
                        Número de reservas aprobadas y finalizadas por laboratorio, de mayor a menor
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">Laboratorio</th>
                            <th scope="col">Reservas</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!cargando && datos.laboratorios.length === 0 && (
                            <tr><td colSpan={2}>No hay laboratorios para mostrar.</td></tr>
                        )}
                        {datos.laboratorios.map((lab) => (
                            <tr key={lab.lab_id}>
                                <th scope="row">{lab.lab_nombre}</th>
                                <td>{lab.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section aria-labelledby="titulo-incidencias">
                <h2 id="titulo-incidencias">Equipos con más incidencias</h2>
                <table>
                    <caption className="solo-lectores">
                        Los 10 equipos con más incidencias reportadas, de mayor a menor
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">Equipo</th>
                            <th scope="col">Laboratorio</th>
                            <th scope="col">Incidencias</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!cargando && datos.equipos.length === 0 && (
                            <tr><td colSpan={3}>Aún no hay incidencias reportadas.</td></tr>
                        )}
                        {datos.equipos.map((eq) => (
                            <tr key={eq.equ_id}>
                                <th scope="row">{eq.equ_codigo}</th>
                                <td>{eq.lab_nombre}</td>
                                <td>{eq.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}