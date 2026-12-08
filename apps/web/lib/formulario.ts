import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(60, "El nombre no puede superar 60 caracteres."),
  integrantes: z
    .array(
      z
        .number({ message: "Cada integrante debe ser un ID numérico." })
        .int("El ID debe ser un número entero.")
        .positive("El ID debe ser un entero positivo.")
    )
    .min(2, "Un equipo necesita al menos 2 integrantes.")
    .max(4, "Un equipo admite como máximo 4 integrantes.")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "No se permiten integrantes repetidos.",
    }),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData) {
  const rawNombre = form.get("nombre");
  const nombre = typeof rawNombre === "string" ? rawNombre : "";

  const integrantes = form.getAll("integrantes").map((valor) => {
    if (typeof valor !== "string") return Number.NaN;
    const limpio = valor.trim();
    return limpio === "" ? Number.NaN : Number(limpio);
  });

  return equipoSchema.safeParse({
    nombre,
    integrantes,
  });
}