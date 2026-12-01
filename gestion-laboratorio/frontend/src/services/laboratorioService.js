import { apiRequest } from "./apiClient";

export function obtenerLaboratorio(labId) {
  return apiRequest(`/laboratorios/${labId}`);
}

export function listarEquiposDeLaboratorio(labId) {
  return apiRequest(`/equipos?labId=${labId}`);
}

export function listarLaboratorios() {
  return apiRequest("/laboratorios");
}

export function editarLaboratorio(labId, datos) {
  return apiRequest(`/laboratorios/${labId}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function crearLaboratorio(datos) {
  return apiRequest("/laboratorios", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}