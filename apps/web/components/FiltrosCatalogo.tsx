"use client";

import { Suspense, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { serializarFiltros } from "../../../packages/dominio/filtros";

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

  return (
    <form onSubmit={aplicarFiltros} aria-label="Filtros del catálogo">
      <div>
        <label htmlFor="filtro-nombre">Buscar por nombre</label>
        <input
          id="filtro-nombre"
          type="search"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
      </div>
      <div>
        <label htmlFor="filtro-rol">Filtrar por rol</label>
        <input
          id="filtro-rol"
          type="text"
          value={rol}
          onChange={(evento) => setRol(evento.target.value)}
        />
      </div>
      <button type="submit">Aplicar filtros</button>
      <button
        type="button"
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
