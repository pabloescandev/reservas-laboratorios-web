import { apiRequest } from "./apiClient";

export function listarEquipos() {
  return apiRequest("/equipos");
}

export function listarEquiposDeLaboratorio(labId) {
  return apiRequest(`/equipos?labId=${labId}`);
}

export function obtenerEquipo(equipoId) {
  return apiRequest(`/equipos/${equipoId}`);
}

export function editarEquipo(equipoId, datos) {
  return apiRequest(`/equipos/${equipoId}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
<<<<<<< HEAD
}

export function crearEquipo(datos) {
  return apiRequest("/equipos", {
    method: "POST",
    body: JSON.stringify(datos),
  });
=======
>>>>>>> parent of 7dc9791 (Merge pull request #19 from pabloescandev/revert-18-rama-jj)
}