"use client";

import { useSearchParams } from "next/navigation";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./ListaCatalogo.module.css";

type Props = {
  heroes: Heroe[];
};

export function ListaCatalogo({ heroes }: Props) {
  const searchParams = useSearchParams();
  const nombre = searchParams.get("nombre") ?? "";
  const rol = (searchParams.get("rol") ?? "").trim().toLocaleLowerCase();

  const visibles = filtrarHeroes(heroes, nombre).filter((heroe) =>
    rol ? heroe.rol.toLocaleLowerCase() === rol : true,
  );

  return (
    <div className={styles.contenedor}>
      <div className={styles.cabecera}>
        <span className="kicker">01 / Directorio completo</span>
        <span className={styles.contador}>
          {visibles.length} / {heroes.length} agentes
        </span>
      </div>

      {visibles.length === 0 ? (
        <p className={styles.vacio}>
          Ningún héroe coincide con los filtros actuales.
        </p>
      ) : (
        <div className={styles.rejilla}>
          {visibles.map((heroe) => (
            <TarjetaHeroe key={heroe.id} heroe={heroe} reclutable={false} />
          ))}
        </div>
      )}
    </div>
  );
}
