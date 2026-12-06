import { Component } from 'react';
import { FormularioReservas } from '../docente/FormularioReservas';
import './BarraAccionCalendario.css';
import { FormularioReservaEstudiante } from '../estudiante/FormularioReservaEstudiante';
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
        };
    }

    componentDidUpdate(prevProps) {
        const { rol, franjaSenalada } = this.props;
        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;

        // Si el rol requiere franja y se deselecciona mientras está abierta, la cerramos
        if (this.state.abierta && config.requiereFranja && prevProps.franjaSenalada && !franjaSenalada) {
            this.setState({ abierta: false });
        }
    }

    togglePestana = () => {
        const { rol = 'docente', franjaSenalada } = this.props;
        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;
        const bloqueadoPorFranja = !this.state.abierta && config.requiereFranja && !franjaSenalada;

        if (bloqueadoPorFranja) {
            return;
        }

        this.setState((prevState) => ({
            abierta: !prevState.abierta,
        }));
    };

    cerrarPestana = () => {
        this.setState({ abierta: false });
    };

    manejarExito = () => {
        this.props.onCompletarAccion?.();
        this.cerrarPestana();
    };

    renderContenidoPorRol() {
        const { rol, laboratorio, franjaSenalada } = this.props;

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
        const { abierta } = this.state;

        const config = CONFIG_ROL[rol] || CONFIG_ROL.docente;
        const bloqueadoPorFranja = !abierta && config.requiereFranja && !franjaSenalada;
        const textoBoton = abierta ? config.textoCerrar : config.textoAbrir;

        return (
            <div className="barra-accion-rol">
                <div className="barra-accion-controles">
                    <button
                        type="button"
                        className={`boton-accion-rol ${abierta ? 'boton-accion-activo' : ''}`}
                        disabled={bloqueadoPorFranja}
                        aria-expanded={abierta}
                        onClick={this.togglePestana}
                    >
                        {textoBoton}
                    </button>

                    {bloqueadoPorFranja && (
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
                        aria-label={config.tituloPestana}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                this.cerrarPestana();
                            }
                        }}
                    >
                        <div className="pestana-flotante-panel">
                            <div className="pestana-flotante-cabecera">
                                <h3 className="pestana-flotante-titulo">{config.tituloPestana}</h3>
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