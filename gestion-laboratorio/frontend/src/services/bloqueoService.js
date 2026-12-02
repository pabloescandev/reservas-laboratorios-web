import { apiRequest } from "./apiClient";

export const TIPOS_BLOQUEO = {
  C: "Cierre",
  M: "Mantenimiento",
  F: "Festivo / Feriado",
};

export function listarBloqueos(labId) {
  const query =
    labId !== undefined && labId !== null && labId !== ""
      ? `?labId=${encodeURIComponent(labId)}`
      : "";
  return apiRequest(`/bloqueos${query}`);
}

export function crearBloqueo({
  tipo,
  motivo = null,
  fechaInicio,
  fechaFin,
  diaSemana = null,
  horaInicio = null,
  horaFin = null,
  labId = null,
}) {
  return apiRequest("/bloqueos", {
    method: "POST",
    body: JSON.stringify({
      tipo,
      motivo: motivo || null,
      fechaInicio,
      fechaFin,
      diaSemana: diaSemana !== undefined && diaSemana !== null && diaSemana !== ""
        ? Number(diaSemana)
        : null,
      horaInicio: horaInicio || null,
      horaFin: horaFin || null,
      labId: labId !== undefined && labId !== null && labId !== ""
        ? Number(labId)
        : null,
    }),
  });
}