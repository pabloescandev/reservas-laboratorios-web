const notificacionRepository = require("../repositories/notificacion.repository");

async function listarMisNotificaciones(usuId) {
    return await notificacionRepository.findByUsuario(usuId);
}

async function marcarLeida(id, usuId) {
    const resultado = await notificacionRepository.marcarLeida(id, usuId);
    if (resultado.changes === 0) {
        const err = new Error("Notificación no encontrada");
        err.status = 404;
        throw err;
    }
}

module.exports = { listarMisNotificaciones, marcarLeida };