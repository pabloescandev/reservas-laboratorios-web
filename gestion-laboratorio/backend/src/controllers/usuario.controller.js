const usuariosService = require("../services/usuario.service");

function manejarError(res, err) {
    if (err && err.status) {
        return res.status(err.status).json({ error: err.message });
    }
    console.error("Error inseperado en usuario.controller: ", err);
    return res.status(500).json({ error: "Error interno del servidor" });
}

async function login(req, res) {
    try {
        const { correo, password, contrasenia } = req.body || {};
        const resultado = await usuariosService.login(correo, password ?? contrasenia);
        return res.status(200).json(resultado);
    } catch (err) {
        return manejarError(res, err);
    }
}

async function crearUsuario(req, res) {
    try {
        const { correo, password, contrasenia, rol, nombres, apellidos } = req.body || {};
        const usuario = await usuariosService.crearUsuario({
            correo,
            password: password ?? contrasenia,
            rol,
            nombres,
            apellidos
        });
        return res.status(201).json(usuario);
    } catch (err) {
        return manejarError(res, err)
    }
}

async function obtenerUsuarioPorId(req, res) {
    try {
        const { id } = req.params;
        const usuario = await usuariosService.obtenerUsuarioPorId(id);
        return res.status(200).json(usuario);
    } catch (err) {
        return manejarError(res, err)
    }
}

async function listarUsuarios(req, res) {
    try {
        // Filtros opcionales de la URL: /usuarios?busqueda=ana&rol=E&estado=1
        const { busqueda, rol, estado } = req.query;
        const usuarios = await usuariosService.listarUsuarios({ busqueda, rol, estado });
        return res.status(200).json(usuarios);
    } catch (err) {
        return manejarError(res, err);
    }
}

async function actualizarUsuario(req, res) {
    try {
        const usuario = await usuariosService.actualizarUsuario(req.params.id, req.body || {}, req.user.sub);
        return res.status(200).json(usuario);
    } catch (err) {
        return manejarError(res, err);
    }
}

// GET /perfil: datos del usuario de la sesión (el id viene del token)
async function obtenerPerfil(req, res) {
    try {
        const usuario = await usuariosService.obtenerUsuarioPorId(req.user.sub);
        return res.status(200).json(usuario);
    } catch (err) {
        return manejarError(res, err);
    }
}

// PUT /perfil: el usuario de la sesión edita sus propios nombres, apellidos y contraseña
async function actualizarPerfil(req, res) {
    try {
        const usuario = await usuariosService.actualizarPerfil(req.user.sub, req.body || {});
        return res.status(200).json(usuario);
    } catch (err) {
        return manejarError(res, err);
    }
}

module.exports = {
    login,
    crearUsuario,
    listarUsuarios,
    obtenerUsuarioPorId,
    actualizarUsuario,
    obtenerPerfil,
    actualizarPerfil,
};