const equiposRepository = require("../repositories/equipo.repository");

const ESTADOS_VALIDOS = ["O", "D", "R"];

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

async function listarEquipos(filtros = {}) {
    const { labId } = filtros;

    if (labId !== undefined && labId !== "") {
        const parsedLabId = Number(labId);
        if (!Number.isInteger(parsedLabId) || parsedLabId <= 0) {
            throw crearError("El parámetro labId debe ser un entero positivo válido", 400);
        }
        return await equiposRepository.findAll({ labId: parsedLabId });
    }

    return await equiposRepository.findAll();
}

async function obtenerEquipoPorId(id) {
    const equipo = await equiposRepository.findById(id);
    if (!equipo) {
        throw crearError("Equipo no encontrado", 404);
    }
    return equipo;
}

async function editarEquipo(id, datos) {
    const equipoActual = await obtenerEquipoPorId(id);

    if (!datos || typeof datos !== "object") {
        throw crearError("Debe enviar los datos a actualizar", 400);
    }
    const nuevoCodigo =
        datos.equ_codigo !== undefined ? String(datos.equ_codigo).trim() : equipoActual.equ_codigo;

    const nuevoTipo =
        datos.equ_tipo !== undefined ? String(datos.equ_tipo).trim() : equipoActual.equ_tipo;

    const nuevoEstado =
        datos.equ_estado !== undefined ? String(datos.equ_estado).trim().toUpperCase() : equipoActual.equ_estado;

    const nuevoLabId =
        datos.lab_id !== undefined ? Number(datos.lab_id) : equipoActual.lab_id;

    if (!nuevoCodigo) {
        throw crearError("El código del equipo (equ_codigo) es obligatorio", 400);
    }
    if (!nuevoTipo) {
        throw crearError("El tipo de equipo (equ_tipo) es obligatorio", 400);
    }
    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
        throw crearError("Estado inválido. Valores permitidos: O, D, R", 400);
    }
    if (!Number.isInteger(nuevoLabId) || nuevoLabId <= 0) {
        throw crearError("El laboratorio (lab_id) debe ser un entero positivo válido", 400);
    }

    const equipoConCodigo = await equiposRepository.findByCodigo(nuevoCodigo);
    if (equipoConCodigo && Number(equipoConCodigo.equ_id) !== Number(id)) {
        throw crearError("Ya existe otro equipo con ese código", 409);
    }

    const actualizado = await equiposRepository.update(id, {
        equ_codigo: nuevoCodigo,
        equ_tipo: nuevoTipo,
        equ_estado: nuevoEstado,
        lab_id: nuevoLabId,
    });

    if (!actualizado) {
       throw crearError("No se pudo actualizar el equipo", 500);
    }

    return actualizado;
}

async function crearEquipo({
    codigo,
    tipo,
    estado = "O",
    labId = null,
}) {
    const codigoLimpio = codigo !== undefined && codigo !== null ? String(codigo).trim() : "";
    const tipoLimpio = tipo !== undefined && tipo !== null ? String(tipo).trim() : "";
    const estadoLimpio = estado !== undefined && estado !== null ? String(estado).trim().toUpperCase() : "O";
    const labIdNum = Number(labId);

    if (!codigoLimpio) {
        throw crearError("El código del equipo es obligatorio", 400);
    }

    if (!tipoLimpio) {
        throw crearError("El tipo de equipo es obligatorio", 400);
    }

    if (!ESTADOS_VALIDOS.includes(estadoLimpio)) {
        throw crearError("Estado inválido. Valores permitidos: O, D, R", 400);
    }

    if (!Number.isInteger(labIdNum) || labIdNum <= 0) {
        throw crearError("El id de laboratorio debe ser un entero positivo válido", 400);
    }

    const equipoExistente = await equiposRepository.findByCodigo(codigoLimpio);
    if (equipoExistente) {
        throw crearError("Ya existe un equipo con ese código", 409);
    }

    return await equiposRepository.create({
        equ_codigo: codigoLimpio,
        equ_tipo: tipoLimpio,
        equ_estado: estadoLimpio,
        lab_id: labIdNum,
    });
}

module.exports = {
    listarEquipos,
    obtenerEquipoPorId,
    editarEquipo,
    crearEquipo,
};