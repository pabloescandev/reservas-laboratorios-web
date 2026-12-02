const bloqueoService = require("../services/bloqueo.service");

function manejarError(res, err) {
    if (err && err.status) {
        return res.status(err.status).json({ error: err.message });
    }
    console.error("Error inesperado en bloqueo.controller:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
}

function aNumero(valor) {
    return valor === undefined || valor === null || valor === "" ? undefined : Number(valor);
}

async function listarBloqueos(req, res) {
    try {
        const { labId } = req.query;
        const bloqueos = await bloqueoService.listarBloqueos({
            labId: aNumero(labId),
        });
        return res.status(200).json(bloqueos);
    } catch (err) {
        return manejarError(res, err);
    }
}

async function crearBloqueo(req, res) {
    try {
        const {
            tipo,
            blo_tipo,
            motivo,
            blo_motivo,
            fechaInicio,
            blo_fecha_inicio,
            fechaFin,
            blo_fecha_fin,
            diaSemana,
            blo_dia_semana,
            horaInicio,
            blo_hora_inicio,
            horaFin,
            blo_hora_fin,
            labId,
            lab_id,
        } = req.body || {};

        const bloqueo = await bloqueoService.crearBloqueo({
            tipo: tipo ?? blo_tipo,
            motivo: motivo ?? blo_motivo,
            fechaInicio: fechaInicio ?? blo_fecha_inicio,
            fechaFin: fechaFin ?? blo_fecha_fin,
            diaSemana: diaSemana ?? blo_dia_semana,
            horaInicio: horaInicio ?? blo_hora_inicio,
            horaFin: horaFin ?? blo_hora_fin,
            labId: labId ?? lab_id,
        });

        return res.status(201).json(bloqueo);
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = {
    listarBloqueos,
    crearBloqueo,
};