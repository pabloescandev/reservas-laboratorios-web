const { get, all, run } = require("../config/dbAsync");

async function findByCorreo(correo) {
    const correoNormalizado = String(correo || "").trim().toLowerCase();
    const sql = `
        SELECT usu_id, usu_correo, usu_nombres, usu_apellidos, usu_contrasenia_hash, usu_estado, usu_rol, usu_fecha_creacion
        FROM LAB_USUARIO
        WHERE usu_correo = ?
    `;
    return await get(sql, [correoNormalizado]);
}

async function findById(id) {
    const sql = `
        SELECT usu_id, usu_correo, usu_nombres, usu_apellidos, usu_estado, usu_rol, usu_fecha_creacion
        FROM LAB_USUARIO
        WHERE usu_id = ?
    `;
    return await get(sql, [id]);
}

// Igual que findById pero con el hash de la contraseña (solo para comprobar la actual en el perfil)
async function findConHashById(id) {
    const sql = `
        SELECT usu_id, usu_contrasenia_hash
        FROM LAB_USUARIO
        WHERE usu_id = ?
    `;
    return await get(sql, [id]);
}

// Lista los usuarios; cada filtro es opcional y solo se agrega al WHERE si viene
async function findAll({ busqueda, rol, estado } = {}) {
    const condiciones = [];
    const parametros = [];

    if (busqueda) {
        // Busca el texto en nombres, apellidos o correo, sin importar mayúsculas
        condiciones.push(`(LOWER(usu_nombres) LIKE ? OR LOWER(usu_apellidos) LIKE ? OR LOWER(usu_correo) LIKE ?)`);
        const patron = `%${busqueda.toLowerCase()}%`;
        parametros.push(patron, patron, patron);
    }
    if (rol) {
        condiciones.push("usu_rol = ?");
        parametros.push(rol);
    }
    if (estado !== undefined) {
        condiciones.push("usu_estado = ?");
        parametros.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";
    const sql = `
        SELECT usu_id, usu_correo, usu_nombres, usu_apellidos, usu_estado, usu_rol, usu_fecha_creacion
        FROM LAB_USUARIO
        ${where}
        ORDER BY usu_id
    `;
    return await all(sql, parametros);
}

async function create({ correo, contraseniaHash, rol, nombres, apellidos, estado = 1 }) {
    const correoNormalizado = String(correo || "").trim().toLowerCase();
    const sql = `
    INSERT INTO LAB_USUARIO (usu_correo, usu_nombres, usu_apellidos, usu_contrasenia_hash, usu_estado, usu_rol)
    VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await run(sql, [correoNormalizado, nombres, apellidos, contraseniaHash, estado, rol]);
    return {
    usu_id: result.lastID,
    usu_correo: correoNormalizado,
    usu_nombres: nombres,
    usu_apellidos: apellidos,
    usu_rol: rol,
    usu_estado: estado,
    };
}


async function update(id, { correo, contraseniaHash, rol, nombres, apellidos, estado }) {
    const sql = `
        UPDATE LAB_USUARIO
        SET usu_correo = ?, usu_nombres = ?, usu_apellidos = ?, usu_rol = ?, usu_estado = ?,
            usu_contrasenia_hash = COALESCE(?, usu_contrasenia_hash)
        WHERE usu_id = ?
    `;
    return await run(sql, [correo, nombres, apellidos, rol, estado, contraseniaHash, id]);
}


// Perfil propio: solo nombres, apellidos y (si viene) la contraseña; nunca rol, estado ni correo
async function updatePerfil(id, { nombres, apellidos, contraseniaHash }) {
    const sql = `
        UPDATE LAB_USUARIO
        SET usu_nombres = ?, usu_apellidos = ?,
            usu_contrasenia_hash = COALESCE(?, usu_contrasenia_hash)
        WHERE usu_id = ?
    `;
    return await run(sql, [nombres, apellidos, contraseniaHash, id]);
}

module.exports = {
  findByCorreo,
  findById,
  findConHashById,
  findAll,
  create,
  update,
  updatePerfil,
};