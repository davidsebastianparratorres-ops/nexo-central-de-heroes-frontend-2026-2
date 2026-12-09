"use client";

import Image from "next/image";
import { useEquipo } from "../context/equipo";
import type { Heroe } from "../../../packages/dominio/tipos";
import styles from "./EscenarioEscuadron.module.css";

type ArteExtendido = NonNullable<Heroe["arte"]> & {
  cuerpoCompleto?: string;
};

type Props = {
  heroes: Heroe[];
};

function calcularPosicionSprite(arte: ArteExtendido): string {
  if (arte.columnas > 1 && arte.filas > 1) {
    const x = (arte.columna / (arte.columnas - 1)) * 100;
    const y = (arte.fila / (arte.filas - 1)) * 100;
    return `${x}% ${y}%`;
  }
  return "0% 0%";
}

export function EscenarioEscuadron({ heroes }: Props) {
  const { ids, despachar } = useEquipo();

  const plazas = [0, 1, 2, 3].map((indice) => {
    const heroeId = ids[indice];
    return typeof heroeId === "number"
      ? (heroes.find((h) => h.id === heroeId) ?? null)
      : null;
  });

  function enfocarArsenal() {
    const filtro = document.getElementById("filtro-nombre");
    filtro?.scrollIntoView({ behavior: "smooth", block: "center" });
    filtro?.focus();
  }

  return (
    <section
      className={styles.escenario}
      aria-label="Cuartel de operaciones del escuadrón"
    >
      <Image
        className={styles.fondo}
        src="/ciudad-nexo.svg"
        alt=""
        aria-hidden="true"
        width={1440}
        height={810}
      />
      <div className={styles.velo} aria-hidden="true" />

      <div className={styles.barraSuperior}>
        <span className="kicker">Cuartel de operaciones</span>
        <span className={styles.contador}>{ids.length}/4 unidades</span>
      </div>

      <div className={styles.plazas}>
        {plazas.map((heroe, indice) => {
          const arte = heroe?.arte as ArteExtendido | undefined;
          const spriteUrl = arte?.cuerpoCompleto ?? arte?.retrato;

          return (
            <div key={indice} className={styles.plaza}>
              {heroe ? (
                <div className={styles.unidadOcupada}>
                  {arte && spriteUrl && (
                    <div
                      className={styles.spriteCuerpo}
                      role="img"
                      aria-label={heroe.nombre}
                      style={{
                        backgroundImage: `url(${spriteUrl})`,
                        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                        backgroundPosition: calcularPosicionSprite(arte),
                      }}
                    />
                  )}
                  <div className={styles.fichaUnidad}>
                    <span className={styles.nombreUnidad}>{heroe.nombre}</span>
                    <button
                      type="button"
                      className={styles.botonRetirarPlaza}
                      aria-label={`Retirar a ${heroe.nombre} de la plaza ${indice + 1}`}
                      onClick={() =>
                        despachar({ tipo: "retirar", id: heroe.id })
                      }
                    >
                      ×
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.botonVacio}
                  onClick={enfocarArsenal}
                >
                  <span className={styles.circuloMas} aria-hidden="true">
                    +
                  </span>
                  <span className={styles.textoReclutar}>Reclutar unidad</span>
                  <span className={styles.etiquetaPlaza}>
                    Plaza {indice + 1}
                  </span>
                </button>
              )}

              <div
                className={`${styles.plataforma} ${
                  heroe ? styles.plataformaActiva : ""
                }`}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      <p className={styles.notaInferior}>
        Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior.
      </p>
    </section>
  );
}
