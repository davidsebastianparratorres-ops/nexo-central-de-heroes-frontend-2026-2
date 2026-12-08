"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/operaciones";
import { asignarEquipo } from "../lib/consultas";
import { equipoSchema } from "../lib/formulario";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import type { Heroe } from "../../../packages/dominio/tipos";

type Props = {
  misionId: number;
  catalogo?: Heroe[];
  presupuestoMision?: number;
  objetivoMision?: number;
  rolesRequeridos?: string[];
};

type ErrorConEstado = Error & {
  status?: number;
  campos?: Record<string, string>;
};

const formularioEquipoSchema = z.object({
  nombre: equipoSchema.shape.nombre,
  integrantes: z
    .array(
      z.object({
        heroeId: z
          .number({ message: "Selecciona o escribe un ID válido." })
          .int("El ID debe ser entero.")
          .positive("El ID debe ser positivo."),
      })
    )
    .min(2, "Un equipo necesita al menos 2 integrantes.")
    .max(4, "Un equipo admite como máximo 4 integrantes.")
    .refine(
      (lista) =>
        new Set(lista.map((item) => item.heroeId)).size === lista.length,
      { message: "No se permiten integrantes repetidos." }
    ),
});

type ValoresFormularioEquipo = z.infer<typeof formularioEquipoSchema>;

