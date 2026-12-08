import { useCallback, useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { Heroe } from "../../../packages/dominio/tipos";

type RespuestaCatalogo = Heroe[] | { heroes?: Heroe[] };

function extraerHeroes(datos: RespuestaCatalogo): Heroe[] {
  if (Array.isArray(datos)) {
    return datos;
  }
  return Array.isArray(datos?.heroes) ? datos.heroes : [];
}

export function useCatalogo(url: string) {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [intento, setIntento] = useState<number>(0);

  const reintentar = useCallback(() => {
    setIntento((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError("");

    cargarJSON<RespuestaCatalogo>(url, controller.signal)
      .then((datos) => {
        if (controller.signal.aborted) return;
        setHeroes(extraerHeroes(datos));
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) {
          setError(e instanceof Error ? e.message : String(e));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controller.abort();
  }, [url, intento]);

  return { heroes, cargando, error, reintentar };
}
