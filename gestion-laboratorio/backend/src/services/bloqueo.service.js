const bloqueoRepository = require("../repositories/bloqueo.repository");
const laboratorioRepository = require("../repositories/laboratorio.repository");

const TIPOS_VALIDOS = ["C", "M", "F"];
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

function esFechaCalendarioValida(fecha) {
    if (!FORMATO_FECHA.test(fecha || "")) return false;
    const [anio, mes, dia] = fecha.split("-").map(Number);
    const fechaReal = new Date(anio, mes - 1, dia);
    return (
        fechaReal.getFullYear() === anio &&
        fechaReal.getMonth() === mes - 1 &&
        fechaReal.getDate() === dia
    );
}

async function listarBloqueos({ labId } = {}) {
    if (labId !== undefined && labId !== null && labId !== "") {
        const idLab = Number(labId);
        if (!Number.isInteger(idLab) || idLab <= 0) {
            throw crearError("El ID del laboratorio es inválido", 400);
        }
        return await bloqueoRepository.findAll({ labId: idLab });
    }
    return await bloqueoRepository.findAll();
}

async function crearBloqueo({
    tipo,
    motivo,
    fechaInicio,
    fechaFin,
    diaSemana,
    horaInicio,
    horaFin,
    labId,
}) {
    const tipoLimpio = String(tipo || "").trim().toUpperCase();
    const motivoLimpio = motivo !== undefined && motivo !== null && String(motivo).trim() !== ""
        ? String(motivo).trim()
        : null;
    const inicioFecha = String(fechaInicio || "").trim();
    const finFecha = String(fechaFin || "").trim();

    if (!TIPOS_VALIDOS.includes(tipoLimpio)) {
        throw crearError("Tipo de bloqueo inválido. Use C, M o F", 400);
    }
    if (!esFechaCalendarioValida(inicioFecha) || !esFechaCalendarioValida(finFecha)) {
        throw crearError("Las fechas deben tener el formato YYYY-MM-DD y ser válidas", 400);
    }
    if (finFecha < inicioFecha) {
        throw crearError("La fecha fin debe ser mayor o igual a la fecha inicio", 400);
    }

    let diaLimpio = null;
    if (diaSemana !== undefined && diaSemana !== null && diaSemana !== "") {
        const diaNum = Number(diaSemana);
        if (!Number.isInteger(diaNum) || diaNum < 1 || diaNum > 7) {
            throw crearError("El día de la semana debe ser un número entre 1 y 7", 400);
        }
        diaLimpio = diaNum;
    }

    const inicioHora = horaInicio !== undefined && horaInicio !== null && String(horaInicio).trim() !== ""
        ? String(horaInicio).trim()
        : null;
    const finHora = horaFin !== undefined && horaFin !== null && String(horaFin).trim() !== ""
        ? String(horaFin).trim()
        : null;

    if ((inicioHora === null) !== (finHora === null)) {
        throw crearError("Debe indicar tanto la hora de inicio como la hora de fin, o dejar ambas vacías", 400);
    }
    if (inicioHora !== null && finHora !== null) {
        if (!FORMATO_HORA.test(inicioHora) || !FORMATO_HORA.test(finHora)) {
            throw crearError("Las horas deben tener el formato HH:MM", 400);
        }
        if (finHora <= inicioHora) {
            throw crearError("La hora de fin debe ser mayor que la hora de inicio", 400);
        }
    }

    let idLabLimpio = null;
    if (labId !== undefined && labId !== null && labId !== "") {
        const labNum = Number(labId);
        if (!Number.isInteger(labNum) || labNum <= 0) {
            throw crearError("El ID del laboratorio es inválido", 400);
        }
        const laboratorio = await laboratorioRepository.findById(labNum);
        if (!laboratorio) {
            throw crearError("El laboratorio no existe", 404);
        }
        idLabLimpio = labNum;
    }

    try {
        const nuevoId = await bloqueoRepository.create({
            tipo: tipoLimpio,
            motivo: motivoLimpio,
            fechaInicio: inicioFecha,
            fechaFin: finFecha,
            diaSemana: diaLimpio,
            horaInicio: inicioHora,
            horaFin: finHora,
            labId: idLabLimpio,
        });
        return await bloqueoRepository.findById(nuevoId);
    } catch (err) {
        if (String(err.message).includes("SQLITE_CONSTRAINT")) {
            throw crearError("No se pudo registrar el bloqueo: verifique las restricciones de los datos", 400);
        }
        throw err;
    }
}

module.exports = {
    listarBloqueos,
    crearBloqueo,
};