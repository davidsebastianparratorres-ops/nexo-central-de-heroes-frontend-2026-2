import { EstadoCatalogo } from "./EstadoCatalogo";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { useEffect, useMemo, useReducer, useState } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { useCatalogo } from "./useCatalogo";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import {
  calcularPotenciaEquipo,
  calcularPotenciaJs,
  type ResultadoPotencia,
} from "./potenciaWasm";

export function App() {
  const baseUrl =
    import.meta.env.VITE_API_URL ||
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const { heroes, cargando, error, reintentar } = useCatalogo(
    `${baseUrl}/catalogo`,
  );

  const parametrosIniciales = new URLSearchParams(window.location.search);
  const [busqueda, setBusqueda] = useState(
    () => parametrosIniciales.get("nombre") ?? "",
  );
  const [rolFiltro, setRolFiltro] = useState(
    () => parametrosIniciales.get("rol") ?? "",
  );

  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null,
  );
  const [detalleMision, setDetalleMision] = useState<string | null>(null);

  const [ids, dispatch] = useReducer(equipoReducer, []);
  const equipo = useMemo(
    () => heroes.filter((heroe) => ids.includes(heroe.id)),
    [heroes, ids],
  );

  const [resultadoWasm, setResultadoWasm] = useState<ResultadoPotencia | null>(
    null,
  );
  const [simularFalloWasm, setSimularFalloWasm] = useState(false);

  useEffect(() => {
    let cancelado = false;
    const rutaWasm = simularFalloWasm
      ? "/potencia-inexistente.wasm"
      : "/potencia.wasm";

    calcularPotenciaEquipo(equipo, rutaWasm).then((resultado) => {
      if (!cancelado) {
        setResultadoWasm(resultado);
      }
    });

    return () => {
      cancelado = true;
    };
  }, [equipo, simularFalloWasm]);

  const onReclutar = (heroe: Heroe) => {
    setHeroeSeleccionado(heroe);
    dispatch({ tipo: "añadir", id: heroe.id });
  };

  const rolesDisponibles = Array.from(
    new Set(heroes.map((heroe) => heroe.rol).filter(Boolean)),
  );

  const visibles =
    !cargando && !error
      ? filtrarHeroes(heroes, busqueda).filter((heroe) =>
          rolFiltro ? heroe.rol === rolFiltro : true,
        )
      : [];

  const consulta = serializarFiltros(busqueda, rolFiltro);
  const enlace = `${window.location.pathname}?${consulta}`;
  const resumen = resumirEquipo(visibles);

  const etiqueta = etiquetaMision({
    nombre: "Apagón en el puerto",
    presupuesto: 0,
  });

  const estadoCatalogo: "cargando" | "error" | "listo" = cargando
    ? "cargando"
    : error
      ? "error"
      : "listo";

  const heroesResumen = visibles.map(({ id, nombre }) => ({ id, nombre }));

  const manejarSeleccionHeroe = (id: number) => {
    const encontrado = heroes.find((heroe) => heroe.id === id);
    if (encontrado) {
      setHeroeSeleccionado(encontrado);
    }
    dispatch({ tipo: "añadir", id });
  };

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
      <section aria-label="Encabezado de misión" className="superficie">
        <p>
          Misión: <strong>{etiqueta.nombre}</strong> · Presupuesto:{" "}
          <strong>{etiqueta.presupuesto}</strong>
        </p>
        <button
          type="button"
          className="boton-primario"
          onClick={abrirDetalleMision}
        >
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
        <p className="kicker">RETO 04 · Equipo: {equipo.length} / 4</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <section aria-label="Equipo actual" className="superficie">
        <p>Equipo: {equipo.length} / 4</p>
        {equipo.length > 0 && (
          <>
            <ul>
              {equipo.map((integrante) => (
                <li key={integrante.id}>
                  {integrante.nombre}{" "}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ tipo: "retirar", id: integrante.id })
                    }
                  >
                    Retirar
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => dispatch({ tipo: "vaciar" })}>
              Vaciar equipo
            </button>
          </>
        )}

        {resultadoWasm && (
          <div aria-label="Potencia del equipo con WebAssembly">
            <p>
              Potencia del equipo: <strong>{resultadoWasm.potencia}</strong>{" "}
              (paridad JS: <strong>{calcularPotenciaJs(equipo)}</strong>)
            </p>
            <p>
              Motor: <strong>{resultadoWasm.motor}</strong> · Carga:{" "}
              {resultadoWasm.tiempoCargaMs} ms · Cálculo:{" "}
              {resultadoWasm.tiempoCalculoMs} ms
            </p>
            {resultadoWasm.errorCarga && (
              <p role="status">
                Fallback JS activo ({resultadoWasm.errorCarga})
              </p>
            )}
            <button
              type="button"
              onClick={() => setSimularFalloWasm((actual) => !actual)}
            >
              {simularFalloWasm
                ? "Usar /potencia.wasm"
                : "Simular carga fallida de WASM"}
            </button>
          </div>
        )}
      </section>

      <section aria-live="polite" className="superficie">
        <p>
          Héroe seleccionado:{" "}
          <strong>
            {heroeSeleccionado ? heroeSeleccionado.nombre : "Ninguno"}
          </strong>
        </p>
        <button
          type="button"
          className="boton-primario"
          onClick={() => {
            if (heroeSeleccionado) {
              dispatch({ tipo: "añadir", id: heroeSeleccionado.id });
            }
          }}
        >
          {heroeSeleccionado
            ? `Reclutar elegido: ${heroeSeleccionado.nombre}`
            : "Sin héroe elegido"}
        </button>
      </section>

      <button
        type="button"
        onClick={() => setMostrarCatalogo((actual) => !actual)}
      >
        {mostrarCatalogo ? "Desmontar catálogo" : "Montar catálogo"}
      </button>

      {mostrarCatalogo && (
        <section aria-label="Catálogo de héroes">
          {cargando ? (
            <p role="status">Buscando héroes…</p>
          ) : error ? (
            <div role="alert" className="superficie">
              <p>{error}</p>
              <button
                type="button"
                className="boton-primario"
                onClick={reintentar}
              >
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
              <label htmlFor="filtrar-rol">Rol</label>
              <select
                id="filtrar-rol"
                value={rolFiltro}
                onChange={(e) => setRolFiltro(e.target.value)}
              >
                <option value="">Todos los roles</option>
                {rolesDisponibles.map((rol) => (
                  <option key={rol} value={rol}>
                    {rol}
                  </option>
                ))}
              </select>

              <a href={enlace}>Compartir filtros</a>
              <EstadoCatalogo
                estado={estadoCatalogo}
                heroes={heroesResumen}
                error={error}
                onReintentar={reintentar}
                onSeleccionar={manejarSeleccionHeroe}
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
        </section>
      )}
    </main>
  );
}