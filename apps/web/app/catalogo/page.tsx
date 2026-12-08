import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { ListaCatalogo } from "@/components/ListaCatalogo";
import type { Heroe } from "../../../../packages/dominio/tipos";

export const dynamic = "force-dynamic";

type RespuestaCatalogo =
  | Heroe[]
  | {
      heroes?: Heroe[];
      results?: Heroe[];
    };

function extraerHeroes(datos: RespuestaCatalogo): Heroe[] {
  if (Array.isArray(datos)) return datos;
  if (Array.isArray(datos.heroes)) return datos.heroes;
  if (Array.isArray(datos.results)) return datos.results;
  return [];
}

export default async function Catalogo() {
  const datos = (await cargarCatalogoServidor(API_NEXO)) as RespuestaCatalogo;
  const heroesIniciales = extraerHeroes(datos);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <ListaCatalogo heroesIniciales={heroesIniciales} />
    </main>
  );
}