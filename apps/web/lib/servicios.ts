import { API_NEXO } from "./config";

export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export const API = API_NEXO || "/api/nexo/v2";

async function procesarRespuesta(respuesta: Response) {
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw Object.assign(
      new Error(datos.error?.mensaje ?? `Error HTTP: ${respuesta.status}`),
      { status: respuesta.status }
    );
  }
  return datos;
}

export async function obtenerHeroes(pagina: number) {
  const respuesta = await fetch(`${API}/heroes?pagina=${pagina}`, {
    method: "GET",
  });
  return procesarRespuesta(respuesta);
}

export async function obtenerHeroe(id: number) {
  const respuesta = await fetch(`${API}/heroes/${id}`, {
    method: "GET",
  });
  return procesarRespuesta(respuesta);
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  const respuesta = await fetch(`${API}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return procesarRespuesta(respuesta);
}