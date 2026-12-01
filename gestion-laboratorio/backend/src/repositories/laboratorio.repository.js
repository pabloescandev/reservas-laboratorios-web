const { get, all, run } = require("../config/dbAsync");

async function findAll() {
    const sql = `
        SELECT lab_id, lab_nombre, lab_ubicacion, lab_aforo, lab_software_instalado, lab_foto_url, lab_estado
        FROM LAB_LABORATORIOS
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

async function findByNombre(nombre) {
    const nombreNormalizado = String(nombre || "").trim().toLocaleLowerCase()
    const sql = `
        SELECT lab_id, lab_nombre, lab_ubicacion, lab_aforo, lab_software_instalado, lab_foto_url, lab_estado
        FROM LAB_LABORATORIOS
        WHERE lab_nombre = ?
    `;
    return await get(sql, [nombreNormalizado]);
}

async function create({nombre, ubicacion, aforo, softwareInstalado = null, fotoUrl = null, estado = "D",}) {
    const nombreLimpio = String(nombre).trim();
    const ubicacionLimpia = String(ubicacion).trim();
    const sql = `
        INSERT INTO LAB_LABORATORIOS (
            lab_nombre, lab_ubicacion, lab_aforo, lab_software_instalado,
            lab_foto_url, lab_estado
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await run(sql, [nombreLimpio, ubicacionLimpia, aforo, softwareInstalado,
        fotoUrl, estado,]);

    return {
        lab_id: result.lastID,
        lab_nombre: nombreLimpio,
        lab_ubicacion: ubicacionLimpia,
        lab_aforo: aforo,
        lab_software_instalado: softwareInstalado,
        lab_foto_url: fotoUrl,
        lab_estado: estado,
    };
}

async function update(id, { nombre, ubicacion, aforo, softwareInstalado, fotoUrl, estado,}) {
    const sql = `
        UPDATE LAB_LABORATORIOS
        SET lab_nombre = ?, lab_ubicacion = ?, lab_aforo = ?, lab_software_instalado = ?,
            lab_foto_url = ?, lab_estado = ?
        WHERE lab_id = ?
    `;

    const result = await run(sql, [
        nombre,
        ubicacion,
        aforo,
        softwareInstalado,
        fotoUrl,
        estado,
        id,
    ]);

    if (!result || result.changes === 0) {
        return null;
    }

    return await findById(id);
}

module.exports = {
    findAll,
    findById,
    findByNombre,
    create,
    update,
};