export type Credenciales = {
  usuario: string;
  clave: string;
};

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};

export type Sesion = {
  token: string;
  expiraEn: string;
  usuario: Usuario;
};

export const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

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

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  const respuesta = await fetch(`${API}/auth/registro`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
  return (await procesarRespuesta(respuesta)) as Sesion;
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const respuesta = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
  return (await procesarRespuesta(respuesta)) as Sesion;
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const respuesta = await fetch(`${API}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return (await procesarRespuesta(respuesta)) as Usuario;
}

export async function cerrarSesion(token: string): Promise<void> {
  const respuesta = await fetch(`${API}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await procesarRespuesta(respuesta);
}