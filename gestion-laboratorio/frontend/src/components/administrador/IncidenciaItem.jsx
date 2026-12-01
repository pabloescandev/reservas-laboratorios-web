import { ESTADOS_INCIDENCIA } from '../shared/EstadosIncidencia';

const CLASES_ESTADO = { A: 'est-pendiente', P: 'est-proceso', R: 'est-atendida' };

export function IncidenciaItem({ incidencia, onCambiarEstado }) {
    function obtenerBadgePrioridad(nivel) {
        if (nivel === 3) return <span className="badge-admin-inc prio-alta">Prioridad Alta (3)</span>;
        if (nivel === 2) return <span className="badge-admin-inc prio-media">Prioridad Media (2)</span>;
        return <span className="badge-admin-inc prio-baja">Prioridad Baja (1)</span>;
    }

    return (
        <article className="tarjeta-item-incidencia">
            <div className="info-incidencia-admin">
                <div className="cabecera-item-inc">
                    <div className="titulo-equipo-inc">
                        <span>#{incidencia.inc_id}</span>
                        <span className="codigo-badge-inc">{incidencia.equ_codigo}</span>
                        <span>— {incidencia.lab_nombre}</span>
                    </div>

                    <div className="grupo-badges-inc">
                        {obtenerBadgePrioridad(incidencia.inc_prioridad)}
                        <span className={`badge-admin-inc ${CLASES_ESTADO[incidencia.inc_estado]}`}>
                            {ESTADOS_INCIDENCIA[incidencia.inc_estado]}
                        </span>
                    </div>
                </div>

                <div className="metadatos-incidencia">
                    <span>
                        <strong>Reportado por:</strong> {incidencia.usu_nombres} {incidencia.usu_apellidos}
                    </span>
                </div>

                <p className="descripcion-inc-texto">
                    <strong>Falla reportada:</strong> {incidencia.inc_descripcion}
                </p>
            </div>

            <div className="accion-incidencia-admin">
                {incidencia.inc_estado === 'A' && (
                    <button type="button" className="boton-marcar-atendida"
                        onClick={() => onCambiarEstado(incidencia.inc_id, 'P')}>
                        Pasar a en proceso
                    </button>
                )}
                {incidencia.inc_estado !== 'R' ? (
                    <button type="button" className="boton-marcar-atendida"
                        onClick={() => onCambiarEstado(incidencia.inc_id, 'R')}>
                        Marcar como resuelta
                    </button>
                ) : (
                    <span className="texto-resuelta">Incidencia resuelta</span>
                )}
            </div>
        </article>
    );
}