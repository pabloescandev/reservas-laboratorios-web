import './TarjetaLaboratorio.css';

const ETIQUETAS_ESTADO = {
  D: 'Disponible',
  M: 'Mantenimiento',
};

export function TarjetaLaboratorio({ laboratorio }) {
  if (!laboratorio) return null;

  const estadoTexto = ETIQUETAS_ESTADO[laboratorio.lab_estado] || laboratorio.lab_estado;

  return (
    <article className="tarjeta-laboratorio">
      {laboratorio.lab_foto_url ? (
        <img 
        src={laboratorio.lab_foto_url}
        alt={`Foto de ${laboratorio.lab_nombre}`}
        className="imagen-laboratorio"
        />
      ) : (
        <div className="sin-imagen-laboratorio">Sin imagen</div>
      )} 
      
      <h3>{laboratorio.lab_nombre}</h3>
      <p>Capacidad: {laboratorio.lab_aforo} estudiantes</p>
      <p>Estado: {estadoTexto}</p>
    </article>
  );
}