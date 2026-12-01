const laboratorioRepository = require("../repositories/laboratorio.repository");

const ESTADOS_VALIDOS = ["D", "M"];

function crearError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

async function listarLaboratorios() {
    return await laboratorioRepository.findAll();
}

async function obtenerLaboratorioPorId(id) {
    const laboratorio = await laboratorioRepository.findById(id);
    if (!laboratorio) {
        throw crearError("laboratorio no encontrado", 404);
    }
    return laboratorio;
}

async function obtenerLaboratorioPorNombre(nombre) {
    const laboratorio = await laboratorioRepository.findByNombre(nombre);
    if (!laboratorio) {
        throw crearError("laboratorio no encontrado", 404);
    }
    return laboratorio;
}

async function crearLaboratorio({
    nombre,
    ubicacion,
    aforo,
    softwareInstalado = null,
    fotoUrl = null,
    estado = "D",
}) {
    const nombreLimpio = String(nombre || "").trim();
    const ubicacionLimpia = String(ubicacion || "").trim();
    const aforoNum = Number(aforo);

    if (!nombreLimpio || !ubicacionLimpia) {
        throw crearError("Nombre y ubicación son obligatorios", 400);
    }

    if (!Number.isInteger(aforoNum) || aforoNum <= 0) {
        throw crearError("El aforo debe ser un número entero mayor que 0", 400);
    }

    if (!ESTADOS_VALIDOS.includes(estado)) {
        throw crearError("Estado inválido. Use D o M", 400);
    }

    const existente = await laboratorioRepository.findByNombre(nombreLimpio);
    if (existente) {
        throw crearError("Ya existe un laboratorio con ese nombre", 409);
    }

    const softwareLimpio =
        softwareInstalado !== null && softwareInstalado !== undefined && String(softwareInstalado).trim() !== ""
            ? String(softwareInstalado).trim()
            : null;

    const fotoLimpia =
        fotoUrl !== null && fotoUrl !== undefined && String(fotoUrl).trim() !== ""
            ? String(fotoUrl).trim()
            : null;

    return await laboratorioRepository.create({
        nombre: nombreLimpio,
        ubicacion: ubicacionLimpia,
        aforo: aforoNum,
        softwareInstalado: softwareLimpio,
        fotoUrl: fotoLimpia,
        estado,
    });
}

async function editarLaboratorio(id, cambios = {}) {
    const idNum = Number(id);
    if (!Number.isInteger(idNum) || idNum <= 0) {
        throw crearError("El id del laboratorio debe ser un número entero válido", 400);
    }

    const actual = await laboratorioRepository.findById(idNum);
    if (!actual) {
        throw crearError("Laboratorio no encontrado", 404);
    }

    const tieneNombre = cambios.nombre !== undefined;
    const tieneUbicacion = cambios.ubicacion !== undefined;
    const tieneAforo = cambios.aforo !== undefined;
    const tieneSoftware = cambios.softwareInstalado !== undefined;
    const tieneFoto = cambios.fotoUrl !== undefined;
    const tieneEstado = cambios.estado !== undefined;

    const nombreFinal = tieneNombre ? String(cambios.nombre || "").trim() : actual.lab_nombre;

    const ubicacionFinal = tieneUbicacion ? String(cambios.ubicacion || "").trim() : actual.lab_ubicacion;

    const aforoFinal = tieneAforo ? Number(cambios.aforo) : Number(actual.lab_aforo);

    const estadoFinal = tieneEstado ? String(cambios.estado || "").trim() : actual.lab_estado;

    if (!nombreFinal || !ubicacionFinal) {
        throw crearError("Nombre y ubicación no pueden estar vacíos", 400);
    }

    if (!Number.isInteger(aforoFinal) || aforoFinal <= 0) {
        throw crearError("El aforo debe ser un número entero mayor que 0", 400);
    }

    if (!ESTADOS_VALIDOS.includes(estadoFinal)) {
        throw crearError("Estado inválido. Use D o M", 400);
    }

    if (nombreFinal.toLocaleLowerCase() !== String(actual.lab_nombre).toLocaleLowerCase()) {
        const existente = await laboratorioRepository.findByNombre(nombreFinal);
        if (existente && Number(existente.lab_id) !== idNum) {
            throw crearError("Ya existe otro laboratorio con ese nombre", 409);
        }
    }

    let softwareFinal = actual.lab_software_instalado;
    if (tieneSoftware) {
        softwareFinal = cambios.softwareInstalado !== null && String(cambios.softwareInstalado).trim() !== ""
                ? String(cambios.softwareInstalado).trim() : null;
    }

    let fotoFinal = actual.lab_foto_url;
    if (tieneFoto) {
        fotoFinal = cambios.fotoUrl !== null && String(cambios.fotoUrl).trim() !== ""
                ? String(cambios.fotoUrl).trim() : null;
    }

    const actualizado = await laboratorioRepository.update(idNum, {
        nombre: nombreFinal,
        ubicacion: ubicacionFinal,
        aforo: aforoFinal,
        softwareInstalado: softwareFinal,
        fotoUrl: fotoFinal,
        estado: estadoFinal,
    });

    if (!actualizado) {
        throw crearError("No se pudo actualizar el laboratorio", 500);
    }
    return actualizado;
}

module.exports = {
    listarLaboratorios,
    obtenerLaboratorioPorId,
    obtenerLaboratorioPorNombre,
    crearLaboratorio,
    editarLaboratorio,
};