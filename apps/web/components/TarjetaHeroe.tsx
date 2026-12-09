"use client";

import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import styles from "./TarjetaHeroe.module.css";

type ArteExtendido = NonNullable<Heroe["arte"]> & {
  cuerpoCompleto?: string;
};

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  reclutable?: boolean;
};

function calcularPosicionSprite(arte: ArteExtendido): string {
  if (arte.columnas > 1 && arte.filas > 1) {
    const x = (arte.columna / (arte.columnas - 1)) * 100;
    const y = (arte.fila / (arte.filas - 1)) * 100;
    return `${x}% ${y}%`;
  }
  return "0% 0%";
}

export function TarjetaHeroe({
  heroe,
  seleccionada = false,
  reclutable = true,
}: Props) {
  const { ids, despachar } = useEquipo();

  const enEquipo = ids.includes(heroe.id);
  const activo = seleccionada || enEquipo;
  const equipoCompleto = ids.length >= 4 && !activo;

  const arte = heroe.arte as ArteExtendido | undefined;
  const spriteUrl = arte?.cuerpoCompleto ?? arte?.retrato;

  const atributos = [
    { etiqueta: "Fuerza", valor: heroe.fuerza },
    { etiqueta: "Intelecto", valor: heroe.inteligencia },
    { etiqueta: "Velocidad", valor: heroe.velocidad },
  ];

  function alternarReclutamiento() {
    if (activo) {
      despachar({ tipo: "retirar", id: heroe.id });
    } else {
      despachar({ tipo: "añadir", id: heroe.id });
    }
  }

  return (
    <article
      className={styles.tarjeta}
      data-seleccionada={activo ? "true" : "false"}
      data-rol={heroe.rol}
    >
      <div className={styles.zonaArte}>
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
        <div className={styles.veloArte} aria-hidden="true" />

        <div className={styles.barraSuperiorArte}>
          <span className={styles.insigniaRol}>{heroe.rol}</span>
          {activo && <span className={styles.insigniaEstado}>En equipo</span>}
        </div>

        <Link
          href={`/heroes/${heroe.id}`}
          className={styles.enlaceExpediente}
        >
          <span>Ver expediente</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className={styles.cuerpo}>
        <div className={styles.cabeceraDatos}>
          <div className={styles.identidad}>
            
            <h3 className={styles.nombre}>{heroe.nombre}</h3>
          </div>

          <div className={styles.bloqueCoste}>
            <span className={styles.valorCoste}>{heroe.coste}</span>
            <span className={styles.unidadCoste}>créditos</span>
          </div>
        </div>

        <ul className={styles.listaAtributos}>
          {atributos.map((atributo) => (
            <li key={atributo.etiqueta} className={styles.itemAtributo}>
              <div className={styles.filaEtiquetaAtributo}>
                <span className={styles.nombreAtributo}>
                  {atributo.etiqueta}
                </span>
                <span className={styles.valorAtributo}>{atributo.valor}</span>
              </div>
              <progress
                className={styles.barraAtributo}
                value={Math.min(Math.max(atributo.valor, 0), 100)}
                max={100}
              />
            </li>
          ))}
        </ul>

        {reclutable && (
          <button
            type="button"
            className={styles.boton}
            aria-pressed={activo}
            disabled={equipoCompleto}
            onClick={alternarReclutamiento}
          >
            {activo
              ? "Retirar agente"
              : equipoCompleto
                ? "Equipo completo"
                : "+ Reclutar agente"}
          </button>
        )}
      </div>
    </article>
  );
}
