"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

type ErrorConEstado = Error & { status?: number };

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, limpiarSesion } = useSesion();
  const [cerrando, setCerrando] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");

  const actual = (href: string) => (ruta === href ? "page" : undefined);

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
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={actual(enlace.href)}
          >
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>

      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
          <button
            type="button"
            className="boton-primario"
            onClick={manejarSalir}
            disabled={cerrando}
          >
            {cerrando ? "Saliendo…" : "Salir"}
          </button>
          {errorSalida && (
            <span role="alert">
              {errorSalida}{" "}
              <button type="button" onClick={manejarSalir} disabled={cerrando}>
                Reintentar
              </button>
            </span>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
