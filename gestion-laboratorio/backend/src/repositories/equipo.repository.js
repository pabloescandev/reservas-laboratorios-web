const { get, all, run } = require("../config/dbAsync");

async function findAll() {
    const sql = `
        SELECT equ_id, equ_codigo, equ_tipo, equ_estado, lab_id  
        FROM LAB_EQUIPOS
    `;
    return await all(sql, []);
}

async function findById(id) {
    if (labId !== undefined && labId !== null) {
        const sql = `
            SELECT equ_id, equ_codigo, equ_tipo, equ_estado, lab_id
            FROM LAB_EQUIPOS
            WHERE lab_id = ?
        `;
        return await all(sql, [labId]);
    }

    const sql = `
        SELECT equ_id, equ_codigo, equ_tipo, equ_estado, lab_id
        FROM LAB_EQUIPOS
    `;
    return await all(sql, []);
}

async function findByCodigo(codigo) {
    const sql = `
        SELECT equ_id, equ_codigo, equ_tipo, equ_estado, lab_id
        FROM LAB_EQUIPOS
        WHERE equ_codigo = ?
    `;
    return await get(sql, [codigo]);
}

async function update(id, { equ_codigo, equ_tipo, equ_estado, lab_id }) {
    const sql = `
        UPDATE LAB_EQUIPOS
        SET equ_codigo = ?,
            equ_tipo = ?,
            equ_estado = ?,
            lab_id = ?
        WHERE equ_id = ?
    `;
    return await run(sql, [equ_codigo, equ_tipo, equ_estado, lab_id, id]);
}

async function create({ equ_codigo, equ_tipo, equ_estado, lab_id }) {
    const sql = `
        INSERT INTO LAB_EQUIPOS (equ_codigo, equ_tipo, equ_estado, lab_id)
        VALUES (?, ?, ?, ?)
    `;
    return await run(sql, [equ_codigo, equ_tipo, equ_estado, lab_id]);
}

module.exports = {
    findAll,
    findById,
    findByCodigo,
    update,
    create,
};