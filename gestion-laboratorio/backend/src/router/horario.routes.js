const express = require("express");
const horarioController = require("../controllers/horario.controller");
const { verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/horarios", verificarToken, horarioController.listarHorarios);
router.get("/horarios/laboratorio/:labId", verificarToken, horarioController.listarHorariosPorLaboratorio);
router.get("/horarios/:id", verificarToken, horarioController.obtenerHorarioPorId);
router.post("/horarios", verificarToken, autorizarRoles("A"), horarioController.crearHorario);

module.exports = router;