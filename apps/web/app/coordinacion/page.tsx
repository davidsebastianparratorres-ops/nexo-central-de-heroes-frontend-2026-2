"use client";

import { useState } from "react";
import Link from "next/link";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSesion } from "../../context/sesion";
import { API_NEXO } from "../../lib/config";
import styles from "./page.module.css";

const ROLES_SUGERIDOS = [
  "Vanguardia",
  "Control",
  "Soporte",
  "Sigilo",
  "Táctico",
];

const misionSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(80, "El nombre no puede superar 80 caracteres."),
  lugar: z
    .string()
    .trim()
    .min(2, "Indica el lugar de la misión.")
    .max(80, "El lugar no puede superar 80 caracteres."),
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
      }),
    )
    .min(1, "Agrega al menos un rol requerido.")
    .refine(
      (lista) => {
        const normalizados = lista.map((r) => r.rol.trim().toLowerCase());
        return new Set(normalizados).size === normalizados.length;
      },
      { message: "Los roles requeridos no pueden repetirse." },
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

function normalizarMisionCreada(
  datos: Record<string, unknown>,
  respaldo: Omit<MisionCreada, "id">,
): MisionCreada {
  const origen =
    datos.mision && typeof datos.mision === "object" && !Array.isArray(datos.mision)
      ? (datos.mision as Record<string, unknown>)
      : datos;

  const id =
    typeof origen.id === "number" && Number.isInteger(origen.id) ? origen.id : 0;

  const nombre =
    typeof origen.nombre === "string" && origen.nombre.trim()
      ? origen.nombre.trim()
      : respaldo.nombre;

  let lugar = respaldo.lugar;
  if (typeof origen.lugar === "string" && origen.lugar.trim()) {
    lugar = origen.lugar.trim();
  } else if (
    origen.lugar &&
    typeof origen.lugar === "object" &&
    "nombre" in origen.lugar &&
    typeof (origen.lugar as { nombre?: unknown }).nombre === "string"
  ) {
    lugar = (origen.lugar as { nombre: string }).nombre.trim() || respaldo.lugar;
  }

  const presupuesto =
    typeof origen.presupuesto === "number"
      ? origen.presupuesto
      : respaldo.presupuesto;

  const objetivo =
    typeof origen.objetivo === "number" ? origen.objetivo : respaldo.objetivo;

  const rolesCrudos =
    origen.rolesRequeridos ?? origen.roles_requeridos ?? respaldo.rolesRequeridos;
  const rolesRequeridos = Array.isArray(rolesCrudos)
    ? rolesCrudos
        .map((r) =>
          typeof r === "string"
            ? r.trim()
            : r && typeof r === "object" && "rol" in r && typeof r.rol === "string"
              ? r.rol.trim()
              : "",
        )
        .filter(Boolean)
    : respaldo.rolesRequeridos;

  return {
    id,
    nombre,
    lugar,
    presupuesto,
    objetivo,
    rolesRequeridos,
  };
}

export default function Coordinacion() {
  const { sesion, limpiarSesion } = useSesion();
  const [misionCreada, setMisionCreada] = useState<MisionCreada | null>(null);
  const [errorServidor, setErrorServidor] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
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

  const valoresEnVivo = useWatch({ control });
  const rolesActuales = (valoresEnVivo.rolesRequeridos ?? [])
    .map((r) => (r?.rol ?? "").trim())
    .filter(Boolean);

  function agregarRolSugerido(rolSugerido: string) {
    const lista = valoresEnVivo.rolesRequeridos ?? [];
    const yaExiste = lista.some(
      (item) => (item?.rol ?? "").trim().toLowerCase() === rolSugerido.toLowerCase(),
    );
    if (yaExiste) return;

    const indiceVacio = lista.findIndex((item) => !(item?.rol ?? "").trim());
    if (indiceVacio !== -1) {
      setValue(`rolesRequeridos.${indiceVacio}.rol`, rolSugerido, {
        shouldValidate: true,
      });
    } else {
      append({ rol: rolSugerido });
    }
  }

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
        setErrorServidor(
          "Acceso denegado: tu cuenta no tiene permisos de coordinación para publicar misiones.",
        );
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
              campo === "objetivo" ||
              campo === "rolesRequeridos"
            ) {
              setError(campo, { message: String(msg) });
            }
          }
        }
        setErrorServidor(errObj.mensaje ?? `Error HTTP: ${respuesta.status}`);
        return;
      }

      setMisionCreada(normalizarMisionCreada(datos, payload));
      reset({
        nombre: "",
        lugar: "",
        presupuesto: 100,
        objetivo: 150,
        rolesRequeridos: [{ rol: "" }],
      });
    } catch (err) {
      setErrorServidor(
        err instanceof Error ? err.message : "Error de red al publicar misión.",
      );
    }
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <div className={styles.titulos}>
          <p className="kicker">Vista de coordinación</p>
          <h1 className={styles.titulo}>Publicar misión</h1>
          <p className={styles.subtitulo}>
            Configura una nueva operación táctica para Ciudad Nexo definiendo
            sector, límites de créditos, objetivo de potencia y roles
            obligatorios.
          </p>
        </div>

        <Link href="/" className={styles.volver}>
          ← Volver a la campaña
        </Link>
      </header>

      {!sesion ? (
        <section className={styles.panelEstado} aria-label="Acceso requerido">
          <h2 className={styles.tituloEstado}>Sesión requerida</h2>
          <p className={styles.textoEstado}>
            Necesitas iniciar sesión para acceder a coordinación y desplegar
            nuevas misiones en la red operativa.
          </p>
          <Link
            href="/ingresar"
            className={`boton-primario ${styles.enlaceAccion}`}
          >
            <span>Ir a ingresar</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : (
        <div className={styles.disposicion}>
          <section
            className={styles.tarjetaFormulario}
            aria-labelledby="titulo-formulario-mision"
          >
            <div className={styles.cabeceraBloque}>
              <h2 id="titulo-formulario-mision" className={styles.tituloBloque}>
                Directiva de operación
              </h2>
              <p className={styles.descripcionBloque}>
                Todos los parámetros se validan antes de registrar la misión en
                el tablero activo.
              </p>
            </div>

            <form
              className={styles.formulario}
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className={styles.seccionCampos}>
                <h3 className={styles.tituloSeccion}>
                  01 · Identificación y sector
                </h3>

                <div className={styles.filaCampos}>
                  <div className={styles.grupoCampo}>
                    <label className={styles.etiqueta} htmlFor="mision-nombre">
                      Nombre de la misión
                    </label>
                    <input
                      id="mision-nombre"
                      className={styles.entrada}
                      type="text"
                      placeholder="Ej. Apagón en el puerto"
                      aria-invalid={Boolean(errors.nombre)}
                      disabled={isSubmitting}
                      {...register("nombre")}
                    />
                    {errors.nombre && (
                      <p className={styles.errorCampo} role="alert">
                        {errors.nombre.message}
                      </p>
                    )}
                  </div>

                  <div className={styles.grupoCampo}>
                    <label className={styles.etiqueta} htmlFor="mision-lugar">
                      Lugar
                    </label>
                    <input
                      id="mision-lugar"
                      className={styles.entrada}
                      type="text"
                      placeholder="Ej. Muelle 04 / Sector Norte"
                      aria-invalid={Boolean(errors.lugar)}
                      disabled={isSubmitting}
                      {...register("lugar")}
                    />
                    {errors.lugar && (
                      <p className={styles.errorCampo} role="alert">
                        {errors.lugar.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.seccionCampos}>
                <h3 className={styles.tituloSeccion}>
                  02 · Parámetros tácticos
                </h3>

                <div className={styles.filaCampos}>
                  <div className={styles.grupoCampo}>
                    <label
                      className={styles.etiqueta}
                      htmlFor="mision-presupuesto"
                    >
                      Presupuesto (1 a 1000)
                    </label>
                    <input
                      id="mision-presupuesto"
                      className={styles.entrada}
                      type="number"
                      min={1}
                      max={1000}
                      aria-invalid={Boolean(errors.presupuesto)}
                      disabled={isSubmitting}
                      {...register("presupuesto", { valueAsNumber: true })}
                    />
                    <p className={styles.ayudaCampo}>
                      Créditos máximos permitidos para el escuadrón.
                    </p>
                    {errors.presupuesto && (
                      <p className={styles.errorCampo} role="alert">
                        {errors.presupuesto.message}
                      </p>
                    )}
                  </div>

                  <div className={styles.grupoCampo}>
                    <label
                      className={styles.etiqueta}
                      htmlFor="mision-objetivo"
                    >
                      Objetivo (1 a 400)
                    </label>
                    <input
                      id="mision-objetivo"
                      className={styles.entrada}
                      type="number"
                      min={1}
                      max={400}
                      aria-invalid={Boolean(errors.objetivo)}
                      disabled={isSubmitting}
                      {...register("objetivo", { valueAsNumber: true })}
                    />
                    <p className={styles.ayudaCampo}>
                      Potencia combinada mínima para completar la misión.
                    </p>
                    {errors.objetivo && (
                      <p className={styles.errorCampo} role="alert">
                        {errors.objetivo.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <fieldset className={styles.grupoRoles}>
                <legend className={styles.leyendaRoles}>
                  03 · Roles requeridos
                </legend>

                <div className={styles.cabeceraRoles}>
                  <p className={styles.subtituloRoles}>
                    Define al menos un rol obligatorio sin repetir especialidades.
                  </p>

                  <div
                    className={styles.sugerenciasRoles}
                    role="group"
                    aria-label="Roles sugeridos"
                  >
                    {ROLES_SUGERIDOS.map((rolSugerido) => {
                      const usado = rolesActuales.some(
                        (r) => r.toLowerCase() === rolSugerido.toLowerCase(),
                      );
                      return (
                        <button
                          key={rolSugerido}
                          type="button"
                          className={styles.chipSugerencia}
                          disabled={usado || isSubmitting}
                          onClick={() => agregarRolSugerido(rolSugerido)}
                        >
                          + {rolSugerido}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.listaRoles}>
                  {fields.map((campo, indice) => {
                    const errorRol = errors.rolesRequeridos?.[indice]?.rol;
                    return (
                      <div key={campo.id} className={styles.filaRol}>
                        <label
                          className={styles.etiqueta}
                          htmlFor={`rol-${indice}`}
                        >
                          Rol #{indice + 1}
                        </label>
                        <div className={styles.inputRolGrupo}>
                          <input
                            id={`rol-${indice}`}
                            className={styles.entrada}
                            type="text"
                            placeholder="Ej. Vanguardia"
                            aria-invalid={Boolean(errorRol)}
                            disabled={isSubmitting}
                            {...register(`rolesRequeridos.${indice}.rol`)}
                          />
                          {fields.length > 1 && (
                            <button
                              type="button"
                              className={styles.botonQuitar}
                              disabled={isSubmitting}
                              onClick={() => remove(indice)}
                            >
                              Quitar
                            </button>
                          )}
                        </div>
                        {errorRol && (
                          <p className={styles.errorCampo} role="alert">
                            {errorRol.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className={styles.botonSecundario}
                  disabled={isSubmitting}
                  onClick={() => append({ rol: "" })}
                >
                  Añadir rol
                </button>

                {errors.rolesRequeridos?.message && (
                  <p className={styles.errorCampo} role="alert">
                    {errors.rolesRequeridos.message}
                  </p>
                )}
                {errors.rolesRequeridos?.root?.message && (
                  <p className={styles.errorCampo} role="alert">
                    {errors.rolesRequeridos.root.message}
                  </p>
                )}
              </fieldset>

              {errorServidor && (
                <div className={styles.alertaError} role="alert">
                  <p className={styles.alertaTexto}>{errorServidor}</p>
                </div>
              )}

              <div className={styles.accionesFormulario}>
                <button
                  type="submit"
                  className={`boton-primario ${styles.botonEnviar}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Publicando…" : "Publicar misión"}
                </button>
              </div>
            </form>
          </section>

          <aside
            className={styles.columnaLateral}
            aria-label="Estado de coordinación y vista previa"
          >
            <div className={styles.tarjetaLateral}>
              <span className="kicker">Terminal autenticada</span>
              <div className={styles.fichaOperador}>
                <div className={styles.datosOperador}>
                  <span className={styles.nombreOperador}>
                    {sesion.usuario.usuario}
                  </span>
                  <span className={styles.lugarPreview}>
                    ID de cuenta #{sesion.usuario.id}
                  </span>
                </div>
                <span
                  className={`${styles.insigniaRol} ${
                    sesion.usuario.rol !== "coordinador"
                      ? styles.insigniaRolAlerta
                      : ""
                  }`}
                >
                  {sesion.usuario.rol}
                </span>
              </div>

              {sesion.usuario.rol !== "coordinador" && (
                <p className={styles.avisoPermiso}>
                  Tu cuenta tiene rol <strong>operador</strong>. La API
                  verifica los permisos en el servidor y responderá con acceso
                  denegado (403) al intentar publicar.
                </p>
              )}
            </div>

            <div className={styles.tarjetaLateral}>
              <span className="kicker">Vista previa de campaña</span>
              <div className={styles.vistaPrevia}>
                <div>
                  <h2 className={styles.tituloPreview}>
                    {valoresEnVivo.nombre?.trim() || "Nueva misión sin título"}
                  </h2>
                  <p className={styles.lugarPreview}>
                    Sector: {valoresEnVivo.lugar?.trim() || "Por definir"}
                  </p>
                </div>

                <div className={styles.metricasPreview}>
                  <div className={styles.datoMetrica}>
                    <span className={styles.etiquetaMetrica}>Presupuesto</span>
                    <span className={styles.valorMetrica}>
                      {Number.isFinite(valoresEnVivo.presupuesto)
                        ? `${valoresEnVivo.presupuesto} cr.`
                        : "—"}
                    </span>
                  </div>
                  <div className={styles.datoMetrica}>
                    <span className={styles.etiquetaMetrica}>Objetivo</span>
                    <span className={styles.valorMetrica}>
                      {Number.isFinite(valoresEnVivo.objetivo)
                        ? `${valoresEnVivo.objetivo} pts`
                        : "—"}
                    </span>
                  </div>
                </div>

                <div className={styles.chipsPreview}>
                  {rolesActuales.length > 0 ? (
                    rolesActuales.map((rol, idx) => (
                      <span key={`${rol}-${idx}`} className={styles.chipRol}>
                        {rol}
                      </span>
                    ))
                  ) : (
                    <span className={styles.chipRol}>Sin roles asignados</span>
                  )}
                </div>
              </div>
            </div>

            {misionCreada && (
              <section
                className={styles.tarjetaExito}
                role="status"
                aria-label="Misión creada"
              >
                <span className="kicker">Operación desplegada · 201</span>
                <h2 className={styles.tituloExito}>
                  Misión creada: {misionCreada.nombre}
                </h2>
                <p className={styles.detalleExito}>
                  Lugar: <strong>{misionCreada.lugar}</strong> · Presupuesto:{" "}
                  <strong>{misionCreada.presupuesto} créditos</strong> · Objetivo:{" "}
                  <strong>{misionCreada.objetivo} pts</strong>
                </p>

                {misionCreada.rolesRequeridos.length > 0 && (
                  <div className={styles.chipsPreview}>
                    {misionCreada.rolesRequeridos.map((rol) => (
                      <span key={rol} className={styles.chipRol}>
                        {rol}
                      </span>
                    ))}
                  </div>
                )}

                <div className={styles.accionesExito}>
                  {misionCreada.id > 0 && (
                    <Link
                      href={`/formacion/${misionCreada.id}`}
                      className={`boton-primario ${styles.enlaceAccion}`}
                    >
                      <span>Preparar equipo</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                  <Link
                    href="/"
                    className={`boton-primario ${styles.enlaceAccion}`}
                  >
                    <span>Ver en campaña</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </section>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
