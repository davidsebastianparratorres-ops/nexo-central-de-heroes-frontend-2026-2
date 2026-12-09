"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import styles from "./FichaHeroe.module.css";

type Props = {
  heroe: Heroe;
  botonOrigen: HTMLButtonElement | null;
  onClose: () => void;
};

export function FichaHeroe({ heroe, botonOrigen, onClose }: Props) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const botonCerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;

    if (!dialogo.open) dialogo.showModal();
    botonCerrarRef.current?.focus();

    return () => {
      botonOrigen?.focus();
    };
  }, [botonOrigen, onClose]);

  return (
    <dialog
      ref={dialogoRef}
      className={styles.dialogo}
      aria-labelledby={`titulo-heroe-${heroe.id}`}
      onClose={onClose}
      onKeyDown={(evento) => {
        if (evento.key === "Escape") {
          evento.preventDefault();
          dialogoRef.current?.close();
        }
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) {
          dialogoRef.current?.close();
        }
      }}
    >
      <header className={styles.cabecera}>
        <button
          ref={botonCerrarRef}
          type="button"
          className={styles.botonCerrar}
          onClick={() => dialogoRef.current?.close()}
        >
          Cerrar ×
        </button>
        <p className="kicker">Expediente del héroe</p>
        <h2 id={`titulo-heroe-${heroe.id}`} className={styles.titulo}>
          {heroe.nombre}
        </h2>
        <p className={styles.rol}>
          {heroe.rol} <span aria-hidden="true">·</span> {heroe.coste} créditos
        </p>
      </header>

      <div className={styles.cuerpo}>
        <dl className={styles.atributos}>
          <div className={styles.atributo}>
            <dt>Fuerza</dt>
            <dd>{heroe.fuerza}</dd>
          </div>
          <div className={styles.atributo}>
            <dt>Inteligencia</dt>
            <dd>{heroe.inteligencia}</dd>
          </div>
          <div className={styles.atributo}>
            <dt>Velocidad</dt>
            <dd>{heroe.velocidad}</dd>
          </div>
        </dl>

        <Link className={styles.enlaceExpediente} href={`/heroes/${heroe.id}`}>
          Ver expediente completo <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </dialog>
  );
}
