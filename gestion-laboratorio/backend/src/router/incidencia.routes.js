const express = require("express");
const incidenciaController = require("../controllers/incidencia.controller");
const { verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/incidencias", verificarToken, autorizarRoles("D", "E"), incidenciaController.crearIncidencia);
router.get("/incidencias/mias", verificarToken, autorizarRoles("D", "E"), incidenciaController.listarMisIncidencias);
router.get("/incidencias", verificarToken, autorizarRoles("A"), incidenciaController.listarIncidencias);
router.patch("/incidencias/:id/estado", verificarToken, autorizarRoles("A"), incidenciaController.cambiarEstado);

module.exports = router;