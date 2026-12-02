const express = require("express");
const bloqueoController = require("../controllers/bloqueo.controllers");
const { verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");

const router = express.Router();


router.get("/bloqueos", verificarToken, bloqueoController.listarBloqueos);
router.post("/bloqueos", verificarToken, autorizarRoles("A"), bloqueoController.crearBloqueo);

module.exports = router;