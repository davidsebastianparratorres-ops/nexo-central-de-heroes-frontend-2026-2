"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useEquipo } from "../context/equipo";
import { cacheCatalogoPublico } from "../lib/catalogoPublico";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";

export function CatalogoReclutable() {
  const searchParams = useSearchParams();
  const busqueda = searchParams.get("nombre") ?? "";
  const rolFiltro = (searchParams.get("rol") ?? "").trim().toLocaleLowerCase();

  const { ids, despachar } = useEquipo();
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    cacheCatalogoPublico
      .obtener()
      .then((lista) => {
        if (activo) {
          setHeroes(lista);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (activo) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el catálogo."
          );
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  async function manejarActualizar() {
    cacheCatalogoPublico.invalidar();
    setCargando(true);
    setError("");
    try {
      const lista = await cacheCatalogoPublico.obtener();
      setHeroes(lista);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar el catálogo."
      );
    } finally {
      setCargando(false);
    }
  }

  const visibles = filtrarHeroes(heroes, busqueda).filter((heroe) =>
    rolFiltro ? heroe.rol.toLocaleLowerCase() === rolFiltro : true
  );

  return (
    <section aria-label="Héroes disponibles">
      <div>
        <button type="button" onClick={manejarActualizar} disabled={cargando}>
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
      </div>

      {cargando && <p role="status">Cargando catálogo público…</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={manejarActualizar}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <ul>
          {visibles.map((heroe) => {
            const seleccionado = ids.includes(heroe.id);
            return (
              <li key={heroe.id}>
                <EnlaceHeroe heroe={heroe} /> — {heroe.rol} (Coste:{" "}
                {heroe.coste}, Potencia:{" "}
                {Math.round(
                  (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3
                )}
                ){" "}
                <button
                  type="button"
                  aria-pressed={seleccionado}
                  onClick={() =>
                    despachar({
                      tipo: seleccionado ? "retirar" : "añadir",
                      id: heroe.id,
                    })
                  }
                >
                  {seleccionado ? "Retirar" : "Reclutar"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
