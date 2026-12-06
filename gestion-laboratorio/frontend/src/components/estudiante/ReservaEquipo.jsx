import { ListaReservasEstudiante } from './ListaReservasEstudiante';

export function ReservaEquipo() {
    return (
        <div className="contenedor-estudiante">
            <h1 className="titulo-seccion">Reservar puesto o equipo</h1>
            <ListaReservasEstudiante />
        </div>
    );
}