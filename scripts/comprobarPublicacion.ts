async function consultarEstado(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url);
    return respuesta.status;
  } catch {
    return null;
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const baseFrontend = frontend.trim().replace(/\/+$/, "");
  const baseApi = api.trim().replace(/\/+$/, "");

  const [estadoFrontend, estadoApi] = await Promise.all([
    consultarEstado(`${baseFrontend}/catalogo`),
    consultarEstado(`${baseApi}/salud`),
  ]);

  return {
    lista: estadoFrontend === 200 && estadoApi === 200,
    frontend: estadoFrontend,
    api: estadoApi,
  };
}
