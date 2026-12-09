"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { consultarMision, type MisionDetalle } from "../lib/consultas";
import styles from "./BriefingMision.module.css";

type Props = {
  misionId: number;
  nombreInicial?: string;
  presupuestoInicial?: number;
  objetivoInicial?: number;
  rolesIniciales?: string[];
};

export function BriefingMision({
  misionId,
  nombreInicial,
  presupuestoInicial = 100,
  objetivoInicial = 180,
  rolesIniciales = [],
}: Props) {
  const [mision, setMision] = useState<MisionDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  const botonAbrirRef = useRef<HTMLButtonElement | null>(null);
  const dialogoRef = useRef<HTMLDivElement | null>(null);

  const reintentar = useCallback(() => {
    setIntento((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelado = false;
    Promise.resolve().then(() => {
      if (!cancelado) {
        setCargando(true);
        setError("");
      }
    });

    consultarMision(misionId)
      .then((datos) => {
        if (cancelado) return;
        setMision(datos);
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo consultar el briefing de la misión.",
        );
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [misionId, intento]);

  useEffect(() => {
    if (!dialogoAbierto) return;

    const botonAbrir = botonAbrirRef.current;
    const dialogo = dialogoRef.current;
    const enfocables = dialogo?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    enfocables?.[0]?.focus();

    function manejarTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        setDialogoAbierto(false);
        return;
      }

      if (evento.key === "Tab" && enfocables && enfocables.length > 0) {
        const primero = enfocables[0];
        const ultimo = enfocables[enfocables.length - 1];

        if (evento.shiftKey && document.activeElement === primero) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && document.activeElement === ultimo) {
          evento.preventDefault();
          primero.focus();
        }
      }
    }

    document.addEventListener("keydown", manejarTeclado);
    return () => {
      document.removeEventListener("keydown", manejarTeclado);
      botonAbrir?.focus();
    };
  }, [dialogoAbierto]);

  const nombreMostrado =
    mision?.nombre ?? nombreInicial ?? `Misión ${misionId}`;
  const lugarMostrado = mision?.lugar?.nombre ?? "Ciudad Nexo";

  return (
    <header className={styles.cabecera} aria-labelledby="titulo-briefing">
      <Link href="/" className={styles.volver}>
        ← Volver a la campaña
      </Link>

      <div className={styles.filaPrincipal}>
        <div className={styles.titulos}>
          <p className="kicker">Preparación del escuadrón</p>
          <h1 id="titulo-briefing" className={styles.titulo}>
            {nombreMostrado}
          </h1>
          <p className={styles.subtitulo}>
            Recluta tus unidades. Equilibra los roles. Prepara la operación.
          </p>
        </div>

        <button
          ref={botonAbrirRef}
          type="button"
          className={styles.botonCondiciones}
          onClick={() => setDialogoAbierto(true)}
        >
          <span>Objetivo y condiciones</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      {cargando && (
        <p className={styles.estadoCarga} role="status">
          Cargando briefing de la misión…
        </p>
      )}

      {error && (
        <div className={styles.alerta} role="alert">
          <p className={styles.alertaTexto}>{error}</p>
          <button
            type="button"
            className={styles.botonSecundario}
            onClick={reintentar}
          >
            Reintentar
          </button>
        </div>
      )}

      {dialogoAbierto && (
        <div className={styles.capaDialogo}>
          <div
            ref={dialogoRef}
            className={styles.dialogo}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-dialogo-briefing"
          >
            <div className={styles.cabeceraDialogo}>
              <Image
                className={styles.fondoDialogo}
                src="/ciudad-nexo.svg"
                alt=""
                aria-hidden="true"
                width={1440}
                height={810}
              />
              <div className={styles.veloDialogo} aria-hidden="true" />

              <button
                type="button"
                className={styles.botonCerrarSuperior}
                onClick={() => setDialogoAbierto(false)}
              >
                Cerrar ×
              </button>

              <div className={styles.contenidoCabeceraDialogo}>
                <p className="kicker">
                  Expediente de misión / {String(misionId).padStart(2, "0")}
                </p>
                <h2
                  id="titulo-dialogo-briefing"
                  className={styles.tituloDialogo}
                >
                  {nombreMostrado}
                </h2>
                <p className={styles.ubicacionDialogo}>
                  Sector: {lugarMostrado}
                </p>
              </div>
            </div>

            <div
              className={`${styles.cuerpoDialogo} ${styles.desplazable}`}
            >
              <div className={styles.bloqueObjetivo}>
                <span className={styles.etiquetaObjetivo}>Tu objetivo</span>
                <p className={styles.textoObjetivo}>
                  Prepara un equipo que pueda atender esta operación en{" "}
                  <strong>{lugarMostrado}</strong>. La misión queda lista
                  cuando cumples las condiciones de integrantes, presupuesto,
                  potencia y roles obligatorios.
                </p>
              </div>

              <div>
                <h3 className={styles.tituloCondiciones}>
                  Condiciones para completar la misión
                </h3>

                <div className={styles.rejillaCondiciones}>
                  <div className={styles.tarjetaCondicion}>
                    <span className={styles.etiquetaCondicion}>Integrantes</span>
                    <span className={styles.cifraCondicion}>
                      2–4 <span className={styles.unidadCondicion}>héroes</span>
                    </span>
                    <span className={styles.notaCondicion}>
                      Sin repetir personajes
                    </span>
                  </div>

                  <div className={styles.tarjetaCondicion}>
                    <span className={styles.etiquetaCondicion}>
                      Presupuesto máximo
                    </span>
                    <span className={styles.cifraCondicion}>
                      {presupuestoInicial}{" "}
                      <span className={styles.unidadCondicion}>créditos</span>
                    </span>
                    <span className={styles.notaCondicion}>
                      Suma del coste del equipo
                    </span>
                  </div>

                  <div className={styles.tarjetaCondicion}>
                    <span className={styles.etiquetaCondicion}>
                      Potencia mínima
                    </span>
                    <span className={styles.cifraCondicion}>
                      {objetivoInicial}{" "}
                      <span className={styles.unidadCondicion}>puntos</span>
                    </span>
                    <span className={styles.notaCondicion}>
                      Potencia combinada
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.cajaRoles}>
                <div>
                  <p className={styles.tituloRoles}>Roles obligatorios</p>
                  <p className={styles.subtituloRoles}>
                    Incluye al menos un héroe de cada rol requerido.
                  </p>
                </div>

                <div className={styles.chipsRoles}>
                  {rolesIniciales.length > 0 ? (
                    rolesIniciales.map((rol) => (
                      <span key={rol} className={styles.chipRol}>
                        {rol}
                      </span>
                    ))
                  ) : (
                    <span className={styles.chipRol}>Formación libre</span>
                  )}
                </div>
              </div>

              {mision && (
                <div className={styles.seccionHeroesVinculados}>
                  <span className="kicker">
                    Héroes vinculados en briefing ({mision.heroes?.length ?? 0}
                    )
                  </span>
                  {mision.heroes && mision.heroes.length > 0 ? (
                    <ul className={styles.listaVinculados}>
                      {mision.heroes.map((heroe) => (
                        <li key={heroe.id}>
                          #{heroe.id} · {heroe.nombre} — {heroe.rol}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.notaPie}>Sin héroes asignados aún.</p>
                  )}
                </div>
              )}
            </div>

            <div className={styles.pieDialogo}>
              <p className={styles.notaPie}>
                Puedes cambiar los integrantes mientras preparas la misión.
              </p>
              <button
                type="button"
                className="boton-primario"
                onClick={() => setDialogoAbierto(false)}
              >
                Cerrar briefing
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
