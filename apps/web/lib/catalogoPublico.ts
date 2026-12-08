import type { Heroe } from "../../../packages/dominio/tipos";
import { crearCacheCatalogo } from "./cacheCatalogo";

const API_V2 = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

type RespuestaPaginadaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

async function descargarCatalogoCompleto(): Promise<Heroe[]> {
  const acumulados: Heroe[] = [];
  let siguienteUrl: string | null = `${API_V2}/heroes?pagina=1`;

  while (siguienteUrl) {
    const respuesta = await fetch(siguienteUrl);
    if (!respuesta.ok) {
      throw new Error(`Error al cargar el catálogo (${respuesta.status})`);
    }
    const datos = (await respuesta.json()) as RespuestaPaginadaHeroes;
    if (Array.isArray(datos.results)) {
      acumulados.push(...datos.results);
    }
    siguienteUrl = datos.next;
  }

  return acumulados;
}

export const cacheCatalogoPublico = crearCacheCatalogo(
  descargarCatalogoCompleto
);