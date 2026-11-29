const ETIQUETAS_ESTADO = {
  D: 'Disponible',
  M: 'Mantenimiento',
};

export function TarjetaLaboratorio({ laboratorio }) {
  if (!laboratorio) return null;

  const estadoTexto = ETIQUETAS_ESTADO[laboratorio.lab_estado] || laboratorio.lab_estado;

  return (
    <article className="tarjeta-laboratorio">
      <p>Imagen: {laboratorio.lab_foto_url || 'Sin imagen'}</p>
      <h3>{laboratorio.lab_nombre}</h3>
      <p>Capacidad: {laboratorio.lab_aforo} estudiantes</p>
      <p>Estado: {estadoTexto}</p>
    </article>
  );
}