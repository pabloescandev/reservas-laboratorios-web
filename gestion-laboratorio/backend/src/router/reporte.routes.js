const express = require("express");
const reporteRepository = require("../repositories/reporte.repository");
const { verificarToken, autorizarRoles } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/reportes", verificarToken, autorizarRoles("A"), async (req, res) => {
    try {
        res.json({
            laboratorios: await reporteRepository.reservasPorLaboratorio(),
            equipos: await reporteRepository.equiposConMasIncidencias(),
        });
    } catch (err) {
        console.error("Error en reportes:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

module.exports = router;