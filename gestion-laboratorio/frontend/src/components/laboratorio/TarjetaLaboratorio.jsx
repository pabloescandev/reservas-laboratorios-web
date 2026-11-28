const LABORATORIO_POR_DEFECTO = {
  imagen: 'Imagen: laboratorio-general.jpg',
  nombre: 'Laboratorio General',
  capacidad: 'Capacidad: 25 estudiantes',
  estado: 'Disponible',
  detalles: 'Equipamiento estándar de laboratorio.',
};

export function TarjetaLaboratorio({
  laboratorio = LABORATORIO_POR_DEFECTO,
  mostrarDetalles = false,
}) {
  return (
    <article className="tarjeta-laboratorio">
      <p>{laboratorio.imagen}</p>
      <h3>{laboratorio.nombre}</h3>
      <p>{laboratorio.capacidad}</p>
      <p>Estado: {laboratorio.estado}</p>
      {mostrarDetalles && <p className="texto-detalles">Detalles: {laboratorio.detalles}</p>}
    </article>
  );
}