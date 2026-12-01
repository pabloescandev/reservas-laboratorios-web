const { get, all, run } = require("../config/dbAsync");

async function findAll() {
    const sql = `
        SELECT hor_id, hor_dia_semana, hor_entrada, hor_salida, lab_id
        FROM LAB_HORARIOS
        ORDER BY lab_id, hor_dia_semana, hor_entrada
    `;
    return await all(sql, []);
}

async function findById(id) {
    const sql = `
        SELECT hor_id, hor_dia_semana, hor_entrada, hor_salida, lab_id
        FROM LAB_HORARIOS
        WHERE hor_id = ?
    `;
    return await get(sql, [id]);
}

async function findByLabId(labId) {
    const sql = `
        SELECT hor_id, hor_dia_semana, hor_entrada, hor_salida, lab_id
        FROM LAB_HORARIOS
        WHERE lab_id = ?
        ORDER BY hor_dia_semana, hor_entrada
    `;
    return await all(sql, [labId]);
}

async function findOverlapping({ labId, diaSemana, entrada, salida }) {
    const sql = `
        SELECT hor_id, hor_dia_semana, hor_entrada, hor_salida, lab_id
        FROM LAB_HORARIOS
        WHERE lab_id = ?
          AND hor_dia_semana = ?
          AND hor_entrada < ?
          AND hor_salida > ?
    `;
    return await all(sql, [labId, diaSemana, salida, entrada]);
}

async function create({ labId, diaSemana, entrada, salida }) {
    const sql = `
        INSERT INTO LAB_HORARIOS (lab_id, hor_dia_semana, hor_entrada, hor_salida)
        VALUES (?, ?, ?, ?)
    `;
    const resultado = await run(sql, [labId, diaSemana, entrada, salida]);
    return resultado.lastID;
}

module.exports = {
    findAll,
    findById,
    findByLabId,
    create,
    findOverlapping
};