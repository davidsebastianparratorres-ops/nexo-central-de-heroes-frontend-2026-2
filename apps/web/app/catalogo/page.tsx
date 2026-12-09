import { Suspense } from "react";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { ListaCatalogo } from "../../components/ListaCatalogo";
import styles from "./page.module.css";

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

function normalizarHeroes(datos: unknown): Heroe[] {
  const elementos = Array.isArray(datos)
    ? datos
    : esObjeto(datos) && Array.isArray(datos.heroes)
      ? datos.heroes
      : esObjeto(datos) && Array.isArray(datos.results)
        ? datos.results
        : null;

  if (!elementos) {
    throw new Error(
      "La respuesta del servidor no contiene una lista de héroes.",
    );
  }

  return elementos.map((elemento, indice) => {
    if (!esObjeto(elemento)) {
      throw new Error(`El héroe ${indice + 1} tiene un formato inválido.`);
    }

    if (
      typeof elemento.id !== "number" ||
      !Number.isInteger(elemento.id) ||
      typeof elemento.nombre !== "string" ||
      typeof elemento.rol !== "string" ||
      typeof elemento.coste !== "number" ||
      typeof elemento.fuerza !== "number" ||
      typeof elemento.inteligencia !== "number" ||
      typeof elemento.velocidad !== "number"
    ) {
      throw new Error(`El héroe ${indice + 1} tiene datos incompletos.`);
    }

    let arte: Heroe["arte"];
    if (esObjeto(elemento.arte)) {
      const { retrato, cuerpoCompleto, columna, fila, columnas, filas } =
        elemento.arte;
      if (
        typeof retrato === "string" &&
        typeof columna === "number" &&
        typeof fila === "number" &&
        typeof columnas === "number" &&
        typeof filas === "number"
      ) {
        arte = {
          retrato,
          ...(typeof cuerpoCompleto === "string" ? { cuerpoCompleto } : {}),
          columna,
          fila,
          columnas,
          filas,
        };
      }
    }

    return {
      id: elemento.id,
      nombre: elemento.nombre,
      rol: elemento.rol,
      coste: elemento.coste,
      fuerza: elemento.fuerza,
      inteligencia: elemento.inteligencia,
      velocidad: elemento.velocidad,
      ...(arte ? { arte } : {}),
    };
  });
}

export default async function Catalogo() {
  const datos = await cargarCatalogoServidor(API_NEXO, "catalogo");
  const heroes = normalizarHeroes(datos);

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <p className="kicker">Base de datos de agentes</p>
        <h1 className={styles.titulo}>Catálogo</h1>
        <p className={styles.subtitulo}>
          Consulta los perfiles operativos, especialidades y atributos de cada
          agente registrado en la red NEXO.
        </p>
      </header>

      <FiltrosCatalogo />

      <Suspense
        fallback={
          <p className={styles.estado} role="status">
            Filtrando catálogo…
          </p>
        }
      >
        <ListaCatalogo heroes={heroes} />
      </Suspense>
    </main>
  );
}
