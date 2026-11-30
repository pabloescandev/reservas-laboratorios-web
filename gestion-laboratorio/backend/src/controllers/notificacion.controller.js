const notificacionService = require("../services/notificacion.service");

function manejarError(res, err) {
    if (err && err.status) return res.status(err.status).json({ error: err.message });
    console.error("Error inesperado en notificacion.controller:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
}

async function listarMisNotificaciones(req, res) {
    try {
        return res.status(200).json(await notificacionService.listarMisNotificaciones(req.user.sub));
    } catch (err) {
        return manejarError(res, err);
    }
}

async function marcarLeida(req, res) {
    try {
        await notificacionService.marcarLeida(req.params.id, req.user.sub);
        return res.status(204).end();
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = { listarMisNotificaciones, marcarLeida };