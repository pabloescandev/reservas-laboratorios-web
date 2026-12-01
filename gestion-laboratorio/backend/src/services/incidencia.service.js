const incidenciaRepository = require("../repositories/incidencia.repository");
const equipoRepository = require("../repositories/equipo.repository");
const notificacionRepository = require("../repositories/notificacion.repository");

const ESTADOS_VALIDOS = ["A", "P", "R"];

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

async function crearIncidencia({ idEquipo, prioridad, descripcion }, usuId) {
    const equId = Number(idEquipo);
    const nivel = Number(prioridad);
    const texto = String(descripcion ?? "").trim();

    if (!Number.isInteger(equId) || equId <= 0) {
        throw crearError("Debe seleccionar un equipo válido", 400);
    }
    if (![1, 2, 3].includes(nivel)) {
        throw crearError("La prioridad debe ser 1, 2 o 3", 400);
    }
    if (texto.length < 3 || texto.length > 500) {
        throw crearError("La descripción debe tener entre 3 y 500 caracteres", 400);
    }

    const equipo = await equipoRepository.findById(equId);
    if (!equipo) {
        throw crearError("Equipo no encontrado", 404);
    }

    const resultado = await incidenciaRepository.create({
        inc_descripcion: texto,
        inc_prioridad: nivel,
        equ_id: equId,
        usu_id: usuId,
    });

    // Funciona si run devuelve el ID directamente o un objeto con lastID
    const nuevoId = resultado?.lastID ?? resultado?.id ?? resultado;

    const creada = await incidenciaRepository.findById(nuevoId);

    await notificar(() => notificacionRepository.createParaAdmins({
        tipo: "I",
        mensaje: `Nueva incidencia en el equipo ${creada.equ_codigo}`,
        incId: creada.inc_id,
    }));

    return creada;
}

async function listarIncidencias() {
    return await incidenciaRepository.findAll();
}

async function listarMisIncidencias(usuId) {
    return await incidenciaRepository.findByUsuario(usuId);
}

async function cambiarEstado(id, estado) {
    const nuevoEstado = String(estado ?? "").trim().toUpperCase();

    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
        throw crearError("Estado inválido. Valores permitidos: A, P, R", 400);
    }

    const incidencia = await incidenciaRepository.findById(id);
    if (!incidencia) {
        throw crearError("Incidencia no encontrada", 404);
    }

    await incidenciaRepository.updateEstado(id, nuevoEstado);
    const actualizada = await incidenciaRepository.findById(id);

    const textos = { P: "está en proceso", R: "fue resuelta" };

    // Solo avisa si el estado realmente cambió
    if (textos[nuevoEstado] && incidencia.inc_estado !== nuevoEstado) {
        await notificar(() => notificacionRepository.create({
            tipo: "I",
            mensaje: `Tu incidencia del equipo ${actualizada.equ_codigo} ${textos[nuevoEstado]}`,
            usuId: actualizada.usu_id,
            incId: actualizada.inc_id,
        }));
    }

    return actualizada;
}

async function notificar(accion) {
    try {
        await accion();
    } catch (err) {
        console.error("No se pudo crear la notificación:", err.message);
    }
}

module.exports = {
    crearIncidencia,
    listarIncidencias,
    listarMisIncidencias,
    cambiarEstado,
};