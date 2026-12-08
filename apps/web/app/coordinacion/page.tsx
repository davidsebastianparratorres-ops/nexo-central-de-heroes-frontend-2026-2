"use client";

import { useState } from "react";
import Link from "next/link";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSesion } from "../../context/sesion";
import { API_NEXO } from "../../lib/config";

const misionSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(80, "El nombre no puede superar 80 caracteres."),
  lugar: z
    .string()
    .trim()
    .min(2, "Indica el lugar de la misión."),
  presupuesto: z
    .number({ message: "Ingresa un presupuesto numérico." })
    .int("El presupuesto debe ser entero.")
    .min(1, "El presupuesto mínimo es 1.")
    .max(1000, "El presupuesto máximo es 1000."),
  objetivo: z
    .number({ message: "Ingresa un objetivo numérico." })
    .int("El objetivo debe ser entero.")
    .min(1, "El objetivo mínimo es 1.")
    .max(400, "El objetivo máximo es 400."),
  rolesRequeridos: z
    .array(
      z.object({
        rol: z.string().trim().min(2, "Escribe un rol válido."),
      })
    )
    .min(1, "Agrega al menos un rol requerido.")
    .refine(
      (lista) => {
        const normalizados = lista.map((r) => r.rol.trim().toLowerCase());
        return new Set(normalizados).size === normalizados.length;
      },
      { message: "Los roles requeridos no pueden repetirse." }
    ),
});

type ValoresMision = z.infer<typeof misionSchema>;

type MisionCreada = {
  id: number;
  nombre: string;
  lugar: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

export default function Coordinacion() {
  const { sesion, limpiarSesion } = useSesion();
  const [misionCreada, setMisionCreada] = useState<MisionCreada | null>(null);
  const [errorServidor, setErrorServidor] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ValoresMision>({
    resolver: zodResolver(misionSchema),
    defaultValues: {
      nombre: "",
      lugar: "",
      presupuesto: 100,
      objetivo: 150,
      rolesRequeridos: [{ rol: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rolesRequeridos",
  });

  async function onSubmit(valores: ValoresMision) {
    setMisionCreada(null);
    setErrorServidor("");

    if (!sesion?.token) {
      setErrorServidor("Debes iniciar sesión para publicar una misión.");
      return;
    }

    const payload = {
      nombre: valores.nombre.trim(),
      lugar: valores.lugar.trim(),
      presupuesto: valores.presupuesto,
      objetivo: valores.objetivo,
      rolesRequeridos: valores.rolesRequeridos.map((r) => r.rol.trim()),
    };

    try {
      const base = API_NEXO.replace(/\/+$/, "");
      const respuesta = await fetch(`${base}/misiones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sesion.token}`,
        },
        body: JSON.stringify(payload),
      });

      let datos: Record<string, unknown> = {};
      try {
        datos = (await respuesta.json()) as Record<string, unknown>;
      } catch {
        datos = {};
      }

      if (respuesta.status === 401) {
        limpiarSesion();
        return;
      }

      if (respuesta.status === 403) {
        setErrorServidor("Acceso denegado");
        return;
      }

      if (!respuesta.ok) {
        const errObj = (datos.error ?? datos) as {
          mensaje?: string;
          campos?: Record<string, string>;
        };
        if (errObj.campos && typeof errObj.campos === "object") {
          for (const [campo, msg] of Object.entries(errObj.campos)) {
            if (
              campo === "nombre" ||
              campo === "lugar" ||
              campo === "presupuesto" ||
              campo === "objetivo"
            ) {
              setError(campo, { message: String(msg) });
            }
          }
        }
        setErrorServidor(
          errObj.mensaje ?? `Error HTTP: ${respuesta.status}`
        );
        return;
      }

      setMisionCreada(datos as unknown as MisionCreada);
      reset();
    } catch (err) {
      setErrorServidor(
        err instanceof Error ? err.message : "Error de red al publicar misión."
      );
    }
  }

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>

      {!sesion ? (
        <p>
          Necesitas iniciar sesión para acceder a coordinación.{" "}
          <Link href="/ingresar">Ir a ingresar</Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="mision-nombre">Nombre de la misión</label>
            <input
              id="mision-nombre"
              type="text"
              aria-invalid={Boolean(errors.nombre)}
              {...register("nombre")}
            />
            {errors.nombre && <p role="alert">{errors.nombre.message}</p>}
          </div>

          <div>
            <label htmlFor="mision-lugar">Lugar</label>
            <input
              id="mision-lugar"
              type="text"
              aria-invalid={Boolean(errors.lugar)}
              {...register("lugar")}
            />
            {errors.lugar && <p role="alert">{errors.lugar.message}</p>}
          </div>

          <div>
            <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
            <input
              id="mision-presupuesto"
              type="number"
              min={1}
              max={1000}
              aria-invalid={Boolean(errors.presupuesto)}
              {...register("presupuesto", { valueAsNumber: true })}
            />
            {errors.presupuesto && (
              <p role="alert">{errors.presupuesto.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="mision-objetivo">Objetivo (1 a 400)</label>
            <input
              id="mision-objetivo"
              type="number"
              min={1}
              max={400}
              aria-invalid={Boolean(errors.objetivo)}
              {...register("objetivo", { valueAsNumber: true })}
            />
            {errors.objetivo && <p role="alert">{errors.objetivo.message}</p>}
          </div>

          <fieldset>
            <legend>Roles requeridos</legend>
            {fields.map((campo, indice) => {
              const errorRol = errors.rolesRequeridos?.[indice]?.rol;
              return (
                <div key={campo.id}>
                  <label htmlFor={`rol-${indice}`}>Rol #{indice + 1}</label>
                  <input
                    id={`rol-${indice}`}
                    type="text"
                    aria-invalid={Boolean(errorRol)}
                    {...register(`rolesRequeridos.${indice}.rol`)}
                  />
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(indice)}>
                      Quitar
                    </button>
                  )}
                  {errorRol && <p role="alert">{errorRol.message}</p>}
                </div>
              );
            })}
            <button type="button" onClick={() => append({ rol: "" })}>
              Añadir rol
            </button>
            {errors.rolesRequeridos?.message && (
              <p role="alert">{errors.rolesRequeridos.message}</p>
            )}
            {errors.rolesRequeridos?.root?.message && (
              <p role="alert">{errors.rolesRequeridos.root.message}</p>
            )}
          </fieldset>

          {errorServidor && <p role="alert">{errorServidor}</p>}

          <button
            type="submit"
            className="boton-primario"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Publicando…" : "Publicar misión"}
          </button>
        </form>
      )}

      {misionCreada && (
        <section role="status" aria-label="Misión creada">
          <h2>Misión creada: {misionCreada.nombre}</h2>
          <p>
            Lugar: {misionCreada.lugar} · Presupuesto:{" "}
            {misionCreada.presupuesto} · Objetivo: {misionCreada.objetivo}
          </p>
        </section>
      )}
    </main>
  );
}