const { get, all, run } = require("../config/dbAsync");

// Consulta base: trae también el código del equipo, el laboratorio y quién reportó
const SELECT_BASE = `
    SELECT i.inc_id, i.inc_descripcion, i.inc_prioridad, i.inc_estado,
           i.inc_fecha_creacion, i.inc_fecha_actualizacion,
           i.equ_id, i.usu_id,
           e.equ_codigo, l.lab_nombre,
           u.usu_nombres, u.usu_apellidos
    FROM LAB_INCIDENCIAS i
    JOIN LAB_EQUIPOS e ON e.equ_id = i.equ_id
    JOIN LAB_LABORATORIOS l ON l.lab_id = e.lab_id
    JOIN LAB_USUARIO u ON u.usu_id = i.usu_id
`;

async function findAll() {
    return await all(`${SELECT_BASE} ORDER BY i.inc_id DESC`, []);
}

async function findByUsuario(usuId) {
    return await all(`${SELECT_BASE} WHERE i.usu_id = ? ORDER BY i.inc_id DESC`, [usuId]);
}

async function findById(id) {
    return await get(`${SELECT_BASE} WHERE i.inc_id = ?`, [id]);
}

async function create({ inc_descripcion, inc_prioridad, equ_id, usu_id }) {
    const sql = `
        INSERT INTO LAB_INCIDENCIAS (inc_descripcion, inc_prioridad, equ_id, usu_id)
        VALUES (?, ?, ?, ?)
    `;
    return await run(sql, [inc_descripcion, inc_prioridad, equ_id, usu_id]);
}

async function updateEstado(id, estado) {
    const sql = `
        UPDATE LAB_INCIDENCIAS
        SET inc_estado = ?,
            inc_fecha_actualizacion = datetime('now', 'localtime')
        WHERE inc_id = ?
    `;
    return await run(sql, [estado, id]);
}

module.exports = {
    findAll,
    findByUsuario,
    findById,
    create,
    updateEstado,
};