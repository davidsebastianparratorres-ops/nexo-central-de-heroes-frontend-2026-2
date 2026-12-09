type ErrorHttp = Error & { status?: number };

export async function cargarCatalogoServidor(
  api: string,
  recurso: "catalogo" | "misiones" = "catalogo",
): Promise<unknown> {
  const baseNormalizada = api.replace(/\/+$/, "");
  const url = `${baseNormalizada}/${recurso}`;

  const respuesta = await fetch(url, {
    cache: "no-store",
  });

  if (!respuesta.ok) {
    const error: ErrorHttp = new Error(
      `Error HTTP ${respuesta.status} al cargar ${
        recurso === "misiones" ? "las misiones" : "el catálogo"
      }`,
    );
    error.status = respuesta.status;
    throw error;
  }

  return await respuesta.json();
}
