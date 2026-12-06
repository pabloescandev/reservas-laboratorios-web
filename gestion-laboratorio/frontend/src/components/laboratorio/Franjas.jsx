function obtenerClaseFranja({ estado, estaSenalada }) {
    if (estado === 'reservada') {
        return 'franja-item franja-reservada';
    }

    if (estado === 'bloqueada') {
        return 'franja-item franja-bloqueada';
    }

    if (estado === 'sin-atencion') {
        return 'franja-item franja-sin-atencion';
    }

    if (estaSenalada) {
        return 'franja-item franja-libre franja-senalada';
    }

    return 'franja-item franja-libre';
}

export function Franjas({
    diaNumero,
    fechaISO,
    franjas,
    agendaDia,
    etiquetaSenalada,
    onSeleccionarFranja,
}) {
    if (!franjas.length) {
        return (
            <div className="lista-franjas lista-franjas-vacia">
                <span className="franja-vacia-texto">Sin franjas</span>
            </div>
        );
    }

    return (
        <div className="lista-franjas" role="list">
            {franjas.map((franjaInfo) => {
                const datoDia = agendaDia?.[franjaInfo.etiqueta];
                const estado = datoDia?.estado || 'sin-atencion';
                const esLibre = estado === 'libre';
                const estaSenalada = esLibre && etiquetaSenalada === franjaInfo.etiqueta;
                const claseFranja = obtenerClaseFranja({ estado, estaSenalada });

                return (
                    <button
                        key={franjaInfo.etiqueta}
                        type="button"
                        role="listitem"
                        disabled={!esLibre}
                        aria-pressed={estaSenalada}
                        className={claseFranja}
                        onClick={() => {
                            if (!esLibre) return;
                            onSeleccionarFranja({
                                diaNumero,
                                fechaISO,
                                etiqueta: franjaInfo.etiqueta,
                                entrada: franjaInfo.entrada,
                                salida: franjaInfo.salida,
                                horId: datoDia?.horId ?? null,
                            });
                        }}
                    >
                        <span className="franja-hora">{franjaInfo.etiqueta}</span>
                    </button>
                );
            })}
        </div>
    );
}