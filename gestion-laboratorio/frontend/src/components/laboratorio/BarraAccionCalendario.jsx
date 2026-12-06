import { Component } from 'react';
import { FormularioReservas } from '../docente/FormularioReservas';
import './BarraAccionCalendario.css';
import { FormularioReservaEstudiante } from '../estudiante/FormularioReservaEstudiante';
import { FormularioHorario } from '../administrador/FormularioHorario';
// Agreguen aqui los formularios

const CONFIG_ROL = {
    docente: {
        textoAbrir: 'Reservar franja seleccionada',
        textoCerrar: 'Cerrar formulario de reserva',
        tituloPestana: 'Nueva reserva — Docente',
        requiereFranja: true,
    },
    estudiante: {
        textoAbrir: 'Reservar franja seleccionada',
        textoCerrar: 'Cerrar formulario de reserva',
        tituloPestana: 'Nueva reserva — Estudiante',
        requiereFranja: true,
    },
    administrador: {
        textoAbrir: 'Agregar franjas horarias',
        textoCerrar: 'Cerrar gestión de franjas',
        tituloPestana: 'Gestión de franjas — Administrador',
        requiereFranja: false,
    },
};

export class BarraAccionCalendario extends Component {
    constructor(props) {
        super(props);
        this.state = {
            abierta: false,
            modo: 'reservar', // 'reservar' o 'franja'
        };
    }

    componentDidUpdate(prevProps) {
        const { rol, franjaSenalada } = this.props;
        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;

        // Si se está reservando y se deselecciona la franja, cerramos la ventana
        if (
            this.state.abierta &&
            this.state.modo === 'reservar' &&
            config.requiereFranja &&
            prevProps.franjaSenalada &&
            !franjaSenalada
        ) {
            this.setState({ abierta: false });
        }
    }

    togglePestana = () => {
        const { rol = 'docente', franjaSenalada } = this.props;
        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;
        const reservando = this.state.abierta && this.state.modo === 'reservar';
        const bloqueadoPorFranja = !reservando && config.requiereFranja && !franjaSenalada;

        if (bloqueadoPorFranja) {
            return;
        }

        this.setState({
            abierta: !reservando,
            modo: 'reservar',
        });
    };

    abrirNuevaFranja = () => {
        this.setState({ abierta: true, modo: 'franja' });
    };

    cerrarPestana = () => {
        this.setState({ abierta: false });
    };

    manejarExito = (mensaje) => {
        this.props.onCompletarAccion?.(mensaje);
        this.cerrarPestana();
    };

    renderContenidoPorRol() {
        const { rol, laboratorio, franjaSenalada } = this.props;

        if (this.state.modo === 'franja') {
            return (
                <FormularioHorario
                    laboratorios={
                        laboratorio ? [{ id: laboratorio.lab_id, nombre: laboratorio.lab_nombre }] : []
                    }
                    labId={laboratorio?.lab_id}
                    onGuardado={(_idLab, mensaje) => this.manejarExito(mensaje)}
                />
            );
        }

        if (rol === 'docente') {
            return (
                <FormularioReservas
                    laboratorio={laboratorio}
                    franjaSenalada={franjaSenalada}
                    onExito={this.manejarExito}
                />
            );
        }

        if (rol === 'estudiante') {
            return (
                <FormularioReservaEstudiante
                    laboratorio={laboratorio}
                    franjaSenalada={franjaSenalada}
                    onExito={this.manejarExito}
                />
            );
        }

        if (rol === 'administrador') {
            return (
                <p className="texto-secundario">
                    Vista de administrador pendiente de integración de tu compañero.
                </p>
            );
        }

        return null;
    }

    render() {
        const { rol = 'docente', franjaSenalada } = this.props;
        const { abierta, modo } = this.state;

        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;
        const reservando = abierta && modo === 'reservar';
        const bloqueadoPorFranja = !reservando && config.requiereFranja && !franjaSenalada;
        const textoBoton = reservando ? config.textoCerrar : config.textoAbrir;
        const tituloVentana = modo === 'franja' ? 'Nueva franja horaria' : config.tituloPestana;
        const mostrarBotonPrincipal = rol !== 'administrador';

        return (
            <div className="barra-accion-rol">
                <div className="barra-accion-controles">
                    {mostrarBotonPrincipal && (
                        <button
                            type="button"
                            className={`boton-accion-rol ${reservando ? 'boton-accion-activo' : ''}`}
                            disabled={bloqueadoPorFranja}
                            aria-expanded={reservando}
                            onClick={this.togglePestana}
                        >
                            {textoBoton}
                        </button>
                    )}

                    {rol === 'administrador' && (
                        <button type="button" className="boton-accion-rol" onClick={this.abrirNuevaFranja}>
                            Crear nueva franja horaria
                        </button>
                    )}

                    {mostrarBotonPrincipal && bloqueadoPorFranja && (
                        <span className="ayuda-accion-rol">
                            Selecciona una franja libre en el calendario para continuar.
                        </span>
                    )}
                </div>

                {abierta && (
                    <div
                        className="pestana-flotante-backdrop"
                        role="dialog"
                        aria-modal="true"
                        aria-label={tituloVentana}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                this.cerrarPestana();
                            }
                        }}
                    >
                        <div className="pestana-flotante-panel">
                            <div className="pestana-flotante-cabecera">
                                <h3 className="pestana-flotante-titulo">{tituloVentana}</h3>
                                <button
                                    type="button"
                                    className="pestana-flotante-cerrar"
                                    onClick={this.cerrarPestana}
                                    aria-label="Cerrar pestaña flotante"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="pestana-flotante-cuerpo">
                                {this.renderContenidoPorRol()}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }
}