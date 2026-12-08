
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe } from "../../../lib/servicios";
import type { Heroe } from "../../../../../packages/dominio/tipos";

type Props = {
  params: Promise<{ id: string }>;
};

type ErrorConEstado = Error & { status?: number };

export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const heroeId = Number(id);

  if (!Number.isInteger(heroeId) || heroeId <= 0) {
    notFound();
  }

  let heroe: Heroe;
  try {
    heroe = (await obtenerHeroe(heroeId)) as Heroe;
  } catch (err) {
    const errorHttp = err as ErrorConEstado;
    if (errorHttp?.status === 404) {
      notFound();
    }
    throw err;
  }

  const estadisticas = [
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ] as const;

  const posicionFondo =
    heroe.arte && heroe.arte.columnas > 1 && heroe.arte.filas > 1
      ? `${(heroe.arte.columna / (heroe.arte.columnas - 1)) * 100}% ${
          (heroe.arte.fila / (heroe.arte.filas - 1)) * 100
        }%`
      : "0% 0%";

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente #{heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      <p>
        Rol: <strong>{heroe.rol}</strong> · Coste: <strong>{heroe.coste}</strong>
      </p>

      {heroe.arte && (
        <div
          role="img"
          aria-label={`Retrato de ${heroe.nombre}`}
          style={{
            width: "220px",
            aspectRatio: "1",
            backgroundImage: `url(${heroe.arte.retrato})`,
            backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
            backgroundPosition: posicionFondo,
            backgroundRepeat: "no-repeat",
            borderRadius: "12px",
            margin: "1rem 0",
          }}
        />
      )}

      <section aria-label="Estadísticas">
        <h2>Estadísticas</h2>
        <ul>
          {estadisticas.map(([nombreStat, valor]) => (
            <li key={nombreStat}>
              {nombreStat}: <strong>{valor}</strong>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}