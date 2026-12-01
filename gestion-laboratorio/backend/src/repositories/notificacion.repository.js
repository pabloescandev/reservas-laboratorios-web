const { all, run } = require("../config/dbAsync");

async function findByUsuario(usuId) {
    return await all(
        `SELECT not_id, not_tipo, not_mensaje, not_leida, not_fecha_creacion, res_id, inc_id
         FROM LAB_NOTIFICACIONES
         WHERE usu_id = ?
         ORDER BY not_id DESC
         LIMIT 20`,
        [usuId]
    );
}

async function create({ tipo, mensaje, usuId, incId = null, resId = null }) {
    return await run(
        `INSERT INTO LAB_NOTIFICACIONES (not_tipo, not_mensaje, usu_id, inc_id, res_id)
         VALUES (?, ?, ?, ?, ?)`,
        [tipo, mensaje, usuId, incId, resId]
    );
}

// Crea una notificación para cada administrador activo
async function createParaAdmins({ tipo, mensaje, incId = null, resId = null }) {
    return await run(
        `INSERT INTO LAB_NOTIFICACIONES (not_tipo, not_mensaje, usu_id, inc_id, res_id)
         SELECT ?, ?, usu_id, ?, ? FROM LAB_USUARIO
         WHERE usu_rol = 'A' AND usu_estado = 1`,
        [tipo, mensaje, incId, resId]
    );
}

async function marcarLeida(id, usuId) {
    return await run(
        `UPDATE LAB_NOTIFICACIONES SET not_leida = 1 WHERE not_id = ? AND usu_id = ?`,
        [id, usuId]
    );
}

module.exports = { findByUsuario, create, createParaAdmins, marcarLeida };