"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { consultarMision } from "../lib/consultas";
import styles from "./ModalMision.module.css";

export type DatosMision = {
  id: number;
  numero: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  riesgo?: string;
  descripcion?: string;
};

type Props = {
  mision: DatosMision;
  /** Si se pasa, el pie muestra "Formar equipo" como enlace. Si no, solo cierra. */
  hrefFormar?: string;
  onCerrar: () => void;
};

export function ModalMision({ mision, hrefFormar, onCerrar }: Props) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const botonCerrarRef = useRef<HTMLButtonElement>(null);
  const origenRef = useRef<HTMLElement | null>(null);
  const [lugar, setLugar] = useState("Ciudad Nexo");

  // Apertura modal nativa: foco atrapado, Escape y capa inerte gratis.
  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;

    origenRef.current = document.activeElement as HTMLElement | null;
    if (!dialogo.open) dialogo.showModal();
    botonCerrarRef.current?.focus();
    document.documentElement.dataset.modalAbierto = "true";

    return () => {
      delete document.documentElement.dataset.modalAbierto;
      origenRef.current?.focus();
    };
  }, []);

  // Datos frescos del servidor (lugar). Si falla, queda "Ciudad Nexo".
  useEffect(() => {
    let cancelado = false;
    consultarMision(mision.id)
      .then((datos) => {
        if (!cancelado && datos.lugar?.nombre) setLugar(datos.lugar.nombre);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [mision.id]);

  function cerrar() {
    dialogoRef.current?.close();
  }

  const numero = String(mision.numero).padStart(2, "0");
  const subtitulo = [mision.riesgo, lugar].filter(Boolean).join(" · ");
  const objetivoTexto =
    mision.descripcion ?? "Prepara un equipo que pueda atender esta operación.";

  return (
    <dialog
      ref={dialogoRef}
      className={styles.dialogo}
      aria-labelledby={`titulo-modal-${mision.id}`}
      onClose={onCerrar}
      onKeyDown={(evento) => {
        if (evento.key === "Escape") {
          evento.preventDefault();
          cerrar();
        }
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) cerrar();
      }}
    >
      <div className={styles.desplazable}>
        <header className={styles.cabecera}>
          <Image
            className={styles.fondo}
            src="/ciudad-nexo.jpg"
            alt=""
            aria-hidden="true"
            width={1380}
            height={268}
          />
          <div className={styles.velo} aria-hidden="true" />
          <button
            ref={botonCerrarRef}
            type="button"
            className={styles.botonCerrar}
            onClick={cerrar}
          >
            Cerrar ×
          </button>
          <div className={styles.titulos}>
            <p className="kicker">Expediente de misión / {numero}</p>
            <h2 id={`titulo-modal-${mision.id}`} className={styles.titulo}>
              {mision.nombre}
            </h2>
            <p className={styles.subtitulo}>{subtitulo}</p>
          </div>
        </header>

        <div className={styles.cuerpo}>
          <div className={styles.bloqueObjetivo}>
            <span className={styles.etiquetaObjetivo}>Tu objetivo</span>
            <div>
              <p className={styles.fraseObjetivo}>{objetivoTexto}</p>
              <p className={styles.textoObjetivo}>
                La misión queda lista cuando cumples <strong>las cuatro condiciones</strong>.
              </p>
            </div>
          </div>

          <div>
            <h3 className={styles.tituloCondiciones}>
              Condiciones para completar la misión
            </h3>
            <div className={styles.rejillaCondiciones}>
              <div className={styles.condicion}>
                <span className={styles.etiquetaCondicion}>Integrantes</span>
                <span className={styles.cifra}>
                  2–4 <span className={styles.unidad}>héroes</span>
                </span>
                <span className={styles.nota}>Sin repetir personajes</span>
              </div>
              <div className={styles.condicion}>
                <span className={styles.etiquetaCondicion}>Presupuesto máximo</span>
                <span className={styles.cifra}>
                  {mision.presupuesto} <span className={styles.unidad}>créditos</span>
                </span>
                <span className={styles.nota}>Suma del coste del equipo</span>
              </div>
              <div className={styles.condicion}>
                <span className={styles.etiquetaCondicion}>Potencia mínima</span>
                <span className={styles.cifra}>
                  {mision.objetivo} <span className={styles.unidad}>puntos</span>
                </span>
                <span className={styles.nota}>Potencia combinada</span>
              </div>
            </div>
          </div>

          <div className={styles.cajaRoles}>
            <p className={styles.tituloRoles}>Roles obligatorios</p>
            <div className={styles.chipsRoles}>
              {mision.rolesRequeridos.length > 0 ? (
                mision.rolesRequeridos.map((rol) => (
                  <span key={rol} className={styles.chipRol}>
                    {rol}
                  </span>
                ))
              ) : (
                <span className={styles.chipRol}>Formación libre</span>
              )}
            </div>
            <p className={styles.subtituloRoles}>
              {mision.rolesRequeridos.length > 0
                ? "Incluye al menos un héroe de cada rol."
                : "No hay roles obligatorios en esta misión."}
            </p>
          </div>

          <details className={styles.detallesPotencia}>
            <summary>¿Cómo se calcula la potencia?</summary>
            <p>
              Se suman Fuerza, Inteligencia y Velocidad de todos los
              integrantes. La potencia del equipo es el resultado dividido
              entre 3 y redondeado al entero más cercano:{" "}
              <code>Math.round(sumaDeAtributos / 3)</code>.
            </p>
          </details>
        </div>
      </div>

      <footer className={styles.pie}>
        <p className={styles.notaPie}>
          Puedes cambiar los integrantes mientras preparas la misión.
        </p>
        {hrefFormar ? (
          <Link href={hrefFormar} className={`boton-primario ${styles.botonFormar}`}>
            <span>Formar equipo para esta misión</span>
            <span aria-hidden="true">↗</span>
          </Link>
        ) : (
          <button type="button" className="boton-primario" onClick={cerrar}>
            Seguir preparando el equipo
          </button>
        )}
      </footer>
    </dialog>
  );
}