const incidenciaService = require("../services/incidencia.service");

function manejarError(res, err) {
    if (err && err.status) {
        return res.status(err.status).json({ error: err.message });
    }
    console.error("Error inesperado en incidencia.controller:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
}

async function crearIncidencia(req, res) {
    try {
        // El usuario sale del token, no de lo que envía el frontend
        const incidencia = await incidenciaService.crearIncidencia(req.body || {}, req.user.sub);
        return res.status(201).json(incidencia);
    } catch (err) {
        return manejarError(res, err);
    }
}

async function listarIncidencias(req, res) {
    try {
        return res.status(200).json(await incidenciaService.listarIncidencias());
    } catch (err) {
        return manejarError(res, err);
    }
}

async function listarMisIncidencias(req, res) {
    try {
        return res.status(200).json(await incidenciaService.listarMisIncidencias(req.user.sub));
    } catch (err) {
        return manejarError(res, err);
    }
}

async function cambiarEstado(req, res) {
    try {
        const { estado } = req.body || {};
        return res.status(200).json(await incidenciaService.cambiarEstado(req.params.id, estado));
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = {
    crearIncidencia,
    listarIncidencias,
    listarMisIncidencias,
    cambiarEstado,
};