const express = require("express");
const cors = require("cors");
const healthRoutes = require("./router/health.routes");
const usuarioRoutes = require("./router/usuario.routes");
const equipoRoutes = require("./router/equipo.routes");
const laboratorioRoutes = require("./router/laboratorio.route");
const horarioRoutes = require("./router/horario.routes");
const reservaRoutes = require("./router/reserva.routes");
const incidenciaRoutes = require("./router/incidencia.routes");
const notificacionRoutes = require("./router/notificacion.routes");
const reporteRoutes = require("./router/reporte.routes");
const bloqueoRoutes = require("./router/bloqueo.routes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api", usuarioRoutes);
app.use("/api", equipoRoutes);
app.use("/api", laboratorioRoutes);
app.use("/api", horarioRoutes);
app.use("/api", reservaRoutes);
app.use("/api", incidenciaRoutes);
app.use("/api", notificacionRoutes);
app.use("/api", horarioRoutes);
app.use("/api", reporteRoutes);
app.use("/api", bloqueoRoutes)

app.get("/", (req, res) => {
  res.json({
    message: "API de Gestión de Reservas de Laboratorios activa",
    healthCheck: "/api/health",
  });
});

module.exports = app;