import Image from "next/image";
import Link from "next/link";
import { BotonBriefing } from "../components/BotonBriefing";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { API_NEXO } from "../lib/config";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import styles from "./page.module.css";

type ArteExtendido = NonNullable<Heroe["arte"]> & {
  cuerpoCompleto?: string;
};

type HeroeConCuerpo = Heroe & {
  arte?: ArteExtendido;
};

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

function normalizarMisiones(datos: unknown): Mision[] {
  const elementos = Array.isArray(datos)
    ? datos
    : esObjeto(datos) && Array.isArray(datos.misiones)
      ? datos.misiones
      : esObjeto(datos) && Array.isArray(datos.results)
        ? datos.results
        : null;

  if (!elementos) {
    throw new Error(
      "La respuesta del servidor no contiene una lista de misiones.",
    );
  }

  return elementos.map((elemento, indice) => {
    if (!esObjeto(elemento)) {
      throw new Error(`La misión ${indice + 1} tiene un formato inválido.`);
    }

    const rolesRecibidos =
      elemento.rolesRequeridos ?? elemento.roles_requeridos ?? [];
    if (!Array.isArray(rolesRecibidos)) {
      throw new Error(
        `Los roles de la misión ${indice + 1} tienen un formato inválido.`,
      );
    }

    const rolesRequeridos = rolesRecibidos.map((rol) => {
      if (typeof rol === "string") {
        return rol.trim();
      }
      if (esObjeto(rol) && typeof rol.rol === "string") {
        return rol.rol.trim();
      }
      throw new Error(
        `Los roles de la misión ${indice + 1} tienen un formato inválido.`,
      );
    });

    if (
      typeof elemento.id !== "number" ||
      !Number.isInteger(elemento.id) ||
      typeof elemento.nombre !== "string" ||
      typeof elemento.presupuesto !== "number" ||
      typeof elemento.objetivo !== "number"
    ) {
      throw new Error(`La misión ${indice + 1} tiene datos incompletos.`);
    }

    return {
      id: elemento.id,
      nombre: elemento.nombre,
      presupuesto: elemento.presupuesto,
      objetivo: elemento.objetivo,
      rolesRequeridos: [...new Set(rolesRequeridos.filter(Boolean))],
      riesgo:
        typeof elemento.riesgo === "string" ? elemento.riesgo : undefined,
      descripcion:
        typeof elemento.descripcion === "string"
          ? elemento.descripcion
          : undefined,
    };
  });
}

function extraerHeroes(datos: unknown): HeroeConCuerpo[] {
  if (Array.isArray(datos)) return datos as HeroeConCuerpo[];
  if (esObjeto(datos) && Array.isArray(datos.heroes)) {
    return datos.heroes as HeroeConCuerpo[];
  }
  if (esObjeto(datos) && Array.isArray(datos.results)) {
    return datos.results as HeroeConCuerpo[];
  }
  return [];
}

function calcularPosicionSprite(arte: ArteExtendido): string {
  if (arte.columnas > 1 && arte.filas > 1) {
    const x = (arte.columna / (arte.columnas - 1)) * 100;
    const y = (arte.fila / (arte.filas - 1)) * 100;
    return `${x}% ${y}%`;
  }
  return "0% 0%";
}

