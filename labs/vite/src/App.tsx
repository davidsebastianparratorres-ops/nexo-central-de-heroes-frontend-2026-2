import {
  validarCatalogo,
  type EstadoCarga,
} from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { reclutar } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [estadoCarga, setEstadoCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });
  const [intento, setIntento] = useState(0);
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null,
  );
  const [busqueda, setBusqueda] = useState("");
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [detalleMision, setDetalleMision] = useState<string | null>(null);
  const onReclutar = (heroe: Heroe) =>
    setEquipo((actual) => reclutar(actual, heroe));
  useEffect(() => {
    const controller = new AbortController();
    setEstadoCarga({ estado: "cargando" });

    fetch(
      (import.meta.env.VITE_API_URL ||
        "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
      { signal: controller.signal },
    )
      .then((r) => {
        if (!r.ok) throw new Error("No pudimos cargar los héroes");
        return r.json();
      })
      .then((datos: unknown) => {
        const validacion = validarCatalogo(datos);
        if (!validacion.ok) {
          setEstadoCarga({ estado: "error", mensaje: validacion.error });
          return;
        }
        setEstadoCarga({ estado: "listo", datos: validacion.heroes });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "error",
            mensaje: e instanceof Error ? e.message : String(e),
          });
        }
      });

    return () => controller.abort();
  }, [intento]);

  const visibles =
    estadoCarga.estado === "listo"
      ? filtrarHeroes(estadoCarga.datos, busqueda)
      : [];

  const resumen = resumirEquipo(estadoCarga.estado === "listo" ? visibles : []);
  const etiqueta = etiquetaMision({
    nombre: "Apagón en el puerto",
    presupuesto: 0,
  });
  const abrirDetalleMision = async () => {
    try {
      const modulo = await import("../../../packages/dominio/etiqueta");
      const info = modulo.etiquetaMision({
        nombre: etiqueta.nombre,
        presupuesto: etiqueta.presupuesto,
      });
      setDetalleMision(
        `Detalle cargado: ${info.nombre} · Presupuesto: ${info.presupuesto}`,
      );
    } catch {
      setDetalleMision("No fue posible cargar el detalle de la misión.");
    }
  };
  return (
    <main>
      <section aria-label="Encabezado de misión">
        <p>
          Misión: <strong>{etiqueta.nombre}</strong> · Presupuesto:{" "}
          <strong>{etiqueta.presupuesto}</strong>
        </p>
        <button type="button" onClick={abrirDetalleMision}>
          Abrir detalle de misión
        </button>
        {detalleMision && <p role="status">{detalleMision}</p>}
      </section>
      <p>
        {resumen.coste} créditos · {resumen.potencia} de potencia
        {resumen.roles.length > 0
          ? ` · Roles: ${resumen.roles.join(", ")}`
          : ""}
      </p>
      <header>
        <p>RETO 04 · Equipo: {equipo.length} / 4</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <section aria-live="polite">
        <p>
          Héroe seleccionado:{" "}
          <strong>
            {heroeSeleccionado ? heroeSeleccionado.nombre : "Ninguno"}
          </strong>
        </p>
        <button type="button">
          {heroeSeleccionado
            ? `Héroe elegido: ${heroeSeleccionado.nombre}`
            : "Sin héroe elegido"}
        </button>
      </section>

      {estadoCarga.estado === "cargando" ? (
        <p role="status">Buscando héroes…</p>
      ) : estadoCarga.estado === "error" ? (
        <div role="alert">
          <p>{estadoCarga.mensaje}</p>
          <button type="button" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <label htmlFor="buscar-heroe">Buscar agente</label>
          <input
            id="buscar-heroe"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej. BRUMA"
          />
          <h2>{visibles.length} héroes disponibles</h2>
          <div className="catalogo">
            {visibles.map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={onReclutar}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
