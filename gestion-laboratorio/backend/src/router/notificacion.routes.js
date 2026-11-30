const express = require("express");
const notificacionController = require("../controllers/notificacion.controller");
const { verificarToken } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/notificaciones", verificarToken, notificacionController.listarMisNotificaciones);
router.patch("/notificaciones/:id/leida", verificarToken, notificacionController.marcarLeida);

module.exports = router;