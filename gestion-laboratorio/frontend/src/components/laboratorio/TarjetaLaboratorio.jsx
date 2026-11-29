import { useNavigate } from 'react-router';
import './TarjetaLaboratorio.css';

const ETIQUETAS_ESTADO = {
  D: 'Disponible',
  M: 'Mantenimiento',
};

export function TarjetaLaboratorio({ laboratorio }) {
  const navigate = useNavigate();

  if (!laboratorio) return null;

  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const esDocente = usuario?.usu_rol === 'D';
  const estadoTexto = ETIQUETAS_ESTADO[laboratorio.lab_estado] || laboratorio.lab_estado;

  function handleClick() {
    if (!esDocente) return;
    navigate('/docente/reservas', {
      state: { labIdSeleccionado: laboratorio.lab_id },
    });
  }

  return (
    <article
      className={`tarjeta-laboratorio ${esDocente ? 'tarjeta-docente-clicable' : ''}`}
      onClick={handleClick}
      role={esDocente ? 'button' : undefined}
      tabIndex={esDocente ? 0 : undefined}
      onKeyDown={(e) => {
        if (esDocente && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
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