import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

export const dynamic = "force-dynamic";

type HeroeCatalogo = {
  id: number | string;
  nombre: string;
  rol?: string;
};

type RespuestaCatalogo =
  | HeroeCatalogo[]
  | {
      heroes?: HeroeCatalogo[];
      results?: HeroeCatalogo[];
    };

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function extraerHeroes(datos: RespuestaCatalogo): HeroeCatalogo[] {
  if (Array.isArray(datos)) {
    return datos;
  }
  if (Array.isArray(datos.heroes)) {
    return datos.heroes;
  }
  if (Array.isArray(datos.results)) {
    return datos.results;
  }
  return [];
}

// Catálogo SSR: carga en el servidor con cache: "no-store" y pasa los héroes al cliente.
export default async function Catalogo() {
  const datos = (await cargarCatalogoServidor(API_BASE)) as RespuestaCatalogo;
  const heroes = extraerHeroes(datos);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p>{heroes.length} héroes cargados desde el servidor</p>
      <FiltrosCatalogo />
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas
        con obtenerHeroes) y dibuja{" "}
        {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}
        . Usa la caché del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}