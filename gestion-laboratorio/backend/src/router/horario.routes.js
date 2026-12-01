const express = require("express");
const horarioController = require("../controllers/horario.controller");
const { verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", verificarToken, horarioController.listarHorarios);
router.get("/laboratorio/:labId", verificarToken, horarioController.listarHorariosPorLaboratorio);
router.get("/:id", verificarToken, horarioController.obtenerHorarioPorId);
router.post("/", verificarToken, autorizarRoles("A"), horarioController.crearHorario);

module.exports = router;