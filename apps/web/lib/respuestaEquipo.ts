export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export type ResultadoEquipo =
  | { ok: true; equipo: Equipo }
  | { ok: false; error: string };

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNumeroFinitoNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  if (
    !("id" in valor) ||
    !("usuarioId" in valor) ||
    !("nombre" in valor) ||
    !("integrantes" in valor) ||
    !("coste" in valor) ||
    !("potencia" in valor) ||
    !("roles" in valor)
  ) {
    return false;
  }

  if (!esEnteroPositivo(valor.id)) {
    return false;
  }

  if (!esEnteroPositivo(valor.usuarioId)) {
    return false;
  }

  if (typeof valor.nombre !== "string") {
    return false;
  }

  if (
    !Array.isArray(valor.integrantes) ||
    !valor.integrantes.every(esEnteroPositivo)
  ) {
    return false;
  }

  if (!esNumeroFinitoNoNegativo(valor.coste)) {
    return false;
  }

  if (!esNumeroFinitoNoNegativo(valor.potencia)) {
    return false;
  }

  if (
    !Array.isArray(valor.roles) ||
    !valor.roles.every((rol): rol is string => typeof rol === "string")
  ) {
    return false;
  }

  return true;
}

export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }
  return { ok: false, error: "Respuesta inválida" };
}