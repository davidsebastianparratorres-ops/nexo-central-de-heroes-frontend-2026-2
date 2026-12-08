import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

const HEROES_ACCESO_RAPIDO = [
  { id: 1, nombre: "Atlas" },
  { id: 73, nombre: "Órbita" },
];

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <section aria-label="Acceso rápido a fichas de héroes">
        <h2>Acceso rápido a detalle</h2>
        <ul>
          {HEROES_ACCESO_RAPIDO.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      </section>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas
        con obtenerHeroes) y dibuja{" "}
        {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}
        . Usa la caché del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}