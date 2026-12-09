"use client";

import styles from "./TarjetaHeroe.module.css";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { useEquipo } from "../context/equipo";
import type { Heroe } from "../../../packages/dominio/tipos";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

export function TarjetaHeroe({ heroe, seleccionada = false }: Props) {
  const { despachar } = useEquipo();

  const posicionFondo =
    heroe.arte && heroe.arte.columnas > 1 && heroe.arte.filas > 1
      ? `${(heroe.arte.columna / (heroe.arte.columnas - 1)) * 100}% ${
          (heroe.arte.fila / (heroe.arte.filas - 1)) * 100
        }%`
      : "0% 0%";

  return (
    <article
      className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
      data-seleccionada={seleccionada ? "true" : "false"}
    >
      {heroe.arte && (
        <div
          role="img"
          aria-label={heroe.nombre}
          style={{
            aspectRatio: "1",
            backgroundImage: `url(${heroe.arte.retrato})`,
            backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
            backgroundPosition: posicionFondo,
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
      <div className={styles.cuerpo}>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <h2 className={styles.nombre}>
          <EnlaceHeroe heroe={{ id: heroe.id, nombre: heroe.nombre }} />
        </h2>
        <p>
          FUE {heroe.fuerza} · INT {heroe.inteligencia} · VEL {heroe.velocidad}
        </p>
        <button
          type="button"
          className="boton-primario"
          onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
        >
          Reclutar
        </button>
      </div>
    </article>
  );
}