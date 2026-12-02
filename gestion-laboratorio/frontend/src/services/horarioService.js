import { apiRequest } from "./apiClient";

export const DIAS_SEMANA = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

export function listarHorarios() {
  return apiRequest("/horarios");
}

export function listarHorariosPorLaboratorio(labId) {
  if (!labId) {
    return Promise.reject(new Error("El ID del laboratorio es obligatorio"));
  }
  return apiRequest(`/horarios/laboratorio/${encodeURIComponent(labId)}`);
}

export function obtenerHorarioPorId(id) {
  if (!id) {
    return Promise.reject(new Error("El ID de la franja horaria es obligatorio"));
  }
  return apiRequest(`/horarios/${encodeURIComponent(id)}`);
}

export function crearHorario({ labId, diaSemana, entrada, salida }) {
  return apiRequest("/horarios", {
    method: "POST",
    body: JSON.stringify({
      labId: Number(labId),
      diaSemana: Number(diaSemana),
      entrada,
      salida,
    }),
  });
}

export function formatearRangoHorario(horario) {
  if (!horario?.hor_entrada || !horario?.hor_salida) return "";
  return `${horario.hor_entrada} - ${horario.hor_salida}`;
}