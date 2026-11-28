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
    detalles: 'Racks Cisco, switches gestionables, cableado UTP Cat6 y analizador de red.',
  },
  {
    id: 2,
    imagen: 'Imagen: lab-electronica-2.jpg',
    nombre: 'Laboratorio de Electrónica Digital',
    capacidad: 'Capacidad: 24 estudiantes',
    estado: 'Mantenimiento',
    detalles: 'Osciloscopios digitales, fuentes de alimentación reguladas y estaciones de soldadura.',
  },
  {
    id: 3,
    imagen: 'Imagen: lab-software-3.jpg',
    nombre: 'Laboratorio de Ingeniería de Software',
    capacidad: 'Capacidad: 35 estudiantes',
    estado: 'Disponible',
    detalles: 'Estaciones de trabajo con doble monitor, entornos Linux/Windows y red gigabit.',
  },
];

export function CatalogoLaboratorios({ laboratorios = LABORATORIOS_PRUEBA }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todos');

  const laboratoriosFiltrados = laboratorios.filter((lab) => {
    const coincideNombre = lab.nombre.toLowerCase().includes(busqueda.trim().toLowerCase());
    if (!coincideNombre) return false;

    if (filtro === 'Mantenimiento') {
      return lab.estado.toLowerCase().includes('mantenimiento');
    }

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
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          aria-label="Filtrar o ver opciones del catálogo"
        >
          <option value="Todos">Todos</option>
          <option value="Mantenimiento">Mantenimiento</option>
          <option value="Detalles">Detalles</option>
        </select>
      </header>

      <section className="catalogo-laboratorios">
        {laboratoriosFiltrados.length > 0 ? (
          laboratoriosFiltrados.map((lab) => (
            <TarjetaLaboratorio
              key={lab.id}
              laboratorio={lab}
              mostrarDetalles={filtro === 'Detalles'}
            />
          ))
        ) : (
          <p className="mensaje-vacio">No se encontraron laboratorios con ese criterio.</p>
        )}
      </section>
    </div>
  );
}