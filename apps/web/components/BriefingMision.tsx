"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { consultarMision, type MisionDetalle } from "../lib/consultas";

type Props = {
  misionId: number;
};

export function BriefingMision({ misionId }: Props) {
  const [mision, setMision] = useState<MisionDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  const botonAbrirRef = useRef<HTMLButtonElement | null>(null);
  const dialogoRef = useRef<HTMLDivElement | null>(null);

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

    consultarMision(misionId)
      .then((datos) => {
        if (cancelado) return;
        setMision(datos);
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo consultar el briefing de la misión."
        );
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [misionId, intento]);

useEffect(() => {
    if (!dialogoAbierto) return;

    const botonAbrir = botonAbrirRef.current;
    const dialogo = dialogoRef.current;
    const enfocables = dialogo?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    enfocables?.[0]?.focus();

    function manejarTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        setDialogoAbierto(false);
        return;
      }

      if (evento.key === "Tab" && enfocables && enfocables.length > 0) {
        const primero = enfocables[0];
        const ultimo = enfocables[enfocables.length - 1];

        if (evento.shiftKey && document.activeElement === primero) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && document.activeElement === ultimo) {
          evento.preventDefault();
          primero.focus();
        }
      }
    }

    document.addEventListener("keydown", manejarTeclado);
    return () => {
      document.removeEventListener("keydown", manejarTeclado);
      botonAbrir?.focus();
    };
  }, [dialogoAbierto]);

  if (cargando) {
    return <p role="status">Cargando briefing de la misión…</p>;
  }

  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (!mision) {
    return <p>No se encontró información para la misión {misionId}.</p>;
  }

  return (
    <section aria-labelledby="titulo-briefing">
      <h2 id="titulo-briefing">{mision.nombre}</h2>
      <p>
        Lugar: <strong>{mision.lugar?.nombre ?? "Sin ubicación"}</strong>
      </p>

      <div>
        <strong>Héroes vinculados ({mision.heroes?.length ?? 0}):</strong>
        {mision.heroes && mision.heroes.length > 0 ? (
          <ul>
            {mision.heroes.map((heroe) => (
              <li key={heroe.id}>
                {heroe.nombre} ({heroe.rol})
              </li>
            ))}
          </ul>
        ) : (
          <p>Sin héroes asignados aún.</p>
        )}
      </div>

      <button
        ref={botonAbrirRef}
        type="button"
        onClick={() => setDialogoAbierto(true)}
      >
        Abrir briefing
      </button>

      {dialogoAbierto && (
        <div
          ref={dialogoRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-dialogo-briefing"
        >
          <h3 id="titulo-dialogo-briefing">Briefing · {mision.nombre}</h3>
          <p>Sector: {mision.lugar?.nombre}</p>
          <ul>
            {mision.heroes.map((heroe) => (
              <li key={heroe.id}>
                #{heroe.id} · {heroe.nombre} — {heroe.rol}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setDialogoAbierto(false)}>
            Cerrar briefing
          </button>
        </div>
      )}
    </section>
  );
}