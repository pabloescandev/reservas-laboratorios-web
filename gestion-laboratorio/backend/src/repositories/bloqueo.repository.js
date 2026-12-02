const { get, all, run } = require("../config/dbAsync");

async function findAll({ labId } = {}) {
    const condiciones = [];
    const parametros = [];

    if (labId) {
        condiciones.push("(lab_id = ? OR lab_id IS NULL)");
        parametros.push(labId);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "";
    const sql = `
        SELECT blo_id, blo_tipo, blo_motivo, blo_fecha_inicio, blo_fecha_fin,
               blo_dia_semana, blo_hora_inicio, blo_hora_fin, lab_id
        FROM LAB_BLOQUEOS
        ${where}
        ORDER BY blo_fecha_inicio DESC, blo_id DESC
    `;
    return await all(sql, parametros);
}

async function findById(bloId) {
    const sql = `
        SELECT blo_id, blo_tipo, blo_motivo, blo_fecha_inicio, blo_fecha_fin,
               blo_dia_semana, blo_hora_inicio, blo_hora_fin, lab_id
        FROM LAB_BLOQUEOS
        WHERE blo_id = ?
    `;
    return await get(sql, [bloId]);
}

async function create({
    tipo,
    motivo = null,
    fechaInicio,
    fechaFin,
    diaSemana = null,
    horaInicio = null,
    horaFin = null,
    labId = null,
}) {
    const sql = `
        INSERT INTO LAB_BLOQUEOS
            (blo_tipo, blo_motivo, blo_fecha_inicio, blo_fecha_fin,
             blo_dia_semana, blo_hora_inicio, blo_hora_fin, lab_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const resultado = await run(sql, [
        tipo,
        motivo,
        fechaInicio,
        fechaFin,
        diaSemana,
        horaInicio,
        horaFin,
        labId,
    ]);
    return resultado.lastID;
}

module.exports = {
    findAll,
    findById,
    create,
};