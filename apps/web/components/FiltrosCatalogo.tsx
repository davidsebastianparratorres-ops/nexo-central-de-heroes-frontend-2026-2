"use client";

import { Suspense, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import styles from "./FiltrosCatalogo.module.css";

const ROLES_RAPIDOS = ["Todos", "Vanguardia", "Control", "Soporte"];

function FormularioFiltros() {
  const searchParams = useSearchParams();
  const nombreEnUrl = searchParams.get("nombre") ?? "";
  const rolEnUrl = searchParams.get("rol") ?? "";

  return (
    <CamposFiltros
      key={JSON.stringify([nombreEnUrl, rolEnUrl])}
      nombreInicial={nombreEnUrl}
      rolInicial={rolEnUrl}
    />
  );
}

function CamposFiltros({
  nombreInicial,
  rolInicial,
}: {
  nombreInicial: string;
  rolInicial: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [nombre, setNombre] = useState(nombreInicial);
  const [rol, setRol] = useState(rolInicial);

  function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const consulta = serializarFiltros(nombre.trim(), rol.trim());
    router.push(`${pathname}?${consulta}`, { scroll: false });
  }

  function seleccionarRolRapido(valor: string) {
    const rolNuevo = valor === "Todos" ? "" : valor;
    setRol(rolNuevo);
    const consulta = serializarFiltros(nombre.trim(), rolNuevo);
    router.push(`${pathname}?${consulta}`, { scroll: false });
  }

  return (
    <form
      className={styles.formulario}
      onSubmit={aplicarFiltros}
      aria-label="Filtros del catálogo"
    >
      <div className={styles.campos}>
        <div className={styles.grupoCampo}>
          <label className={styles.etiqueta} htmlFor="filtro-nombre">
            Buscar por nombre
          </label>
          <input
            id="filtro-nombre"
            className={styles.entrada}
            type="search"
            placeholder="Buscar por nombre o poder…"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
          />
        </div>

        <div className={styles.grupoCampo}>
          <label className={styles.etiqueta} htmlFor="filtro-rol">
            Filtrar por rol
          </label>
          <input
            id="filtro-rol"
            className={styles.entrada}
            type="text"
            placeholder="Ej. Vanguardia, Control, Soporte…"
            value={rol}
            onChange={(evento) => setRol(evento.target.value)}
          />
        </div>
      </div>

      <div className={styles.barraInferior}>
        <div className={styles.pildorasRol} role="group" aria-label="Roles">
          {ROLES_RAPIDOS.map((item) => {
            const activo =
              item === "Todos"
                ? rol.trim() === ""
                : rol.trim().toLocaleLowerCase() === item.toLocaleLowerCase();
            return (
              <button
                key={item}
                type="button"
                className={`${styles.pildora} ${
                  activo ? styles.pildoraActiva : ""
                }`}
                aria-pressed={activo}
                onClick={() => seleccionarRolRapido(item)}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className={styles.acciones}>
          <button type="submit" className="boton-primario">
            Aplicar filtros
          </button>
          <button
            type="button"
            className={styles.botonLimpiar}
            onClick={() => {
              setNombre("");
              setRol("");
              router.push(`${pathname}?${serializarFiltros("", "")}`, {
                scroll: false,
              });
            }}
          >
            Limpiar filtros
          </button>
        </div>
      </div>
    </form>
  );
}

export function FiltrosCatalogo() {
  return (
    <Suspense fallback={<p role="status">Cargando filtros…</p>}>
      <FormularioFiltros />
    </Suspense>
  );
}
