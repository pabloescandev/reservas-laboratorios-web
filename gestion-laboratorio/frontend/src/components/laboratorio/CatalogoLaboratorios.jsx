import { useState } from 'react';
import { TarjetaLaboratorio } from './TarjetaLaboratorio';
import './CatalogoLaboratorios.css';

const LABORATORIOS_PRUEBA = [
  {
    id: 1,
    imagen: 'Imagen: lab-redes-1.jpg',
    nombre: 'Laboratorio de Redes I',
    capacidad: 'Capacidad: 30 estudiantes',
    estado: 'Disponible',
  },
  {
    id: 2,
    imagen: 'Imagen: lab-electronica-2.jpg',
    nombre: 'Laboratorio de Electrónica Digital',
    capacidad: 'Capacidad: 24 estudiantes',
    estado: 'Mantenimiento',
  },
  {
    id: 3,
    imagen: 'Imagen: lab-software-3.jpg',
    nombre: 'Laboratorio de Ingeniería de Software',
    capacidad: 'Capacidad: 35 estudiantes',
    estado: 'Disponible',
  },
];

export function CatalogoLaboratorios({ laboratorios = LABORATORIOS_PRUEBA }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const laboratoriosFiltrados = laboratorios.filter((lab) => {
    const coincideNombre = lab.nombre
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase());
    if (!coincideNombre) return false;

    if (filtroEstado === 'Todos') return true;

    return lab.estado.toLowerCase() === filtroEstado.toLowerCase();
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

      <section className="catalogo-laboratorios">
        {laboratoriosFiltrados.length > 0 ? (
          laboratoriosFiltrados.map((lab) => (
            <TarjetaLaboratorio key={lab.id} laboratorio={lab} />
          ))
        ) : (
          <p className="mensaje-vacio">No se encontraron laboratorios con ese criterio.</p>
        )}
      </section>
    </div>
  );
}