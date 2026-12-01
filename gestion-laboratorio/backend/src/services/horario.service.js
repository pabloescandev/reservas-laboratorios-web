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

module.exports = {
    listarHorarios,
    obtenerHorarioPorId,
    listarHorariosPorLaboratorio,
};