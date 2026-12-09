"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { obtenerHeroes } from "../lib/servicios";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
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
  const searchParams = useSearchParams();
  const nombreFiltro = searchParams.get("nombre") ?? "";
  const rolFiltro = searchParams.get("rol") ?? "";
  const rolNormalizado = rolFiltro.trim().toLocaleLowerCase();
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

  const heroesVisibles = filtrarHeroes(heroes, nombreFiltro).filter((heroe) =>
    rolNormalizado ? heroe.rol.toLocaleLowerCase() === rolNormalizado : true,
  );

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
        Página {pagina} · Mostrando {heroesVisibles.length} de {heroes.length}{" "}
        héroes de esta página ({total} en total)
      </p>
      {heroesVisibles.length > 0 ? (
        <div className="catalogo-grid">
          {heroesVisibles.map((heroe) => (
            <TarjetaHeroe key={heroe.id} heroe={heroe} />
          ))}
        </div>
      ) : (
        <p>No hay héroes que coincidan con los filtros en esta página.</p>
      )}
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
