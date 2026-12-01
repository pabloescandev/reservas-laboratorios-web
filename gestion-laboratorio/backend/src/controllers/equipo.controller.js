const equiposService = require("../services/equipo.service");

function manejarError(res, err){
    if (err && err.status){
        return res.status(err.status).json({ error : err.message});
    }
    console.error("Error inseperado en equipos.controller: ", err);
    return res.status(500).json({error: "Error interno del servidor"});
}

async function listarEquipos(req, res) {
    try{
        const { labId } = req.query;
        const equipos = await equiposService.listarEquipos({ labId });
        return res.status(200).json(equipos);
    } catch (err){
        return manejarError(res, err);
    }
}

async function obtenerEquipoPorId(req, res) {
    try{
        const{id} = req.params;
        const equipo = await equiposService.obtenerEquipoPorId(id);
        return res.status(200).json(equipo);
    } catch(err){
        return manejarError(res, err);
    }
}

async function editarEquipo(req, res) {
    try{
        const { id } = req.params;
        const equipoActualizado = await equiposService.editarEquipo(id, req.body);
        return res.status(200).json(equipoActualizado);
    } catch (err){
        return manejarError(res, err);
    }
}

async function crearEquipo(req, res) {
    try {
        const body = req.body || {};
        const equipo = await equiposService.crearEquipo({
            codigo: body.codigo ?? body.equ_codigo,
            tipo: body.tipo ?? body.equ_tipo,
            estado: body.estado ?? body.equ_estado ?? "O",
            labId: body.labId ?? body.lab_id,
        });
        return res.status(201).json(equipo);
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = {
    listarEquipos,
    obtenerEquipoPorId,
    editarEquipo,
    crearEquipo,
}