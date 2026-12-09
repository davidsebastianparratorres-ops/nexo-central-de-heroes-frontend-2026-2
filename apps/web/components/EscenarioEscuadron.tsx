"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useEquipo } from "../context/equipo";
import type { Heroe } from "../../../packages/dominio/tipos";
import { FichaHeroe } from "./FichaHeroe";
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
  const [ficha, setFicha] = useState<{
    heroe: Heroe;
    botonOrigen: HTMLButtonElement;
  } | null>(null);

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

  const cerrarFicha = useCallback(() => setFicha(null), []);

  return (
    <section
      className={styles.escenario}
      aria-label="Cuartel de operaciones del escuadrón"
    >
      <Image
        className={styles.fondo}
        src="/ciudad-nexo.jpg"
        alt=""
        aria-hidden="true"
        width={1380}
        height={268}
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
                  <button
                    type="button"
                    className={styles.botonUnidad}
                    aria-label={`Ver detalles de ${heroe.nombre}`}
                    onClick={(evento) => {
                      setFicha({ heroe, botonOrigen: evento.currentTarget });
                    }}
                  >
                    {arte && spriteUrl ? (
                      <span
                        className={styles.spriteCuerpo}
                        aria-hidden="true"
                        style={{
                          backgroundImage: `url(${spriteUrl})`,
                          backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                          backgroundPosition: calcularPosicionSprite(arte),
                        }}
                      />
                    ) : (
                      <span className={styles.nombreUnidad}>{heroe.nombre}</span>
                    )}
                  </button>
                  <div className={styles.fichaUnidad}>
                    <button
                      type="button"
                      className={`${styles.botonUnidad} ${styles.nombreUnidad}`}
                      onClick={(evento) => {
                        setFicha({ heroe, botonOrigen: evento.currentTarget });
                      }}
                    >
                      {heroe.nombre}
                    </button>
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
      {ficha && (
        <FichaHeroe
          heroe={ficha.heroe}
          botonOrigen={ficha.botonOrigen}
          onClose={cerrarFicha}
        />
      )}
    </section>
  );
}
