"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { cerrarSesion } from "../lib/autenticacion";
import styles from "./Cabecera.module.css";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/formacion/1", texto: "Sala de mando" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

type ErrorConEstado = Error & { status?: number };

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, limpiarSesion } = useSesion();
  const { ids } = useEquipo();
  const [cerrando, setCerrando] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");

  const actual = (href: string) =>
    ruta === href ||
    (href === "/formacion/1" && ruta.startsWith("/formacion/"))
      ? "page"
      : undefined;

  async function manejarSalir() {
    if (!sesion) return;
    setCerrando(true);
    setErrorSalida("");

    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      if (errorHttp?.status === 401) {
        limpiarSesion();
        return;
      }
      setErrorSalida(
        errorHttp?.message || "No se pudo cerrar sesión. Revisa tu conexión.",
      );
    } finally {
      setCerrando(false);
    }
  }

  return (
    <header className={styles.cabecera}>
      <div className={styles.contenedor}>
        <Link href="/" className={styles.marca}>
          <span className={styles.tituloMarca}>NEXO</span>
          <span className={styles.subtituloMarca}>Operations Network</span>
        </Link>

        <nav className={styles.navegacion} aria-label="Principal">
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={
                enlace.href === "/formacion/1"
                  ? `${styles.enlace} ${styles.enlaceSalaMando}`
                  : styles.enlace
              }
              aria-current={actual(enlace.href)}
            >
              {enlace.texto}
              {enlace.href === "/formacion/1" && (
                <span className={styles.contadorSalaMando} aria-hidden="true">
                  {ids.length}
                </span>
              )}
            </Link>
          ))}
          {sesion?.usuario.rol === "coordinador" && (
            <Link
              href="/coordinacion"
              className={styles.enlace}
              aria-current={actual("/coordinacion")}
            >
              Coordinación
            </Link>
          )}
        </nav>

        {sesion ? (
          <div className={styles.zonaSesion}>
            <span className={styles.estadoCentral}>Central en línea</span>
            <span className={styles.usuario}>
              <span className={styles.indicadorActivo} aria-hidden="true" />
              {sesion.usuario.usuario}
            </span>
            <button
              type="button"
              className="boton-primario"
              onClick={manejarSalir}
              disabled={cerrando}
            >
              {cerrando ? "Saliendo…" : "Salir"}
            </button>
            {errorSalida && (
              <span className={styles.alertaSalida} role="alert">
                {errorSalida}
                <button
                  type="button"
                  className={styles.botonReintentar}
                  onClick={manejarSalir}
                  disabled={cerrando}
                >
                  Reintentar
                </button>
              </span>
            )}
          </div>
        ) : (
          <div className={styles.zonaSesion}>
            <span className={styles.estadoCentral}>Central en línea</span>
            <Link
              href="/ingresar"
              className={`boton-primario ${styles.enlaceAcceso}`}
            >
              Ingresar
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
