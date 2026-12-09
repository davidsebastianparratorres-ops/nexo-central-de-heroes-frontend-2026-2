"use client";

import { useCallback, useEffect, useState } from "react";
import { obtenerHeroes } from "../lib/servicios";
import { TarjetaHeroe } from "./TarjetaHeroe";
import type { Heroe } from "../../../packages/dominio/tipos";

type RespuestaPagina = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

export function ListaCatalogo({
  heroesIniciales = [],
}: {
  heroesIniciales?: Heroe[];
}) {
  const [pagina, setPagina] = useState(1);
  const [heroes, setHeroes] = useState<Heroe[]>(heroesIniciales);
  const [total, setTotal] = useState<number>(heroesIniciales.length);
  const [haySiguiente, setHaySiguiente] = useState<boolean>(false);
  const [hayAnterior, setHayAnterior] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(heroesIniciales.length === 0);
  const [error, setError] = useState<string>("");
  const [intento, setIntento] = useState<number>(0);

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

    obtenerHeroes(pagina)
      .then((datos: RespuestaPagina) => {
        if (cancelado) return;
        setHeroes(Array.isArray(datos.results) ? datos.results : []);
        setTotal(typeof datos.count === "number" ? datos.count : 0);
        setHaySiguiente(Boolean(datos.next));
        setHayAnterior(Boolean(datos.previous));
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        setError(err instanceof Error ? err.message : "Error al cargar héroes");
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [pagina, intento]);

  if (cargando) {
    return <p role="status">Cargando héroes…</p>;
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

  return (
    <section aria-label="Lista de héroes">
      <p>
        Página {pagina} · Mostrando {heroes.length} de {total} héroes
      </p>
      <div className="catalogo-grid">
        {heroes.map((heroe) => (
          <TarjetaHeroe key={heroe.id} heroe={heroe} />
        ))}
      </div>
      <div className="paginacion">
        <button
          type="button"
          disabled={!hayAnterior}
          onClick={() => setPagina((p) => Math.max(1, p - 1))}
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={!haySiguiente}
          onClick={() => setPagina((p) => p + 1)}
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}