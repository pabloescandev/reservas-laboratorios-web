import './PanelLateralLaboratorio.css';

export function PanelLateralLaboratorio({
    laboratorio,
    franjaSenalada,
    abierto,
    onToggleAbrir,
}) {
    if (!laboratorio) {
        return null;
    }

    const nombre = laboratorio.lab_nombre || 'Laboratorio';
    const fotoUrl = laboratorio.lab_foto_url || '';
    const aforo = laboratorio.lab_aforo ?? '—';
    const activo = laboratorio.lab_activo;
    const estadoTexto =
        activo === false || activo === 'I' || activo === 0 ? 'Inactivo' : 'Disponible';

    return (
        <aside
            className={`panel-lateral-fijo ${abierto ? 'panel-abierto' : 'panel-colapsado'}`}
            aria-label="Detalles del laboratorio"
            data-lab-id={laboratorio.lab_id}
        >
            <div className="panel-lateral-barra">
                {abierto && (
                    <span className="panel-lateral-titulo">Detalle del laboratorio</span>
                )}
                <button
                    type="button"
                    className="panel-btn-toggle"
                    onClick={onToggleAbrir}
                    aria-expanded={abierto}
                    aria-label={abierto ? 'Contraer panel lateral' : 'Desplegar panel lateral'}
                >
                    {abierto ? '→' : '←'}
                </button>
            </div>

            {abierto && (
                <div className="panel-lateral-contenido">
                    <article className="cabecera-laboratorio-panel">
                        {fotoUrl ? (
                            <img
                                src={fotoUrl}
                                alt={`Foto de ${nombre}`}
                                className="imagen-laboratorio"
                            />
                        ) : (
                            <div className="sin-imagen-laboratorio">Sin imagen</div>
                        )}

                        <h3 className="nombre-laboratorio-panel">{nombre}</h3>
                        <p className="dato-laboratorio-panel">
                            Capacidad: {aforo} estudiantes
                        </p>
                        <p className="dato-laboratorio-panel">
                            Estado: {estadoTexto}
                        </p>
                    </article>

                    <div className="resumen-franja-senalada">
                        <span className="etiqueta-resumen-franja">Franja señalada</span>
                        {franjaSenalada ? (
                            <p className="texto-resumen-franja">
                                {franjaSenalada.fechaISO} · {franjaSenalada.etiqueta}
                            </p>
                        ) : (
                            <p className="texto-resumen-vacio">
                                Selecciona una franja libre en el calendario.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </aside>
    );
}