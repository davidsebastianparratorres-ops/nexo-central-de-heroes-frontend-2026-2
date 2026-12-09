import { API_NEXO } from "./config";

export const API = API_NEXO;

async function procesarRespuesta(respuesta: Response) {
  if (respuesta.status === 204) {
    return undefined;
  }

  let datos: Record<string, unknown> | unknown = null;
  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    const obj =
      datos && typeof datos === "object"
        ? (datos as { error?: { mensaje?: string }; mensaje?: string })
        : {};
    const mensaje =
      obj.error?.mensaje ?? obj.mensaje ?? `Error HTTP: ${respuesta.status}`;
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }

  return datos;
}

function extraerLista(datos: unknown) {
  if (Array.isArray(datos)) {
    return datos;
  }
  if (
    datos &&
    typeof datos === "object" &&
    Array.isArray((datos as { results?: unknown }).results)
  ) {
    return (datos as { results: unknown[] }).results;
  }
  return datos;
}

function extraerIdsAsignacionesEquipo(datos: unknown, equipoId: number) {
  const lista = extraerLista(datos);
  if (!Array.isArray(lista)) {
    throw new Error("La respuesta de asignaciones no tiene un formato válido.");
  }

  const ids: number[] = [];
  for (const item of lista) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const asignacion = item as Record<string, unknown>;
    if (Number(asignacion.equipoId) !== equipoId) continue;

    const id = Number(asignacion.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error(
        `La asignación del equipo ${equipoId} tiene un ID inválido.`,
      );
    }
    ids.push(id);
  }

  return [...new Set(ids)];
}

// --- EQUIPOS ---

export async function listarEquipos(token: string) {
  const respuesta = await fetch(`${API}/equipos`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const datos = await procesarRespuesta(respuesta);
  return extraerLista(datos);
}

export async function obtenerEquipo(token: string, id: number) {
  const respuesta = await fetch(`${API}/equipos/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return procesarRespuesta(respuesta);
}

export async function crearEquipo(
  token: string,
  datos: Record<string, unknown>
) {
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

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: Record<string, unknown>
) {
  const respuesta = await fetch(`${API}/equipos/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return procesarRespuesta(respuesta);
}

export async function actualizarEquipo(
  token: string,
  id: number,
  cambios: Record<string, unknown>
) {
  const respuesta = await fetch(`${API}/equipos/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(cambios),
  });
  return procesarRespuesta(respuesta);
}

async function eliminarEquipoDirecto(token: string, id: number) {
  const respuesta = await fetch(`${API}/equipos/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return procesarRespuesta(respuesta);
}

export async function eliminarEquipo(token: string, id: number) {
  try {
    return await eliminarEquipoDirecto(token, id);
  } catch (err) {
    const errorHttp = err as Error & { status?: number };
    if (errorHttp?.status !== 409) throw err;

    const datosAsignaciones = await listarAsignaciones(token);
    const idsAsignaciones = extraerIdsAsignacionesEquipo(datosAsignaciones, id);
    if (idsAsignaciones.length === 0) throw err;

    for (const idAsignacion of idsAsignaciones) {
      await eliminarAsignacion(token, idAsignacion);
    }

    return eliminarEquipoDirecto(token, id);
  }
}

// --- ASIGNACIONES ---

export async function listarAsignaciones(token: string) {
  const respuesta = await fetch(`${API}/asignaciones`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const datos = await procesarRespuesta(respuesta);
  return extraerLista(datos);
}

export async function obtenerAsignacion(token: string, id: number) {
  const respuesta = await fetch(`${API}/asignaciones/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return procesarRespuesta(respuesta);
}

export async function crearAsignacion(
  token: string,
  datos: Record<string, unknown>
) {
  const respuesta = await fetch(`${API}/asignaciones`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return procesarRespuesta(respuesta);
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: Record<string, unknown>
) {
  const respuesta = await fetch(`${API}/asignaciones/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return procesarRespuesta(respuesta);
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Record<string, unknown>
) {
  const respuesta = await fetch(`${API}/asignaciones/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(cambios),
  });
  return procesarRespuesta(respuesta);
}

export async function eliminarAsignacion(token: string, id: number) {
  const respuesta = await fetch(`${API}/asignaciones/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return procesarRespuesta(respuesta);
}
