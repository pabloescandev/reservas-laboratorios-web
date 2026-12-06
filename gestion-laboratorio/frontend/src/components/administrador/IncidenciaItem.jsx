import { ESTADOS_INCIDENCIA } from '../shared/estadosIncidencia';

const CLASES_ESTADO = { A: 'est-pendiente', P: 'est-proceso', R: 'est-atendida' };
const PRIORIDADES = { 1: 'Baja', 2: 'Media', 3: 'Alta' };

export function IncidenciaItem({ incidencia, onCambiarEstado }) {
    const idTitulo = `incidencia-${incidencia.inc_id}`;

    function obtenerBadgePrioridad(nivel) {
        const clase = nivel === 3 ? 'prio-alta' : nivel === 2 ? 'prio-media' : 'prio-baja';
        return (
            <span className={`badge-admin-inc ${clase}`}>
                Prioridad {PRIORIDADES[nivel] ?? 'Baja'} ({nivel})
            </span>
        );
    }

    return (
        <article className="tarjeta-item-incidencia" aria-labelledby={idTitulo}>
            <div className="info-incidencia-admin">
                <div className="cabecera-item-inc">
                    <h3 id={idTitulo} className="titulo-equipo-inc">
                        <span>#{incidencia.inc_id}</span>
                        <span className="codigo-badge-inc">{incidencia.equ_codigo}</span>
                        <span>— {incidencia.lab_nombre}</span>
                    </h3>

                    <div className="grupo-badges-inc">
                        {obtenerBadgePrioridad(incidencia.inc_prioridad)}
                        <span className={`badge-admin-inc ${CLASES_ESTADO[incidencia.inc_estado]}`}>
                            <span className="solo-lectores">Estado: </span>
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
                    <button
                        type="button"
                        className="boton-marcar-atendida"
                        onClick={() => onCambiarEstado(incidencia.inc_id, 'P')}
                    >
                        Pasar a en proceso
                        <span className="solo-lectores"> la incidencia {incidencia.inc_id}</span>
                    </button>
                )}
                {incidencia.inc_estado !== 'R' ? (
                    <button
                        type="button"
                        className="boton-marcar-atendida"
                        onClick={() => onCambiarEstado(incidencia.inc_id, 'R')}
                    >
                        Marcar como resuelta
                        <span className="solo-lectores"> la incidencia {incidencia.inc_id}</span>
                    </button>
                ) : (
                    <span className="texto-resuelta">Incidencia resuelta</span>
                )}
            </div>
        </article>
    );
}