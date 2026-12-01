const horarioRepository = require("../repositories/horario.repository");

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

async function listarHorarios() {
    return await horarioRepository.findAll();
}

async function obtenerHorarioPorId(id) {
    const horario = await horarioRepository.findById(id);
    if (!horario) {
        throw crearError("Franja horaria no encontrada", 404);
    }
    return horario;
}

async function listarHorariosPorLaboratorio(labId) {
    if (!labId) {
        throw crearError("El ID del laboratorio es requerido", 400);
    }
    return await horarioRepository.findByLabId(labId);
}

const horarioRepository = require("../repositories/horario.repository");
const laboratorioRepository = require("../repositories/laboratorio.repository");

const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

async function crearHorario({ labId, diaSemana, entrada, salida }) {
    const idLab = Number(labId);
    const dia = Number(diaSemana);
    const horaEntrada = String(entrada || "").trim();
    const horaSalida = String(salida || "").trim();

    if (!Number.isInteger(idLab) || idLab <= 0) {
        throw crearError("El ID del laboratorio es inválido", 400);
    }
    if (!Number.isInteger(dia) || dia < 1 || dia > 7) {
        throw crearError("El día de la semana debe ser un número entre 1 y 7", 400);
    }
    if (!FORMATO_HORA.test(horaEntrada) || !FORMATO_HORA.test(horaSalida)) {
        throw crearError("Las horas deben tener el formato HH:MM", 400);
    }
    if (horaEntrada >= horaSalida) {
        throw crearError("La hora de salida debe ser mayor que la hora de entrada", 400);
    }

    const laboratorio = await laboratorioRepository.findById(idLab);
    if (!laboratorio) {
        throw crearError("El laboratorio no existe", 404);
    }

    const cruces = await horarioRepository.findOverlapping({
        labId: idLab,
        diaSemana: dia,
        entrada: horaEntrada,
        salida: horaSalida,
    });
    if (cruces.length > 0) {
        throw crearError("La franja horaria se solapa con otra ya registrada en ese laboratorio y día", 409);
    }

    try {
        const nuevoId = await horarioRepository.create({
            labId: idLab,
            diaSemana: dia,
            entrada: horaEntrada,
            salida: horaSalida,
        });
        return await horarioRepository.findById(nuevoId);
    } catch (err) {
        if (String(err.message).includes("SQLITE_CONSTRAINT")) {
            throw crearError("No se pudo registrar la franja: verifique los datos y el laboratorio", 400);
        }
        throw err;
    }
}

module.exports = {
    listarHorarios,
    obtenerHorarioPorId,
    listarHorariosPorLaboratorio,
    crearHorario
};