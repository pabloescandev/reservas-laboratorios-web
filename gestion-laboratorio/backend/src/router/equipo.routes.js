const express = require("express");
const equipoController = require("../controllers/equipo.controller");
const { verificarToken } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/equipos", verificarToken, equipoController.listarEquipos);
router.get("/equipos/:id", verificarToken, equipoController.obtenerEquipoPorId);
router.post("/equipos", verificarToken, equipoController.crearEquipo);
router.put("/equipos/:id", verificarToken, equipoController.editarEquipo);
router.patch("/equipos/:id", verificarToken, equipoController.editarEquipo);

module.exports = router;