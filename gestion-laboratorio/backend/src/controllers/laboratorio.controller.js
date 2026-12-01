const laboratorioService = require("../services/laboratorio.service");

function manejarError(res, err){
    if (err && err.status){
        return res.status(err.status).json({ error : err.message});
    }
    console.error("Error inseperado en laboratorio.controller: ", err);
    return res.status(500).json({error: "Error interno del servidor"});
}

async function listarLaboratorios(req, res) {
    try{
        const laboratorios = await laboratorioService.listarLaboratorios();
        return res.status(200).json(laboratorios);
    } catch (err){
        return manejarError(res, err);
    }
}

async function obtenerLaboratorioPorId(req, res) {
    try{
        const {id} = req.params;
        const laboratorio = await laboratorioService.obtenerLaboratorioPorId(id);
        return res.status(200).json(laboratorio);
    } catch(err){
        return manejarError(res, err);
    }
}

async function obtenerLaboratorioPorNombre(req, res) {
    try{
        const {nombre} = req.params;
        const laboratorio = await laboratorioService.obtenerLaboratorioPorNombre(nombre);
        return res.status(200).json(laboratorio);
    } catch(err){
        return manejarError(res, err);
    }
}

async function crearLaboratorio(req, res) {
    try {
        const body = req.body || {};
        const laboratorio = await laboratorioService.crearLaboratorio({
            nombre: body.nombre ?? body.lab_nombre,
            ubicacion: body.ubicacion ?? body.lab_ubicacion,
            aforo: body.aforo ?? body.lab_aforo,
            softwareInstalado: body.softwareInstalado ?? body.lab_software_instalado,
            fotoUrl: body.fotoUrl ?? body.lab_foto_url,
            estado: body.estado ?? body.lab_estado ?? "D",
        });
        return res.status(201).json(laboratorio);
    } catch (err) {
        return manejarError(res, err);
    }
}

async function editarLaboratorio(req, res) {
    try {
        const { id } = req.params;
        const body = req.body || {};

        const cambios = {};
        if (body.nombre !== undefined || body.lab_nombre !== undefined) {
            cambios.nombre = body.nombre ?? body.lab_nombre;
        }

        if (body.ubicacion !== undefined || body.lab_ubicacion !== undefined) {
            cambios.ubicacion = body.ubicacion ?? body.lab_ubicacion;
        }

        if (body.aforo !== undefined || body.lab_aforo !== undefined) {
            cambios.aforo = body.aforo ?? body.lab_aforo;
        }
        if (body.softwareInstalado !== undefined || body.lab_software_instalado !== undefined) {
            cambios.softwareInstalado = body.softwareInstalado ?? body.lab_software_instalado;
        }

        if (body.fotoUrl !== undefined || body.lab_foto_url !== undefined) {
            cambios.fotoUrl = body.fotoUrl ?? body.lab_foto_url;
        }
        
        if (body.estado !== undefined || body.lab_estado !== undefined) {
            cambios.estado = body.estado ?? body.lab_estado;
        }

        const laboratorioActualizado = await laboratorioService.editarLaboratorio(id, cambios);
        return res.status(200).json(laboratorioActualizado);
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = {
    listarLaboratorios,
    obtenerLaboratorioPorId,
    obtenerLaboratorioPorNombre,
    crearLaboratorio,
    editarLaboratorio,
}