export function PanelEquipo({
  misionId,
  catalogo = [],
  presupuestoMision,
  objetivoMision,
  rolesRequeridos = [],
}: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();

  const [mensajeEstado, setMensajeEstado] = useState("");
  const [errorServidor, setErrorServidor] = useState("");
  const [equipoCreado, setEquipoCreado] = useState<Equipo | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [errorAsignacion, setErrorAsignacion] = useState("");
  const [seleccionImportada, setSeleccionImportada] = useState("");
  const [errorImportacion, setErrorImportacion] = useState("");

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ValoresFormularioEquipo>({
    resolver: zodResolver(formularioEquipoSchema),
    defaultValues: {
      nombre: "",
      integrantes: ids.map((heroeId) => ({ heroeId })),
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "integrantes",
  });

  useEffect(() => {
    replace(ids.map((heroeId) => ({ heroeId })));
  }, [ids, replace]);

  const integrantesActuales = watch("integrantes") ?? [];
  const idsSeleccionados = integrantesActuales
    .map((item) => Number(item.heroeId))
    .filter((n) => Number.isInteger(n) && n > 0);

  const heroesEquipo = catalogo.filter((h) => idsSeleccionados.includes(h.id));
  const resumen = resumirEquipo(heroesEquipo);

  const rolesFaltantes = rolesRequeridos.filter(
    (rol) => !resumen.roles.includes(rol)
  );
  const superaPresupuesto =
    typeof presupuestoMision === "number" && resumen.coste > presupuestoMision;
  const faltaPotencia =
    typeof objetivoMision === "number" && resumen.potencia < objetivoMision;

  function manejarImportarSeleccion() {
    setErrorImportacion("");
    try {
      const crudo: unknown = JSON.parse(seleccionImportada);
      const idsLimpios = normalizarIds(crudo);
      if (idsLimpios.length === 0) {
        setErrorImportacion(
          "La selección importada no contiene IDs enteros positivos válidos."
        );
        return;
      }
      despachar({ tipo: "vaciar" });
      for (const id of idsLimpios) {
        despachar({ tipo: "añadir", id });
      }
      setSeleccionImportada("");
    } catch {
      setErrorImportacion(
        "Formato inválido. Pega un arreglo JSON de IDs, por ejemplo: [1, 3, 5]."
      );
    }
  }

  async function ejecutarAsignacion(equipoId: number) {
    if (!sesion?.token) return;
    setAsignando(true);
    setErrorAsignacion("");
    try {
      await asignarEquipo(sesion.token, { equipoId, misionId });
      setMensajeEstado("Equipo guardado");
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      if (errorHttp?.status === 401) {
        limpiarSesion();
        return;
      }
      setErrorAsignacion(
        errorHttp?.message || "No se pudo asignar el equipo por GraphQL."
      );
    } finally {
      setAsignando(false);
    }
  }

  async function onSubmit(valores: ValoresFormularioEquipo) {
    setMensajeEstado("");
    setErrorServidor("");
    setErrorAsignacion("");
    setEquipoCreado(null);

    if (!sesion?.token) {
      setErrorServidor("Debes iniciar sesión para guardar un equipo.");
      return;
    }

    const validacion = equipoSchema.safeParse({
      nombre: valores.nombre,
      integrantes: valores.integrantes.map((item) => item.heroeId),
    });

    if (!validacion.success) {
      setErrorServidor("Revisa los campos del formulario antes de enviar.");
      return;
    }

    if (superaPresupuesto) {
      setErrorServidor(
        `El coste (${resumen.coste}) supera el presupuesto de la misión (${presupuestoMision}).`
      );
      return;
    }

    if (faltaPotencia) {
      setErrorServidor(
        `La potencia (${resumen.potencia}) no alcanza el objetivo (${objetivoMision}).`
      );
      return;
    }

    if (rolesFaltantes.length > 0) {
      setErrorServidor(
        `Faltan roles requeridos: ${rolesFaltantes.join(", ")}.`
      );
      return;
    }

    try {
      const respuestaApi: unknown = await crearEquipo(
        sesion.token,
        validacion.data
      );

      const candidato =
        typeof respuestaApi === "object" &&
        respuestaApi !== null &&
        "equipo" in respuestaApi
          ? respuestaApi.equipo
          : respuestaApi;

      const interpretado = interpretarEquipo(candidato);

      if (!interpretado.ok) {
        setErrorServidor(
          `Error de formato en la respuesta del servidor: ${interpretado.error}`
        );
        return;
      }

      const equipoValido = interpretado.equipo;
      setEquipoCreado(equipoValido);
      await ejecutarAsignacion(equipoValido.id);
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      if (errorHttp?.status === 401) {
        limpiarSesion();
        return;
      }
      if (errorHttp?.campos?.nombre) {
        setError("nombre", { message: errorHttp.campos.nombre });
      }
      const detalle = errorHttp?.message || "No se pudo guardar el equipo.";
      setErrorServidor(
        errorHttp?.status ? `${detalle} (${errorHttp.status})` : detalle
      );
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {idsSeleccionados.length} de 4 héroes
      </p>

      {heroesEquipo.length > 0 && (
        <section aria-label="Resumen del escuadrón">
          <p>
            Coste: <strong>{resumen.coste}</strong>
            {typeof presupuestoMision === "number"
              ? ` / ${presupuestoMision}`
              : ""}{" "}
            · Potencia: <strong>{resumen.potencia}</strong>
            {typeof objetivoMision === "number" ? ` / ${objetivoMision}` : ""}
          </p>
          <p>
            Roles:{" "}
            {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
          </p>
        </section>
      )}

      <div>
        <label htmlFor="importar-ids">Importar selección de IDs (JSON)</label>
        <input
          id="importar-ids"
          type="text"
          value={seleccionImportada}
          onChange={(e) => setSeleccionImportada(e.target.value)}
          placeholder="Ej. [2, 5, 9]"
        />
        <button type="button" onClick={manejarImportarSeleccion}>
          Importar IDs
        </button>
        {errorImportacion && <p role="alert">{errorImportacion}</p>}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            type="text"
            placeholder="Ej. Equipo norte"
            aria-invalid={Boolean(errors.nombre)}
            {...register("nombre")}
          />
          {errors.nombre && <p role="alert">{errors.nombre.message}</p>}
        </div>

        <fieldset>
          <legend>Integrantes ({fields.length} / 4)</legend>
          {fields.map((campo, indice) => {
            const errorCampo = errors.integrantes?.[indice]?.heroeId;
            return (
              <div key={campo.id}>
                <label htmlFor={`integrante-${indice}`}>
                  Integrante #{indice + 1} (ID)
                </label>
                <input
                  id={`integrante-${indice}`}
                  type="number"
                  min={1}
                  aria-invalid={Boolean(errorCampo)}
                  {...register(`integrantes.${indice}.heroeId`, {
                    valueAsNumber: true,
                  })}
                />
                <button
                  type="button"
                  onClick={() => {
                    const idActual = integrantesActuales[indice]?.heroeId;
                    remove(indice);
                    if (typeof idActual === "number" && ids.includes(idActual)) {
                      despachar({ tipo: "retirar", id: idActual });
                    }
                  }}
                >
                  Retirar
                </button>
                {errorCampo && <p role="alert">{errorCampo.message}</p>}
              </div>
            );
          })}

          {fields.length < 4 && (
            <button type="button" onClick={() => append({ heroeId: 1 })}>
              Añadir integrante
            </button>
          )}

          {errors.integrantes?.message && (
            <p role="alert">{errors.integrantes.message}</p>
          )}
          {errors.integrantes?.root?.message && (
            <p role="alert">{errors.integrantes.root.message}</p>
          )}
        </fieldset>

        {!sesion ? (
          <p>
            Sesión inactiva. <Link href="/ingresar">Ingresar</Link>
          </p>
        ) : (
          <button
            type="submit"
            className="boton-primario"
            disabled={isSubmitting || asignando}
          >
            {isSubmitting || asignando ? "Guardando…" : "Guardar equipo"}
          </button>
        )}

        {mensajeEstado && <p role="status">{mensajeEstado}</p>}
        {errorServidor && <p role="alert">{errorServidor}</p>}

        {equipoCreado && (
          <div>
            <p>
              Confirmado #{equipoCreado.id}: {equipoCreado.nombre} (coste{" "}
              {equipoCreado.coste}, potencia {equipoCreado.potencia})
            </p>
            <button
              type="button"
              disabled={asignando}
              onClick={() => ejecutarAsignacion(equipoCreado.id)}
            >
              {asignando ? "Asignando…" : "Asignar"}
            </button>
          </div>
        )}

        {errorAsignacion && (
          <div role="alert">
            <p>{errorAsignacion}</p>
            {equipoCreado && (
              <button
                type="button"
                disabled={asignando}
                onClick={() => ejecutarAsignacion(equipoCreado.id)}
              >
                Reintentar
              </button>
            )}
          </div>
        )}
      </form>
    </aside>
  );
}