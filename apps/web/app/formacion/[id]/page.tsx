import { Suspense } from "react";
import { BriefingMision } from "../../../components/BriefingMision";
import { EscenarioEscuadron } from "../../../components/EscenarioEscuadron";
import { CatalogoReclutable } from "../../../components/CatalogoReclutable";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { API_NEXO } from "../../../lib/config";
import type { Heroe, Mision } from "../../../../../packages/dominio/tipos";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ id: string }>;
};

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

function extraerMisiones(datos: unknown): Mision[] {
  const lista = Array.isArray(datos)
    ? datos
    : esObjeto(datos) && Array.isArray(datos.misiones)
      ? datos.misiones
      : esObjeto(datos) && Array.isArray(datos.results)
        ? datos.results
        : [];

  return lista.filter(esObjeto).map((item) => {
    const rolesCrudos = item.rolesRequeridos ?? item.roles_requeridos ?? [];
    const rolesRequeridos = Array.isArray(rolesCrudos)
      ? rolesCrudos
          .map((r) =>
            typeof r === "string"
              ? r.trim()
              : esObjeto(r) && typeof r.rol === "string"
                ? r.rol.trim()
                : "",
          )
          .filter(Boolean)
      : [];

    return {
      id: typeof item.id === "number" ? item.id : 0,
      nombre: typeof item.nombre === "string" ? item.nombre : "",
      presupuesto: typeof item.presupuesto === "number" ? item.presupuesto : 100,
      objetivo: typeof item.objetivo === "number" ? item.objetivo : 180,
      rolesRequeridos: [...new Set(rolesRequeridos)],
    };
  });
}

function extraerHeroes(datos: unknown): Heroe[] {
  if (Array.isArray(datos)) return datos as Heroe[];
  if (esObjeto(datos) && Array.isArray(datos.heroes)) {
    return datos.heroes as Heroe[];
  }
  if (esObjeto(datos) && Array.isArray(datos.results)) {
    return datos.results as Heroe[];
  }
  return [];
}

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);

  const [respuestaMisiones, respuestaCatalogo] = await Promise.all([
    cargarCatalogoServidor(API_NEXO, "misiones").catch(() => []),
    cargarCatalogoServidor(API_NEXO, "catalogo").catch(() => []),
  ]);

  const misiones = extraerMisiones(respuestaMisiones);
  const misionActual = misiones.find((m) => m.id === misionId);
  const catalogo = extraerHeroes(respuestaCatalogo);

  return (
    <main className={`${styles.pagina} tema-formacion`}>
      <BriefingMision
        misionId={misionId}
        nombreInicial={misionActual?.nombre}
        presupuestoInicial={misionActual?.presupuesto}
        objetivoInicial={misionActual?.objetivo}
        rolesIniciales={misionActual?.rolesRequeridos}
      />

      <EscenarioEscuadron heroes={catalogo} />

      <div className={styles.zonaInferior}>
        <section
          className={styles.columnaArsenal}
          aria-label="Héroes disponibles"
        >
          <FiltrosCatalogo />
          <Suspense fallback={<p role="status">Cargando héroes…</p>}>
            <CatalogoReclutable />
          </Suspense>
        </section>

        <PanelEquipo
          misionId={misionId}
          catalogo={catalogo}
          presupuestoMision={misionActual?.presupuesto}
          objetivoMision={misionActual?.objetivo}
          rolesRequeridos={misionActual?.rolesRequeridos}
        />
      </div>
    </main>
  );
}
