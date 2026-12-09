"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import styles from "./FichaHeroe.module.css";

type Props = {
  heroe: Heroe;
  botonOrigen: HTMLButtonElement | null;
  onClose: () => void;
};

type EstiloRelleno = CSSProperties & { "--valor": number };

function calcularPosicionSprite(heroe: Heroe): string {
  const arte = heroe.arte;
  if (!arte || arte.columnas <= 1 || arte.filas <= 1) return "0% 0%";

  const x = (arte.columna / (arte.columnas - 1)) * 100;
  const y = (arte.fila / (arte.filas - 1)) * 100;
  return `${x}% ${y}%`;
}

function crearEstiloRelleno(valor: number): EstiloRelleno {
  return { "--valor": Math.min(Math.max(valor, 0), 100) };
}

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

  const potencia = resumirEquipo([heroe]).potencia;
  const atributos = [
    { nombre: "Fuerza", valor: heroe.fuerza },
    { nombre: "Inteligencia", valor: heroe.inteligencia },
    { nombre: "Velocidad", valor: heroe.velocidad },
  ];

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
      <div className={styles.contenido}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.kickerFicha}>Expediente del héroe</p>
            <h2 id={`titulo-heroe-${heroe.id}`} className={styles.titulo}>
              {heroe.nombre}
            </h2>
          </div>
          <button
            ref={botonCerrarRef}
            type="button"
            className={styles.botonCerrar}
            onClick={() => dialogoRef.current?.close()}
          >
            Cerrar ×
          </button>
        </header>

        <div className={styles.panelArte}>
          {heroe.arte?.retrato && (
            <span
              className={styles.spriteFicha}
              aria-hidden="true"
              style={{
                backgroundImage: `url(${heroe.arte.retrato})`,
                backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
                backgroundPosition: calcularPosicionSprite(heroe),
              }}
            />
          )}
          <span className={styles.plataformaFicha} aria-hidden="true" />
          <span className={styles.codigoHeroe}>
            Agente NEXO · #{String(heroe.id).padStart(3, "0")}
          </span>
        </div>

        <section className={styles.panelDatos}>
          <p className={styles.descripcion}>
            Potencia estimada: {potencia} puntos.
          </p>

          <div className={styles.filaPoder}>
            <div className={styles.grupoPoder}>
              <span>Rol operativo</span>
              <span className={styles.chipPoder}>{heroe.rol}</span>
            </div>
            <span className={styles.costeFicha}>{heroe.coste} créditos</span>
          </div>

          <div>
            <p className={styles.kickerFicha}>Atributos base</p>
            <ul className={styles.atributos} aria-label="Atributos del héroe">
              {atributos.map((atributo) => {
                const valor = Math.min(Math.max(atributo.valor, 0), 100);
                return (
                  <li key={atributo.nombre} className={styles.atributo}>
                    <div className={styles.filaAtributo}>
                      <span>{atributo.nombre}</span>
                      <span>
                        <span className={styles.valorAtributo}>
                          {atributo.valor}
                        </span>
                        <span className={styles.maximoAtributo}> / 100</span>
                      </span>
                    </div>
                    <div
                      className={styles.pista}
                      role="meter"
                      aria-label={atributo.nombre}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={valor}
                      aria-valuetext={`${atributo.valor} de 100`}
                    >
                      <div
                        className={styles.relleno}
                        style={crearEstiloRelleno(atributo.valor)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.acciones}>
            <Link
              className={styles.enlaceExpediente}
              href={`/heroes/${heroe.id}`}
            >
              Ver expediente completo <span aria-hidden="true">↗</span>
            </Link>
            <button
              type="button"
              className={styles.botonAccion}
              onClick={() => dialogoRef.current?.close()}
            >
              Cerrar ficha
            </button>
          </div>
        </section>
      </div>
    </dialog>
  );
}
