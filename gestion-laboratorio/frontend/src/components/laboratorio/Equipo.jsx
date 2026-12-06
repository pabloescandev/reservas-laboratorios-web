import { Link } from 'react-router';
import './Equipo.css';

const ETIQUETAS_ESTADO = {
    O: 'Operativo',
    D: 'Dañado',
    R: 'En reparación',
};

function obtenerClaseEstado(estado) {
    if (estado === 'O') return 'equipo-badge equipo-operativo';
    if (estado === 'D') return 'equipo-badge equipo-danado';
    if (estado === 'R') return 'equipo-badge equipo-reparacion';
    return 'equipo-badge';
}

function obtenerRutaIncidencias() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        return usuario?.usu_rol === 'A' ? '/admin/incidencias' : '/incidencias';
    } catch {
        return '/incidencias';
    }
}

export function Equipo({
    equipo,
    mostrarCodigo = true,
    mostrarTipo = true,
    mostrarEstado = true,
    compacto = true,
    to,
}) {
    if (!equipo) {
        return null;
    }

    const codigo = equipo.equ_codigo ?? equipo.codigo ?? '—';
    const tipo = equipo.equ_tipo ?? equipo.tipo ?? '—';
    const estado = equipo.equ_estado ?? equipo.estado ?? 'O';
    const etiquetaEstado = ETIQUETAS_ESTADO[estado] || estado;
    const destino = to ?? obtenerRutaIncidencias();

    return (
        <Link to={destino} className="equipo-link">
            <article
                className={`equipo-item ${compacto ? 'equipo-item-compacto' : 'equipo-item-completo'}`}
                data-equ-id={equipo.equ_id ?? equipo.id}
            >
                <div className="equipo-datos-principales">
                    {mostrarCodigo && (
                        <span className="equipo-codigo">{codigo}</span>
                    )}
                    {mostrarTipo && (
                        <span className="equipo-tipo">{tipo}</span>
                    )}
                </div>

                {mostrarEstado && (
                    <span className={obtenerClaseEstado(estado)}>
                        {etiquetaEstado}
                    </span>
                )}
            </article>
        </Link>
    );
}