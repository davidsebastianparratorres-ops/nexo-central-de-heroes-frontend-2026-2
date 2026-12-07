import { z } from "zod";
import type { Heroe } from "./tipos";

export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; datos: T };

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

export const arteHeroeSchema = z.object({
  retrato: z.string(),
  columna: z.number(),
  fila: z.number(),
  columnas: z.number(),
  filas: z.number(),
});

export const heroeSchema: z.ZodType<Heroe> = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: arteHeroeSchema.optional(),
});

export const catalogoRespuestaSchema = z.object({
  heroes: z.array(heroeSchema),
});

export type ResultadoValidacionCatalogo =
  | { ok: true; heroes: Heroe[] }
  | { ok: false; error: string };

export function validarCatalogo(datos: unknown): ResultadoValidacionCatalogo {
  const resultado = catalogoRespuestaSchema.safeParse(datos);
  if (!resultado.success) {
    const detalle = resultado.error.issues
      .map((issue) => `${issue.path.join(".") || "raíz"}: ${issue.message}`)
      .join(" | ");
    return { ok: false, error: `Catálogo inválido (${detalle})` };
  }
  return { ok: true, heroes: resultado.data.heroes };
}