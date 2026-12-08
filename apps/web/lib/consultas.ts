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