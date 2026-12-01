import { useEffect, useState } from 'react';
import { listarLaboratorios } from '../../services/laboratorioService';
import { TarjetaLaboratorio } from './TarjetaLaboratorio';
import './CatalogoLaboratorios.css';

export function CatalogoLaboratorios() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  useEffect(() => {
    let activo = true;

    listarLaboratorios()
      .then((datos) => {
        if (!activo) return;
        setLaboratorios(Array.isArray(datos) ? datos : []);
        setError('');
      })
      .catch((err) => {
        if (!activo) return;
        setError(err?.message || 'No se pudieron cargar los laboratorios.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const laboratoriosFiltrados = laboratorios.filter((lab) => {
    const nombre = lab.lab_nombre || '';
    const coincideNombre = nombre
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase());
    if (!coincideNombre) return false;

    if (filtroEstado === 'Todos') return true;
    if (filtroEstado === 'Disponible') return lab.lab_estado === 'D';
    if (filtroEstado === 'Mantenimiento') return lab.lab_estado === 'M';

    return true;
  });

  return (
    <div className="contenedor-catalogo">
      <header className="cabecera-catalogo">
        <input
          type="text"
          className="input-filtro-nombre"
          placeholder="Buscar por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Filtrar laboratorios por nombre"
        />

        <select
          className="select-filtro-estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          aria-label="Filtrar laboratorios por estado"
        >
          <option value="Todos">Todos</option>
          <option value="Mantenimiento">Mantenimiento</option>
          <option value="Disponible">Disponible</option>
        </select>
      </header>

      {error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}

      <section className="catalogo-laboratorios">
        {cargando ? (
          <p className="mensaje-vacio">Cargando laboratorios...</p>
        ) : laboratoriosFiltrados.length > 0 ? (
          laboratoriosFiltrados.map((lab) => (
            <TarjetaLaboratorio key={lab.lab_id} laboratorio={lab} />
          ))
        ) : (
          <p className="mensaje-vacio">No se encontraron laboratorios con ese criterio.</p>
        )}
      </section>
    </div>
  );
}