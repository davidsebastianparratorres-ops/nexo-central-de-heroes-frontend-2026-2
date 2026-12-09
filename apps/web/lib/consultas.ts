export type HeroeMision = {
  id: number;
  nombre: string;
  rol: string;
};

export type MisionDetalle = {
  nombre: string;
  lugar: {
    nombre: string;
  };
  heroes: HeroeMision[];
};

export type MisionVinculada = {
  id: number;
  nombre: string;
};

export type HeroeDetalle = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  poder: string;
  biografia?: string;
  fuerza: number;
  intelecto: number;
  velocidad: number;
  arte?: {
    retrato: string;
    cuerpoCompleto?: string;
    columna: number;
    fila: number;
    columnas: number;
    filas: number;
  };
  misiones?: MisionVinculada[];
};

export type EntradaAsignar = {
  equipoId: number;
  misionId: number;
};

export type ResultadoAsignar = {
  id: number;
  equipoId: number;
  misionId: number;
};

export const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

async function ejecutarGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  let cuerpo: Record<string, unknown> | null = null;
  try {
    cuerpo = (await respuesta.json()) as Record<string, unknown>;
  } catch {
    cuerpo = null;
  }

  if (!respuesta.ok) {
    const erroresGql = Array.isArray(cuerpo?.errors)
      ? (cuerpo.errors as Array<{ message?: string }>)
      : [];
    const mensajeGql = erroresGql
      .map((e) => e?.message)
      .filter((m): m is string => typeof m === "string" && m.length > 0)
      .join("; ");

    const errApi =
      cuerpo && typeof cuerpo.error === "object" && cuerpo.error !== null
        ? (cuerpo.error as { mensaje?: string }).mensaje
        : undefined;

    const mensaje =
      mensajeGql || errApi || `Error HTTP: ${respuesta.status}`;
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }

  if (cuerpo && Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
    const errores = cuerpo.errors as Array<{ message?: string }>;
    const mensaje =
      errores
        .map((e) => e?.message)
        .filter((m): m is string => typeof m === "string" && m.length > 0)
        .join("; ") || "Error en la operación GraphQL";
    throw new Error(mensaje);
  }

  if (!cuerpo || typeof cuerpo.data !== "object" || cuerpo.data === null) {
    throw new Error("Respuesta GraphQL sin datos");
  }

  return cuerpo.data as T;
}

export async function consultarHeroe(id: number): Promise<HeroeDetalle> {
  const respuesta = await fetch(`${API}/heroes/${id}`);
  const datos: unknown = await respuesta.json();

  if (!respuesta.ok) {
    const errorApi =
      esObjeto(datos) && esObjeto(datos.error) ? datos.error.mensaje : undefined;
    const mensaje =
      typeof errorApi === "string"
        ? errorApi
        : `Error HTTP: ${respuesta.status}`;
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }

  if (
    !esObjeto(datos) ||
    typeof datos.id !== "number" ||
    !Number.isInteger(datos.id) ||
    typeof datos.nombre !== "string" ||
    typeof datos.rol !== "string" ||
    typeof datos.coste !== "number" ||
    typeof datos.poder !== "string" ||
    typeof datos.fuerza !== "number" ||
    typeof datos.inteligencia !== "number" ||
    typeof datos.velocidad !== "number"
  ) {
    throw new Error("La respuesta del servidor contiene un héroe inválido.");
  }

  let arte: HeroeDetalle["arte"];
  if (datos.arte !== undefined && datos.arte !== null) {
    if (
      !esObjeto(datos.arte) ||
      typeof datos.arte.retrato !== "string" ||
      typeof datos.arte.columna !== "number" ||
      typeof datos.arte.fila !== "number" ||
      typeof datos.arte.columnas !== "number" ||
      typeof datos.arte.filas !== "number" ||
      (datos.arte.cuerpoCompleto !== undefined &&
        typeof datos.arte.cuerpoCompleto !== "string")
    ) {
      throw new Error("El héroe contiene datos de arte inválidos.");
    }

    arte = {
      retrato: datos.arte.retrato,
      ...(typeof datos.arte.cuerpoCompleto === "string"
        ? { cuerpoCompleto: datos.arte.cuerpoCompleto }
        : {}),
      columna: datos.arte.columna,
      fila: datos.arte.fila,
      columnas: datos.arte.columnas,
      filas: datos.arte.filas,
    };
  }

  let misiones: MisionVinculada[] | undefined;
  if (datos.misiones !== undefined) {
    if (!Array.isArray(datos.misiones)) {
      throw new Error("El héroe contiene una lista de misiones inválida.");
    }

    misiones = datos.misiones.map((mision: unknown, indice) => {
      if (
        !esObjeto(mision) ||
        typeof mision.id !== "number" ||
        typeof mision.nombre !== "string"
      ) {
        throw new Error(`La misión vinculada ${indice + 1} es inválida.`);
      }

      return { id: mision.id, nombre: mision.nombre };
    });
  }

  return {
    id: datos.id,
    nombre: datos.nombre,
    rol: datos.rol,
    coste: datos.coste,
    poder: datos.poder,
    ...(typeof datos.descripcion === "string"
      ? { biografia: datos.descripcion }
      : {}),
    fuerza: datos.fuerza,
    intelecto: datos.inteligencia,
    velocidad: datos.velocidad,
    ...(arte ? { arte } : {}),
    ...(misiones ? { misiones } : {}),
  };
}

const CONSULTA_MISION = `
  query ConsultarMision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar {
        nombre
      }
      heroes {
        id
        nombre
        rol
      }
    }
  }
`;

const MUTACION_ASIGNAR_EQUIPO = `
  mutation AsignarEquipo($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

export async function consultarMision(id: number): Promise<MisionDetalle> {
  const data = await ejecutarGraphQL<{ mision: MisionDetalle }>(
    CONSULTA_MISION,
    { id }
  );
  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: EntradaAsignar
): Promise<ResultadoAsignar> {
  const data = await ejecutarGraphQL<{ asignarEquipo: ResultadoAsignar }>(
    MUTACION_ASIGNAR_EQUIPO,
    { input },
    token
  );
  return data.asignarEquipo;
}