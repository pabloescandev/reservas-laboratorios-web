import { Franjas } from './Franjas';

export function TarjetaDia({
    dia,
    fechaISO,
    franjas,
    agendaDia,
    franjaSenalada,
    onSeleccionarFranja,
}) {
    const esSenaladaEnEsteDia = franjaSenalada?.diaNumero === dia.numero;

    return (
        <article className="tarjeta-dia">
            <header className="encabezado-dia">
                <span className="nombre-dia">{dia.nombre}</span>
                <span className="fecha-dia">{fechaISO}</span>
            </header>

            <Franjas
                diaNumero={dia.numero}
                fechaISO={fechaISO}
                franjas={franjas}
                agendaDia={agendaDia}
                etiquetaSenalada={esSenaladaEnEsteDia ? franjaSenalada.etiqueta : null}
                onSeleccionarFranja={onSeleccionarFranja}
            />
        </article>
    );
}