"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useEquipo } from "../context/equipo";
import { cacheCatalogoPublico } from "../lib/catalogoPublico";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./CatalogoReclutable.module.css";

export function CatalogoReclutable() {
  const searchParams = useSearchParams();
  const busqueda = searchParams.get("nombre") ?? "";
  const rolFiltro = (searchParams.get("rol") ?? "").trim().toLocaleLowerCase();

  const { ids } = useEquipo();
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
            err instanceof Error
              ? err.message
              : "No se pudo cargar el catálogo.",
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
        err instanceof Error ? err.message : "No se pudo cargar el catálogo.",
      );
    } finally {
      setCargando(false);
    }
  }

  const visibles = filtrarHeroes(heroes, busqueda).filter((heroe) =>
    rolFiltro ? heroe.rol.toLocaleLowerCase() === rolFiltro : true,
  );

  return (
    <div className={styles.contenedor}>
      <div className={styles.cabecera}>
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 className={styles.titulo}>Arsenal de héroes</h2>
        </div>

        <div className={styles.controlesDerecha}>
          <span className={styles.contador}>
            {visibles.length} / {heroes.length} agentes
          </span>
          <button
            type="button"
            className={styles.botonActualizar}
            onClick={manejarActualizar}
            disabled={cargando}
          >
            {cargando ? "Actualizando…" : "Actualizar"}
          </button>
        </div>
      </div>

      {cargando && (
        <p className={styles.estado} role="status">
          Cargando catálogo público…
        </p>
      )}

      {error && (
        <div className={styles.alerta} role="alert">
          <p className={styles.alertaTexto}>{error}</p>
          <button
            type="button"
            className={styles.botonActualizar}
            onClick={manejarActualizar}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <div className={styles.rejilla}>
          {visibles.map((heroe) => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              seleccionada={ids.includes(heroe.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