export default async function Campana() {
  const [respuestaMisiones, respuestaCatalogo] = await Promise.all([
    cargarCatalogoServidor(API_NEXO, "misiones"),
    cargarCatalogoServidor(API_NEXO, "catalogo").catch(() => []),
  ]);

  const misiones = normalizarMisiones(respuestaMisiones);
  const heroes = extraerHeroes(respuestaCatalogo);

  const destacados = heroes
    .filter((h) => h.arte && (h.arte.cuerpoCompleto || h.arte.retrato))
    .slice(0, 3);

  return (
    <main className={styles.pagina}>
      <section className={styles.portada} aria-labelledby="titulo-portada">
        <Image
          className={styles.fondoCiudad}
          src="/portada-heroes.jpg"
          alt=""
          aria-hidden="true"
          width={1455}
          height={865}
          priority
          sizes="100vw"
        />
        <div className={styles.veloPortada} aria-hidden="true" />

        <div className={styles.contenidoPortada}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada" className={styles.tituloPortada}>
            El mañana necesita un equipo.
          </h1>
          <p className={styles.descripcionPortada}>
            Elige a quienes harán la diferencia. Forma tu escuadrón. Protege la
            ciudad.
          </p>
          <Link
            className={`boton-primario ${styles.ctaPortada}`}
            href={
              misiones[0]
                ? `/formacion/${misiones[0].id}`
                : "#titulo-misiones"
            }
          >
            <span>
              {misiones[0] ? "Elegir una misión" : "Explorar misiones"}
            </span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {destacados.length > 0 && (
          <div className={styles.escenarioHeroes} aria-hidden="true">
            {destacados.map((heroe, indice) => {
              const arte = heroe.arte!;
              const spriteUrl = arte.cuerpoCompleto ?? arte.retrato;
              return (
                <div
                  key={heroe.id}
                  className={`${styles.figuraHeroe} ${
                    indice === 1 ? styles.figuraCentral : ""
                  }`}
                  style={{
                    backgroundImage: `url(${spriteUrl})`,
                    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                    backgroundPosition: calcularPosicionSprite(arte),
                  }}
                />
              );
            })}
          </div>
        )}

        <div className={styles.barraInferiorPortada}>
          <span className={styles.metaPortada}>01 / Protocolo Amanecer</span>
          <span className={styles.metaPortada}>
            {heroes.length > 0 ? `${heroes.length} agentes` : "Arsenal activo"} ·{" "}
            {misiones.length} misiones
          </span>
        </div>
      </section>

      <div className={styles.franjaEditorial}>
        <span className={styles.metaPortada}>Un universo original</span>
        <p className={styles.lemaEditorial}>
          Distintos poderes. Un mismo propósito.
        </p>
        <span className={styles.metaPortada}>Reto 04 / Frontend</span>
      </div>

      <section
        className={styles.seccionMisiones}
        aria-labelledby="titulo-misiones"
      >
        <div className={styles.cabeceraMisiones}>
          <div>
            <p className="kicker">02 / Operaciones activas</p>
            <h2 id="titulo-misiones" className={styles.tituloSeccion}>
              Misiones
            </h2>
          </div>
        </div>

        {misiones.length === 0 ? (
          <p className={styles.vacio}>Aún no hay misiones disponibles.</p>
        ) : (
          <ul className={styles.listaMisiones}>
            {misiones.map((mision, indice) => (
              <li key={mision.id}>
                <article className={styles.tarjetaMision}>
                  <div className={styles.imagenTarjeta}>
                    <Image
                      className={styles.fotoTarjeta}
                      src="/ciudad-nexo.jpg"
                      alt=""
                      fill
                      sizes="(max-width: 40rem) 90vw, (max-width: 64rem) 45vw, 25rem"
                    />
                  </div>

                  <div className={styles.cuerpoTarjeta}>
                    <div className={styles.encabezadoTarjeta}>
                      <span className="kicker">
                        Misión {String(indice + 1).padStart(2, "0")}
                      </span>
                      <h3 className={styles.tituloMision}>{mision.nombre}</h3>
                    </div>

                    <div className={styles.metricasMision}>
                      <div className={styles.datoMetrica}>
                        <span className={styles.etiquetaMetrica}>
                          Presupuesto
                        </span>
                        <span className={styles.valorMetrica}>
                          {mision.presupuesto} créditos
                        </span>
                      </div>
                      <div className={styles.datoMetrica}>
                        <span className={styles.etiquetaMetrica}>Objetivo</span>
                        <span className={styles.valorMetrica}>
                          {mision.objetivo} pts
                        </span>
                      </div>
                    </div>

                    <div className={styles.rolesLista}>
                      {mision.rolesRequeridos.length > 0 ? (
                        mision.rolesRequeridos.map((rol) => (
                          <span key={rol} className={styles.chipRol}>
                            {rol}
                          </span>
                        ))
                      ) : (
                        <span className={styles.chipRol}>
                          Sin roles específicos
                        </span>
                      )}
                    </div>

                    <BotonBriefing
                      className={styles.enlaceMision}
                      hrefFormar={`/formacion/${mision.id}`}
                      mision={{
                        id: mision.id,
                        numero: indice + 1,
                        nombre: mision.nombre,
                        presupuesto: mision.presupuesto,
                        objetivo: mision.objetivo,
                        rolesRequeridos: mision.rolesRequeridos,
                        riesgo: mision.riesgo,
                        descripcion: mision.descripcion,
                      }}
                    >
                      <span>Ver briefing y requisitos</span>
                      <span aria-hidden="true">↗</span>
                    </BotonBriefing>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
