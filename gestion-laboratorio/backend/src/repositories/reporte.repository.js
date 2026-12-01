const { all } = require("../config/dbAsync");

async function reservasPorLaboratorio() {
    return await all(`
        SELECT l.lab_id, l.lab_nombre, COUNT(r.res_id) AS total
        FROM LAB_LABORATORIOS l
        LEFT JOIN LAB_HORARIOS h ON h.lab_id = l.lab_id
        LEFT JOIN LAB_RESERVAS r ON r.hor_id = h.hor_id AND r.res_estado IN ('A', 'F')
        GROUP BY l.lab_id, l.lab_nombre
        ORDER BY total DESC, l.lab_nombre
    `);
}

async function equiposConMasIncidencias() {
    return await all(`
        SELECT e.equ_id, e.equ_codigo, l.lab_nombre, COUNT(i.inc_id) AS total
        FROM LAB_INCIDENCIAS i
        JOIN LAB_EQUIPOS e ON e.equ_id = i.equ_id
        JOIN LAB_LABORATORIOS l ON l.lab_id = e.lab_id
        GROUP BY e.equ_id, e.equ_codigo, l.lab_nombre
        ORDER BY total DESC, e.equ_codigo
        LIMIT 10
    `);
}

module.exports = { reservasPorLaboratorio, equiposConMasIncidencias };