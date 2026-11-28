import { TarjetaLaboratorio } from './TarjetaLaboratorio';
import './CatalogoLaboratorios.css';

const LABORATORIOS_PRUEBA = [
  {
    id: 1,
    imagen: 'Imagen: lab-redes-1.jpg',
    nombre: 'Laboratorio de Redes I',
    capacidad: 'Capacidad: 30 estudiantes',
    estado: 'Estado: Disponible',
  },
  {
    id: 2,
    imagen: 'Imagen: lab-electronica-2.jpg',
    nombre: 'Laboratorio de Electrónica Digital',
    capacidad: 'Capacidad: 24 estudiantes',
    estado: 'Estado: En mantenimiento',
  },
  {
    id: 3,
    imagen: 'Imagen: lab-software-3.jpg',
    nombre: 'Laboratorio de Ingeniería de Software',
    capacidad: 'Capacidad: 35 estudiantes',
    estado: 'Estado: Disponible',
  },
];

export function CatalogoLaboratorios({ laboratorios = LABORATORIOS_PRUEBA }) {
  return (
    <section className="catalogo-laboratorios">
      {laboratorios.map((lab) => (
        <TarjetaLaboratorio key={lab.id} laboratorio={lab} />
      ))}
    </section>
  );
}