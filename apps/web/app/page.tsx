import Image from "next/image";
import Link from "next/link";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { API_NEXO } from "../lib/config";
import type { Mision } from "../../../packages/dominio/tipos";

// Campaña: portada y misiones. Es un componente de servidor.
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
    };
  });
}

export default async function Campana() {
  const respuesta = await cargarCatalogoServidor(API_NEXO, "misiones");
  const misiones = normalizarMisiones(respuesta);

  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <div className="portada">
          <div className="portada-texto">
            <p className="kicker">Ciudad Nexo / Sector 07</p>
            <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
            <p>
              La ciudad te necesita. Reúne héroes, combina sus habilidades y
              prepárate para responder a cada amenaza.
            </p>
            <Link
              className="boton-primario"
              href={
                misiones[0]
                  ? `/formacion/${misiones[0].id}`
                  : "#titulo-misiones"
              }
            >
              {misiones[0] ? "Preparar primera misión" : "Explorar misiones"}
            </Link>
          </div>
          <Image
            className="portada-imagen"
            src="/ciudad-nexo.svg"
            alt="Vista nocturna de Ciudad Nexo con rascacielos iluminados"
            width={1440}
            height={810}
            priority
            sizes="(max-width: 48rem) 100vw, 50vw"
          />
        </div>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        {misiones.length === 0 ? (
          <p>Aún no hay misiones disponibles.</p>
        ) : (
          <ul>
            {misiones.map((mision) => (
              <li key={mision.id}>
                <article>
                  <h3>{mision.nombre}</h3>
                  <p>Presupuesto: {mision.presupuesto}</p>
                  <p>Objetivo: {mision.objetivo}</p>
                  <p>
                    Roles requeridos:{" "}
                    {mision.rolesRequeridos.length > 0
                      ? mision.rolesRequeridos.join(", ")
                      : "Sin roles específicos"}
                  </p>
                  <Link href={`/formacion/${mision.id}`}>Preparar equipo</Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
