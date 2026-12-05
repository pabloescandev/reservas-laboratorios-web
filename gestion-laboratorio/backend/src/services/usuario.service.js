const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const usuarioRepository = require("../repositories/usuario.repository");

const ROLES_VALIDOS = ["A", "D", "E"];

function crearError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function login(correo, password) {

  if (!correo || !password) {
    throw crearError("Correo y contraseña requeridos", 400);
  }

  const usuario = await usuarioRepository.findByCorreo(correo);
  if (!usuario || usuario.usu_estado !== 1) {
    throw crearError("Credenciales inválidas", 401);
  }

  const passwordValida = await bcrypt.compare(password, usuario.usu_contrasenia_hash);
  if (!passwordValida) {
    throw crearError("Credenciales inválidas", 401);
  }

  const payload = {
    sub: usuario.usu_id,
    rol: usuario.usu_rol,
    correo: usuario.usu_correo,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  });

  return {
    token,
    usuario: {
      usu_id: usuario.usu_id,
      usu_correo: usuario.usu_correo,
      usu_rol: usuario.usu_rol,
      usu_nombres: usuario.usu_nombres,
      usu_apellidos: usuario.usu_apellidos,
      usu_estado: usuario.usu_estado,
    },
  };
}

async function crearUsuario({ correo, password, rol, nombres, apellidos }) {
  if (!correo || !password || !rol || !nombres || !apellidos) {
    throw crearError("Todos los campos son obligatorios", 400);
  }

  if (!ROLES_VALIDOS.includes(rol)) {
    throw crearError("Rol inválido. Use A, D o E", 400);
  }

  const existente = await usuarioRepository.findByCorreo(correo);
  if (existente) {
    throw crearError("El correo ya está registrado", 409);
  }

  const contraseniaHash = await bcrypt.hash(password, 10);

  return await usuarioRepository.create({
    correo,
    contraseniaHash,
    rol,
    nombres: String(nombres).trim(),
    apellidos: String(apellidos).trim(),
    estado: 1,
  });
}

// Valida los filtros de búsqueda y los pasa al repository ya limpios
async function listarUsuarios({ busqueda, rol, estado } = {}) {
  const filtros = {};

  const texto = String(busqueda ?? "").trim();
  if (texto) {
    filtros.busqueda = texto;
  }

  if (rol !== undefined && rol !== "") {
    if (!ROLES_VALIDOS.includes(rol)) {
      throw crearError("Rol inválido. Use A, D o E", 400);
    }
    filtros.rol = rol;
  }

  if (estado !== undefined && estado !== "") {
    if (estado !== "0" && estado !== "1") {
      throw crearError("Estado inválido. Use 1 (activo) o 0 (inactivo)", 400);
    }
    filtros.estado = Number(estado);
  }

  return await usuarioRepository.findAll(filtros);
}

async function obtenerUsuarioPorId(id) {
  const usuario = await usuarioRepository.findById(id);
  if (!usuario) {
    throw crearError("Usuario no encontrado", 404);
  }
  return usuario;
}

async function actualizarUsuario(id, { correo, password, rol, nombres, apellidos, estado }, adminId) {
  await obtenerUsuarioPorId(id); // lanza 404 si no existe

  if (!correo || !rol || !nombres || !apellidos) {
    throw crearError("Todos los campos son obligatorios", 400);
  }
  const nuevoEstado = Number(estado);
  if (!ROLES_VALIDOS.includes(rol) || ![0, 1].includes(nuevoEstado)) {
    throw crearError("Rol o estado inválido", 400);
  }
  if (Number(id) === Number(adminId) && (rol !== "A" || nuevoEstado !== 1)) {
    throw crearError("No puedes desactivarte ni quitarte el rol de administrador", 400);
  }

  const correoLimpio = String(correo).trim().toLowerCase();
  const existente = await usuarioRepository.findByCorreo(correoLimpio);
  if (existente && existente.usu_id !== Number(id)) {
    throw crearError("El correo ya está registrado", 409);
  }

  await usuarioRepository.update(id, {
    correo: correoLimpio,
    contraseniaHash: password ? await bcrypt.hash(password, 10) : null,
    rol,
    nombres: String(nombres).trim(),
    apellidos: String(apellidos).trim(),
    estado: nuevoEstado,
  });
  return await obtenerUsuarioPorId(id);
}

module.exports = {
  login,
  crearUsuario,
  listarUsuarios,
  obtenerUsuarioPorId,
  actualizarUsuario,
};