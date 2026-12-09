"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../../context/sesion";
import { API_NEXO } from "../../lib/config";
import { equipoSchema } from "../../lib/formulario";
import { cacheCatalogoPublico } from "../../lib/catalogoPublico";
import { interpretarEquipo, type Equipo } from "../../lib/respuestaEquipo";
import type { Heroe } from "../../../../packages/dominio/tipos";
import styles from "./page.module.css";

type ErrorConEstado = Error & { status?: number };

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

function extraerListaEquipos(datos: unknown): Equipo[] {
  const crudos = Array.isArray(datos)
    ? datos
    : esObjeto(datos) && Array.isArray(datos.equipos)
      ? datos.equipos
      : esObjeto(datos) && Array.isArray(datos.results)
        ? datos.results
        : [];

  const validos: Equipo[] = [];
  for (const item of crudos) {
    const interpretado = interpretarEquipo(item);
    if (interpretado.ok) {
      validos.push(interpretado.equipo);
    }
  }
  return validos;
}

function calcularPosicionSprite(arte: NonNullable<Heroe["arte"]>): string {
  if (arte.columnas > 1 && arte.filas > 1) {
    const x = (arte.columna / (arte.columnas - 1)) * 100;
    const y = (arte.fila / (arte.filas - 1)) * 100;
    return `${x}% ${y}%`;
  }
  return "0% 0%";
}

