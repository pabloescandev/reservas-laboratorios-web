const express = require("express");
const usuarioController = require("../controllers/usuario.controller");
const {verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/auth/login", usuarioController.login);

// Perfil propio: cualquier rol con sesión; sin :id, el usuario sale del token
router.get("/perfil", verificarToken, usuarioController.obtenerPerfil);
router.put("/perfil", verificarToken, usuarioController.actualizarPerfil);

router.get("/usuarios", verificarToken, autorizarRoles('A'), usuarioController.listarUsuarios);
router.get("/usuarios/:id", verificarToken, autorizarRoles('A'), usuarioController.obtenerUsuarioPorId);
router.post("/usuarios", verificarToken, autorizarRoles('A'), usuarioController.crearUsuario);
router.put("/usuarios/:id", verificarToken, autorizarRoles('A'), usuarioController.actualizarUsuario);

module.exports = router;    