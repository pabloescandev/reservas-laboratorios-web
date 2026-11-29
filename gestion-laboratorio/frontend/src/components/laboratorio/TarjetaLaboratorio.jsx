import { useNavigate } from 'react-router';
import './TarjetaLaboratorio.css';


const ETIQUETAS_ESTADO = {
  D: 'Disponible',
  M: 'Mantenimiento',
};

const RUTAS_POR_ROL = {
  A: '/admin/laboratorios',
  D: '/docente/reservas',
  E: '/estudiante/reservas',
};

export function TarjetaLaboratorio({ laboratorio }) {
  const navigate = useNavigate();

  if (!laboratorio) return null;

  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const rutaDestino = RUTAS_POR_ROL[usuario?.usu_rol];
  const esClicable = Boolean(rutaDestino);
  const estadoTexto = ETIQUETAS_ESTADO[laboratorio.lab_estado] || laboratorio.lab_estado;

  function handleClick() {
    if (!rutaDestino) return;
    navigate(rutaDestino, {
      state: { labIdSeleccionado: laboratorio.lab_id },
    });
  }

  return (
    <article
      className={`tarjeta-laboratorio ${esClicable ? 'tarjeta-clicable' : ''}`}
      onClick={handleClick}
      role={esClicable ? 'button' : undefined}
      tabIndex={esClicable ? 0 : undefined}
      onKeyDown={(e) => {
        if (esClicable && (e.key === 'Enter' || e.key === ' ')) {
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