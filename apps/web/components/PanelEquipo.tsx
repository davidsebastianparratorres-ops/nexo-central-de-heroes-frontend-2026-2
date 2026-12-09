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
import styles from "./PanelEquipo.module.css";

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
      }),
    )
    .min(2, "Un equipo necesita al menos 2 integrantes.")
    .max(4, "Un equipo admite como máximo 4 integrantes.")
    .refine(
      (lista) =>
        new Set(lista.map((item) => item.heroeId)).size === lista.length,
      { message: "No se permiten integrantes repetidos." },
    ),
});

type ValoresFormularioEquipo = z.infer<typeof formularioEquipoSchema>;

export function PanelEquipo({
  misionId,
  catalogo = [],
  presupuestoMision = 100,
  objetivoMision = 180,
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

  const { fields, replace } = useFieldArray({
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
    (rol) => !resumen.roles.includes(rol),
  );
  const superaPresupuesto = resumen.coste > presupuestoMision;
  const faltaPotencia = resumen.potencia < objetivoMision;
  const cantidadValida =
    idsSeleccionados.length >= 2 && idsSeleccionados.length <= 4;

  function manejarImportarSeleccion() {
    setErrorImportacion("");
    try {
      const crudo: unknown = JSON.parse(seleccionImportada);
      const idsLimpios = normalizarIds(crudo);
      if (idsLimpios.length === 0) {
        setErrorImportacion(
          "La selección importada no contiene IDs enteros positivos válidos.",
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
        "Formato inválido. Pega un arreglo JSON de IDs, por ejemplo: [1, 3, 5].",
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
        setErrorAsignacion(
          "La sesión expiró. Inicia sesión para asignar el equipo.",
        );
        limpiarSesion();
        return;
      }
      setErrorAsignacion(
        errorHttp?.message || "No se pudo asignar el equipo por GraphQL.",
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
        `El coste (${resumen.coste}) supera el presupuesto de la misión (${presupuestoMision}).`,
      );
      return;
    }

    if (faltaPotencia) {
      setErrorServidor(
        `La potencia (${resumen.potencia}) no alcanza el objetivo (${objetivoMision}).`,
      );
      return;
    }

    if (rolesFaltantes.length > 0) {
      setErrorServidor(
        `Faltan roles requeridos: ${rolesFaltantes.join(", ")}.`,
      );
      return;
    }

    try {
      const respuestaApi: unknown = await crearEquipo(
        sesion.token,
        validacion.data,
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
          `Error de formato en la respuesta del servidor: ${interpretado.error}`,
        );
        return;
      }

      const equipoValido = interpretado.equipo;
      setEquipoCreado(equipoValido);
      setMensajeEstado("Equipo guardado");
      await ejecutarAsignacion(equipoValido.id);
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      if (errorHttp?.status === 401) {
        setErrorServidor(
          "La sesión expiró. Inicia sesión para guardar el equipo.",
        );
        limpiarSesion();
        return;
      }
      if (errorHttp?.campos?.nombre) {
        setError("nombre", { message: errorHttp.campos.nombre });
      }
      const detalle = errorHttp?.message || "No se pudo guardar el equipo.";
      setErrorServidor(
        errorHttp?.status ? `${detalle} (${errorHttp.status})` : detalle,
      );
    }
  }

  return (
    <aside className={styles.panel} aria-label="Tu equipo">
      <div className={styles.cabecera}>
        <span className="kicker">Planificador de misión</span>
        <span className={styles.insigniaEstado}>En preparación</span>
      </div>

      <div className={styles.cajaMision}>
        <p className={styles.metaMision}>
          2–4 héroes · Máx. {presupuestoMision} cr. · Mín. {objetivoMision} pts
        </p>
        {rolesRequeridos.length > 0 && (
          <p className={styles.rolesMision}>
            Roles: {rolesRequeridos.join(" + ")}
          </p>
        )}
      </div>

      <div className={styles.seccionPuestos}>
        <div className={styles.cabeceraPuestos}>
          <h2 className={styles.tituloPuestos}>
            Tu formación {idsSeleccionados.length}/4
          </h2>
          {ids.length > 0 && (
            <button
              type="button"
              className={styles.botonVaciar}
              onClick={() => despachar({ tipo: "vaciar" })}
            >
              Vaciar
            </button>
          )}
        </div>

        <div className={styles.listaPuestos}>
          {[0, 1, 2, 3].map((indice) => {
            const heroeId = idsSeleccionados[indice];
            const heroe =
              typeof heroeId === "number"
                ? catalogo.find((h) => h.id === heroeId)
                : undefined;

            if (typeof heroeId !== "number") {
              return (
                <div key={indice} className={styles.filaPuestoVacio}>
                  <span aria-hidden="true">+</span>
                  <span>Recluta un agente (Plaza {indice + 1})</span>
                </div>
              );
            }

            return (
              <div key={indice} className={styles.filaPuestoOcupado}>
                <div className={styles.infoPuesto}>
                  <span className={styles.nombrePuesto}>
                    {heroe ? heroe.nombre : `Agente #${heroeId}`}
                  </span>
                  {heroe && (
                    <span className={styles.detallePuesto}>
                      {heroe.rol} · {heroe.coste} cr.
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className={styles.botonRetirar}
                  onClick={() => despachar({ tipo: "retirar", id: heroeId })}
                >
                  Retirar
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <section className={styles.metricas} aria-label="Resumen del escuadrón">
        <div className={styles.filaMetrica}>
          <div className={styles.cabeceraMetrica}>
            <span>Presupuesto</span>
            <span
              className={`${styles.cifraMetrica} ${
                superaPresupuesto ? styles.cifraExcedida : ""
              }`}
            >
              {resumen.coste} / {presupuestoMision} cr.
            </span>
          </div>
          <progress
            className={styles.barraProgreso}
            value={Math.min(resumen.coste, presupuestoMision)}
            max={presupuestoMision}
          />
        </div>

        <div className={styles.filaMetrica}>
          <div className={styles.cabeceraMetrica}>
            <span>Potencia del equipo</span>
            <span className={styles.cifraMetrica}>
              {resumen.potencia} / {objetivoMision}
            </span>
          </div>
          <progress
            className={styles.barraProgreso}
            value={Math.min(resumen.potencia, objetivoMision)}
            max={objetivoMision}
          />
        </div>

        <ul className={styles.checklist}>
          <li
            className={
              cantidadValida ? styles.itemCumplido : styles.itemPendiente
            }
          >
            {cantidadValida ? "✓" : "○"} {idsSeleccionados.length} de 4 plazas ·
            mínimo 2
          </li>
          <li
            className={
              !superaPresupuesto ? styles.itemCumplido : styles.itemPendiente
            }
          >
            {!superaPresupuesto ? "✓" : "○"}{" "}
            {Math.max(0, presupuestoMision - resumen.coste)} créditos
            disponibles
          </li>
          <li
            className={
              !faltaPotencia ? styles.itemCumplido : styles.itemPendiente
            }
          >
            {!faltaPotencia ? "✓" : "○"}{" "}
            {faltaPotencia
              ? `Faltan ${objetivoMision - resumen.potencia} puntos de potencia`
              : "Objetivo de potencia alcanzado"}
          </li>
          {rolesRequeridos.map((rol) => {
            const cubierto = resumen.roles.includes(rol);
            return (
              <li
                key={rol}
                className={
                  cubierto ? styles.itemCumplido : styles.itemPendiente
                }
              >
                {cubierto ? "✓" : "○"} {rol}
              </li>
            );
          })}
        </ul>
      </section>

      <div className={styles.grupoCampo}>
        <label className={styles.etiqueta} htmlFor="importar-ids">
          Importar selección de IDs (JSON)
        </label>
        <div className={styles.filaImportar}>
          <input
            id="importar-ids"
            className={styles.entrada}
            type="text"
            value={seleccionImportada}
            onChange={(e) => setSeleccionImportada(e.target.value)}
            placeholder="Ej. [2, 5, 9]"
          />
          <button
            type="button"
            className={styles.botonSecundario}
            onClick={manejarImportarSeleccion}
          >
            Importar IDs
          </button>
        </div>
        {errorImportacion && (
          <p className={styles.errorCampo} role="alert">
            {errorImportacion}
          </p>
        )}
      </div>

      <form
        className={styles.formulario}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className={styles.grupoCampo}>
          <label className={styles.etiqueta} htmlFor="nombre-equipo">
            Nombre del equipo
          </label>
          <input
            id="nombre-equipo"
            className={styles.entrada}
            type="text"
            placeholder="Ej. Equipo norte"
            aria-invalid={Boolean(errors.nombre)}
            {...register("nombre")}
          />
          {errors.nombre && (
            <p className={styles.errorCampo} role="alert">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <div className={styles.soloLectores} aria-hidden="true">
          {fields.map((campo, indice) => (
            <input
              key={campo.id}
              type="hidden"
              {...register(`integrantes.${indice}.heroeId`, {
                valueAsNumber: true,
              })}
            />
          ))}
        </div>

        {errors.integrantes?.message && (
          <p className={styles.errorCampo} role="alert">
            {errors.integrantes.message}
          </p>
        )}
        {errors.integrantes?.root?.message && (
          <p className={styles.errorCampo} role="alert">
            {errors.integrantes.root.message}
          </p>
        )}

        {!sesion?.token && (
          <p className={styles.avisoSesion}>
            Sesión inactiva.{" "}
            <Link href="/ingresar" className={styles.enlaceSesion}>
              Ingresar
            </Link>
          </p>
        )}

        <button
          type="submit"
          className={`boton-primario ${styles.botonGuardar}`}
          aria-label="Guardar equipo"
          aria-busy={isSubmitting || asignando}
          disabled={!sesion?.token || isSubmitting || asignando}
        >
          {isSubmitting
            ? "Guardando…"
            : asignando
              ? "Asignando…"
              : "Guardar equipo"}
        </button>

        {mensajeEstado && (
          <p className={styles.estadoOk} role="status">
            {mensajeEstado}
          </p>
        )}

        {errorServidor && (
          <p className={styles.errorCampo} role="alert">
            {errorServidor}
          </p>
        )}

        {equipoCreado && (
          <div className={styles.cajaConfirmado}>
            <p className={styles.textoConfirmado}>
              Confirmado #{equipoCreado.id}: {equipoCreado.nombre} (coste{" "}
              {equipoCreado.coste}, potencia {equipoCreado.potencia})
            </p>
            <button
              type="button"
              className={styles.botonSecundario}
              disabled={asignando}
              onClick={() => ejecutarAsignacion(equipoCreado.id)}
            >
              {asignando ? "Asignando…" : "Asignar a la misión"}
            </button>
          </div>
        )}

        {errorAsignacion && (
          <div className={styles.cajaConfirmado} role="alert">
            <p className={styles.errorCampo}>{errorAsignacion}</p>
            {equipoCreado && (
              <button
                type="button"
                className={styles.botonSecundario}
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