export default function MisEquipos() {
  const { sesion, limpiarSesion } = useSesion();

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [claveEquiposCargados, setClaveEquiposCargados] = useState<
    string | null
  >(null);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [errorEdicion, setErrorEdicion] = useState("");
  const [guardandoId, setGuardandoId] = useState<number | null>(null);

  const [confirmandoBorrarId, setConfirmandoBorrarId] = useState<number | null>(
    null,
  );
  const [borrandoId, setBorrandoId] = useState<number | null>(null);

  const reintentar = useCallback(() => {
    setIntento((n) => n + 1);
  }, []);

  const claveSolicitud = sesion?.token
    ? `${sesion.token}:${intento}`
    : null;
  const cargando = Boolean(
    claveSolicitud && claveEquiposCargados !== claveSolicitud,
  );
  const equiposVisibles =
    claveSolicitud && claveEquiposCargados === claveSolicitud ? equipos : [];
  const errorVisible =
    claveSolicitud && claveEquiposCargados === claveSolicitud ? error : "";

  useEffect(() => {
    let activo = true;
    cacheCatalogoPublico
      .obtener()
      .then((lista) => {
        if (activo) setHeroes(lista);
      })
      .catch(() => {
        /* Si falla el catálogo auxiliar, se muestran los IDs de integrantes */
      });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!sesion?.token) {
      return;
    }

    let cancelado = false;
    const claveActual = `${sesion.token}:${intento}`;

    fetch(`${API_NEXO}/equipos`, {
      headers: {
        Authorization: `Bearer ${sesion.token}`,
      },
    })
      .then(async (respuesta) => {
        if (respuesta.status === 401) {
          const err: ErrorConEstado = new Error("Sesión expirada.");
          err.status = 401;
          throw err;
        }
        if (!respuesta.ok) {
          const err: ErrorConEstado = new Error(
            `No se pudieron cargar los equipos (${respuesta.status}).`,
          );
          err.status = respuesta.status;
          throw err;
        }
        return respuesta.json();
      })
      .then((datos: unknown) => {
        if (cancelado) return;
        setEquipos(extraerListaEquipos(datos));
        setError("");
        setClaveEquiposCargados(claveActual);
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        const errorHttp = err as ErrorConEstado;
        if (errorHttp?.status === 401) {
          limpiarSesion();
          return;
        }
        setError(
          errorHttp?.message || "No se pudo consultar la lista de equipos.",
        );
        setClaveEquiposCargados(claveActual);
      });

    return () => {
      cancelado = true;
    };
  }, [sesion?.token, intento, limpiarSesion]);

  function iniciarEdicion(equipo: Equipo) {
    setEditandoId(equipo.id);
    setNuevoNombre(equipo.nombre);
    setErrorEdicion("");
  }

  async function guardarNombre(
    evento: FormEvent<HTMLFormElement>,
    equipo: Equipo,
  ) {
    evento.preventDefault();
    if (!sesion?.token) return;

    setErrorEdicion("");
    const validacion = equipoSchema.shape.nombre.safeParse(nuevoNombre);
    if (!validacion.success) {
      setErrorEdicion(
        validacion.error.issues[0]?.message || "Nombre de equipo inválido.",
      );
      return;
    }

    setGuardandoId(equipo.id);
    try {
      let respuesta = await fetch(`${API_NEXO}/equipos/${equipo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sesion.token}`,
        },
        body: JSON.stringify({ nombre: validacion.data }),
      });

      if (respuesta.status === 405) {
        respuesta = await fetch(`${API_NEXO}/equipos/${equipo.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sesion.token}`,
          },
          body: JSON.stringify({
            nombre: validacion.data,
            integrantes: equipo.integrantes,
          }),
        });
      }

      if (respuesta.status === 401) {
        limpiarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          `No se pudo renombrar el equipo (${respuesta.status}).`,
        );
      }

      setEquipos((previos) =>
        previos.map((item) =>
          item.id === equipo.id ? { ...item, nombre: validacion.data } : item,
        ),
      );
      setEditandoId(null);
    } catch (err) {
      setErrorEdicion(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el nombre.",
      );
    } finally {
      setGuardandoId(null);
    }
  }

  async function eliminarEquipo(equipoId: number) {
    if (!sesion?.token) return;
    setBorrandoId(equipoId);
    setError("");

    try {
      const respuesta = await fetch(`${API_NEXO}/equipos/${equipoId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sesion.token}`,
        },
      });

      if (respuesta.status === 401) {
        limpiarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          `No se pudo eliminar el equipo (${respuesta.status}).`,
        );
      }

      setEquipos((previos) => previos.filter((item) => item.id !== equipoId));
      setConfirmandoBorrarId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al eliminar el equipo.",
      );
    } finally {
      setBorrandoId(null);
    }
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <div className={styles.titulos}>
          <p className="kicker">Archivo táctico personal</p>
          <h1 className={styles.titulo}>Mis equipos</h1>
          <p className={styles.subtitulo}>
            Administra los escuadrones guardados en tu cuenta, revisa su
            composición y mantenlos listos para desplegar.
          </p>
        </div>

        {sesion && (
          <div className={styles.accionesCabecera}>
            <button
              type="button"
              className={styles.botonSecundario}
              onClick={reintentar}
              disabled={cargando}
            >
              {cargando ? "Actualizando…" : "Actualizar"}
            </button>
            <Link href="/" className={`boton-primario ${styles.enlaceAccion}`}>
              <span>Nueva formación</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </header>

      {!sesion ? (
        <section className={styles.panelEstado} aria-label="Acceso requerido">
          <h2 className={styles.tituloEstado}>Sesión requerida</h2>
          <p className={styles.textoEstado}>
            Inicia sesión con tu cuenta de operador para consultar y gestionar
            tus equipos guardados.
          </p>
          <Link
            href="/ingresar"
            className={`boton-primario ${styles.enlaceAccion}`}
          >
            <span>Ingresar a la central</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : (
        <>
          {cargando && (
            <p className={styles.estadoCarga} role="status">
              Cargando tus equipos…
            </p>
          )}

          {errorVisible && (
            <div className={styles.alerta} role="alert">
              <p className={styles.alertaTexto}>{errorVisible}</p>
              <button
                type="button"
                className={styles.botonSecundario}
                onClick={reintentar}
              >
                Reintentar
              </button>
            </div>
          )}

          {!cargando && !errorVisible && equiposVisibles.length === 0 && (
            <section className={styles.panelEstado} aria-label="Sin equipos">
              <h2 className={styles.tituloEstado}>
                Aún no tienes equipos guardados
              </h2>
              <p className={styles.textoEstado}>
                Selecciona una misión en la campaña, recluta entre 2 y 4 héroes
                y guarda tu escuadrón para verlo aquí.
              </p>
              <Link
                href="/"
                className={`boton-primario ${styles.enlaceAccion}`}
              >
                <span>Ir a la campaña</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </section>
          )}

          {!cargando && equiposVisibles.length > 0 && (
            <ul className={styles.rejillaEquipos}>
              {equiposVisibles.map((equipo) => {
                const enEdicion = editandoId === equipo.id;
                const confirmandoBorrar = confirmandoBorrarId === equipo.id;

                return (
                  <li
                    key={equipo.id}
                    className={`${styles.itemEquipo} ${styles.tarjetaEquipo}`}
                    aria-labelledby={
                      enEdicion ? undefined : `titulo-equipo-${equipo.id}`
                    }
                  >
                    <div className={styles.cabeceraTarjeta}>
                      <div className={styles.filaSuperiorTarjeta}>
                        <span className="kicker">
                          Escuadrón #{String(equipo.id).padStart(2, "0")}
                        </span>
                        {!enEdicion && (
                          <button
                            type="button"
                            className={styles.botonEnlace}
                            onClick={() => iniciarEdicion(equipo)}
                          >
                            Editar
                          </button>
                        )}
                      </div>

                      {enEdicion ? (
                        <form
                          className={styles.formularioRenombrar}
                          onSubmit={(e) => guardarNombre(e, equipo)}
                          noValidate
                        >
                          <label
                            className={styles.etiquetaRenombrar}
                            htmlFor={`nombre-equipo-${equipo.id}`}
                          >
                            Nombre del equipo
                          </label>
                          <div className={styles.filaInputRenombrar}>
                            <input
                              id={`nombre-equipo-${equipo.id}`}
                              className={styles.entrada}
                              type="text"
                              value={nuevoNombre}
                              onChange={(e) => setNuevoNombre(e.target.value)}
                              disabled={guardandoId === equipo.id}
                            />
                            <button
                              type="submit"
                              className="boton-primario"
                              disabled={guardandoId === equipo.id}
                            >
                              {guardandoId === equipo.id
                                ? "Guardando…"
                                : "Guardar cambios"}
                            </button>
                            <button
                              type="button"
                              className={styles.botonEnlace}
                              onClick={() => setEditandoId(null)}
                              disabled={guardandoId === equipo.id}
                            >
                              Cancelar
                            </button>
                          </div>
                          {errorEdicion && (
                            <p className={styles.errorInline} role="alert">
                              {errorEdicion}
                            </p>
                          )}
                        </form>
                      ) : (
                        <div className={styles.filaTitulo}>
                          <h2
                            id={`titulo-equipo-${equipo.id}`}
                            className={styles.nombreEquipo}
                          >
                            {equipo.nombre}
                          </h2>
                        </div>
                      )}
                    </div>

                    <div className={styles.metricas}>
                      <div className={styles.datoMetrica}>
                        <span className={styles.etiquetaMetrica}>Coste</span>
                        <span className={styles.valorMetrica}>
                          {equipo.coste} cr.
                        </span>
                      </div>
                      <div className={styles.datoMetrica}>
                        <span className={styles.etiquetaMetrica}>Potencia</span>
                        <span className={styles.valorMetrica}>
                          {equipo.potencia} pts
                        </span>
                      </div>
                      <div className={styles.datoMetrica}>
                        <span className={styles.etiquetaMetrica}>Unidades</span>
                        <span className={styles.valorMetrica}>
                          {equipo.integrantes.length} / 4
                        </span>
                      </div>
                    </div>

                    <div className={styles.bloqueIntegrantes}>
                      <span className="kicker">Integrantes</span>
                      <ul className={styles.listaIntegrantes}>
                        {equipo.integrantes.map((heroeId) => {
                          const heroe = heroes.find((h) => h.id === heroeId);
                          return (
                            <li
                              key={heroeId}
                              className={styles.itemIntegrante}
                            >
                              <div className={styles.infoIntegrante}>
                                {heroe?.arte?.retrato && (
                                  <span
                                    className={styles.retratoMini}
                                    aria-hidden="true"
                                    style={{
                                      backgroundImage: `url(${heroe.arte.retrato})`,
                                      backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
                                      backgroundPosition:
                                        calcularPosicionSprite(heroe.arte),
                                    }}
                                  />
                                )}
                                <div className={styles.datosIntegrante}>
                                  <Link
                                    href={`/heroes/${heroeId}`}
                                    className={styles.enlaceHeroe}
                                  >
                                    {heroe
                                      ? heroe.nombre
                                      : `Agente #${heroeId}`}
                                  </Link>
                                  <span className={styles.metaIntegrante}>
                                    {heroe ? heroe.rol : `ID ${heroeId}`}
                                  </span>
                                </div>
                              </div>
                              {heroe && (
                                <span className={styles.costeIntegrante}>
                                  {heroe.coste} cr.
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className={styles.pieTarjeta}>
                      {confirmandoBorrar ? (
                        <div
                          className={styles.confirmacionBorrar}
                          role="dialog"
                          aria-label="Confirmar eliminación del equipo"
                        >
                          <span className={styles.textoConfirmar}>
                            ¿Eliminar este equipo?
                          </span>
                          <div className={styles.botonesConfirmar}>
                            <button
                              type="button"
                              className={styles.botonPeligro}
                              disabled={borrandoId === equipo.id}
                              onClick={() => eliminarEquipo(equipo.id)}
                            >
                              {borrandoId === equipo.id
                                ? "Eliminando…"
                                : "Confirmar"}
                            </button>
                            <button
                              type="button"
                              className={styles.botonEnlace}
                              disabled={borrandoId === equipo.id}
                              onClick={() => setConfirmandoBorrarId(null)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={styles.botonPeligro}
                          onClick={() => setConfirmandoBorrarId(equipo.id)}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
