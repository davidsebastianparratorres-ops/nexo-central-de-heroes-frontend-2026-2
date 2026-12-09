"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  consultarHeroe,
  type HeroeDetalle,
  type MisionVinculada,
} from "../../../lib/consultas";
import styles from "./page.module.css";

type ArteExtendido = NonNullable<HeroeDetalle["arte"]> & {
  cuerpoCompleto?: string;
};

function calcularPosicionSprite(arte: ArteExtendido): string {
  if (arte.columnas > 1 && arte.filas > 1) {
    const x = (arte.columna / (arte.columnas - 1)) * 100;
    const y = (arte.fila / (arte.filas - 1)) * 100;
    return `${x}% ${y}%`;
  }
  return "0% 0%";
}

export default function ExpedienteHeroe() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [heroe, setHeroe] = useState<HeroeDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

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

    consultarHeroe(id)
      .then((datos) => {
        if (cancelado) return;
        setHeroe(datos);
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo consultar el expediente del héroe.",
        );
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [id, intento]);

  const arte = heroe?.arte as ArteExtendido | undefined;
  const spriteCuerpoUrl = arte?.cuerpoCompleto ?? arte?.retrato;

  return (
    <main className={styles.pagina}>
      <nav className={styles.barraNavegacion} aria-label="Navegación de expediente">
        <Link href="/catalogo" className={styles.volver}>
          ← Volver al catálogo
        </Link>
        <Link href="/" className={styles.volver}>
          Ir a campaña ↗
        </Link>
      </nav>

      {cargando && (
        <p className={styles.estado} role="status">
          Cargando expediente del héroe…
        </p>
      )}

      {error && (
        <div className={styles.alerta} role="alert">
          <p className={styles.alertaTexto}>{error}</p>
          <button
            type="button"
            className={styles.botonReintentar}
            onClick={reintentar}
          >
            Reintentar
          </button>
        </div>
      )}

      {heroe && (
        <article
          className={styles.expediente}
          aria-labelledby="titulo-expediente"
        >
          <div className={styles.panelVisual}>
            {arte && spriteCuerpoUrl && (
              <div
                className={styles.spriteCuerpo}
                role="img"
                aria-label={heroe.nombre}
                style={{
                  backgroundImage: `url(${spriteCuerpoUrl})`,
                  backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                  backgroundPosition: calcularPosicionSprite(arte),
                }}
              />
            )}
            <div className={styles.veloVisual} aria-hidden="true" />

            <div className={styles.cabeceraVisual}>
              <span className={styles.insigniaRol}>{heroe.rol}</span>
              <span className={styles.codigoAgente}>
                Agente #{String(heroe.id).padStart(2, "0")}
              </span>
            </div>

            <div className={styles.pieVisual}>
              {arte && arte.retrato && (
                <div
                  className={styles.retratoMini}
                  aria-hidden="true"
                  style={{
                    backgroundImage: `url(${arte.retrato})`,
                    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                    backgroundPosition: calcularPosicionSprite(arte),
                  }}
                />
              )}
              <div className={styles.datosPieVisual}>
                <span className={styles.etiquetaEspecialidad}>
                  Especialidad táctica
                </span>
                <span className={styles.valorEspecialidad}>{heroe.poder}</span>
              </div>
            </div>
          </div>

          <div className={styles.panelDatos}>
            <div className={styles.cabeceraDatos}>
              <div>
                <p className="kicker">Expediente operativo</p>
                <h1 id="titulo-expediente" className={styles.titulo}>
                  {heroe.nombre}
                </h1>
              </div>

              <div className={styles.tarjetaCoste}>
                <span className={styles.cifraCoste}>{heroe.coste}</span>
                <span className={styles.etiquetaCoste}>Créditos</span>
              </div>
            </div>

            {heroe.biografia && (
              <div className={styles.bloqueBiografia}>
                <h2 className={styles.subtituloSeccion}>Perfil de campo</h2>
                <p className={styles.biografia}>{heroe.biografia}</p>
              </div>
            )}

            <div className={styles.bloqueAtributos}>
              <div className={styles.cabeceraAtributos}>
                <h2 className={styles.subtituloSeccion}>
                  Capacidades de combate
                </h2>
                <span className={styles.potenciaTotal}>
                  Potencia total: {heroe.fuerza + heroe.intelecto + heroe.velocidad} pts
                </span>
              </div>

              <ul className={styles.listaAtributos}>
                {[
                  { etiqueta: "Fuerza", valor: heroe.fuerza },
                  { etiqueta: "Intelecto", valor: heroe.intelecto },
                  { etiqueta: "Velocidad", valor: heroe.velocidad },
                ].map((atributo) => (
                  <li key={atributo.etiqueta} className={styles.itemAtributo}>
                    <div className={styles.filaEtiquetaAtributo}>
                      <span className={styles.nombreAtributo}>
                        {atributo.etiqueta}
                      </span>
                      <span className={styles.valorAtributo}>
                        {atributo.valor}
                      </span>
                    </div>
                    <progress
                      className={styles.barraAtributo}
                      value={Math.min(Math.max(atributo.valor, 0), 100)}
                      max={100}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.bloqueMisiones}>
              <h2 className={styles.subtituloSeccion}>
                Misiones vinculadas ({heroe.misiones?.length ?? 0})
              </h2>

              {heroe.misiones && heroe.misiones.length > 0 ? (
                <ul className={styles.listaMisiones}>
                  {heroe.misiones.map((mision: MisionVinculada) => (
                    <li key={mision.id}>
                      <Link
                        href={`/formacion/${mision.id}`}
                        className={styles.enlaceMision}
                      >
                        <span>
                          #{mision.id} · {mision.nombre}
                        </span>
                        <span aria-hidden="true">↗</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.sinMisiones}>
                  Sin misiones vinculadas actualmente.
                </p>
              )}
            </div>
          </div>
        </article>
      )}
    </main>
  );
}
