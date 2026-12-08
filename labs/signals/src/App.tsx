import { useRef, useState } from "react";
import { signal, computed } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

type HeroeLab = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  potencia: number;
};

const HEROES_DISPONIBLES: HeroeLab[] = [
  { id: 1, nombre: "Bruma", rol: "Sigilo", coste: 25, potencia: 68 },
  { id: 2, nombre: "Bastión", rol: "Vanguardia", coste: 30, potencia: 74 },
  { id: 3, nombre: "Chispa", rol: "Táctico", coste: 20, potencia: 65 },
  { id: 4, nombre: "Pulso", rol: "Soporte", coste: 35, potencia: 80 },
];

// Estado reactivo fuera de React: sin Context ni useEffect de sincronización
const presupuestoLab = crearPresupuesto(100);
const reclutados = signal<HeroeLab[]>([]);
const potenciaTotal = computed(() =>
  reclutados.value.reduce((acc, heroe) => acc + heroe.potencia, 0)
);

function PanelSignals() {
  useSignals();
  const renders = useRef(0);
  renders.current += 1;

  function reclutar(heroe: HeroeLab) {
    if (reclutados.value.length >= 4) return;
    if (reclutados.value.some((h) => h.id === heroe.id)) return;
    if (presupuestoLab.disponible.value < heroe.coste) return;

    reclutados.value = [...reclutados.value, heroe];
    presupuestoLab.añadir(heroe.coste);
  }

  function quitar(indice: number) {
    reclutados.value = reclutados.value.filter((_, i) => i !== indice);
    presupuestoLab.retirar(indice);
  }

  return (
    <section
      aria-labelledby="titulo-signals"
      style={{ border: "1px solid #444", borderRadius: "8px", padding: "1rem" }}
    >
      <h2 id="titulo-signals">Enfoque 1: Signals (@preact/signals)</h2>
      <p>
        Presupuesto disponible: <strong>{presupuestoLab.disponible.value}</strong>{" "}
        / 100 · Potencia derivada: <strong>{potenciaTotal.value}</strong>
      </p>
      <p>
        Renderizados de este panel: <strong>{renders.current}</strong> (sin{" "}
        <code>useEffect</code> ni árbol de <code>Provider</code>)
      </p>

      <div>
        {HEROES_DISPONIBLES.map((heroe) => {
          const yaReclutado = reclutados.value.some((h) => h.id === heroe.id);
          const sinSaldo = presupuestoLab.disponible.value < heroe.coste;
          return (
            <button
              key={heroe.id}
              type="button"
              disabled={yaReclutado || sinSaldo || reclutados.value.length >= 4}
              onClick={() => reclutar(heroe)}
              style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
            >
              Reclutar {heroe.nombre} (coste {heroe.coste})
            </button>
          );
        })}
      </div>

      <ul>
        {reclutados.value.map((heroe, indice) => (
          <li key={heroe.id}>
            {heroe.nombre} ({heroe.rol}) — Coste:{" "}
            {presupuestoLab.costes.value[indice]} · Potencia: {heroe.potencia}{" "}
            <button type="button" onClick={() => quitar(indice)}>
              Retirar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PanelReactEstado() {
  const [lista, setLista] = useState<HeroeLab[]>([]);
  const renders = useRef(0);
  renders.current += 1;

  const gastado = lista.reduce((acc, h) => acc + h.coste, 0);
  const disponible = 100 - gastado;
  const potencia = lista.reduce((acc, h) => acc + h.potencia, 0);

  return (
    <section
      aria-labelledby="titulo-react"
      style={{
        border: "1px solid #444",
        borderRadius: "8px",
        padding: "1rem",
        marginTop: "1rem",
      }}
    >
      <h2 id="titulo-react">Enfoque 2: Estado local / Context en React</h2>
      <p>
        Presupuesto disponible: <strong>{disponible}</strong> / 100 · Potencia:{" "}
        <strong>{potencia}</strong>
      </p>
      <p>
        Renderizados de este panel: <strong>{renders.current}</strong> (en
        Context re-renderiza todos los consumidores del proveedor)
      </p>
      <button
        type="button"
        disabled={lista.length >= 4 || disponible < 25}
        onClick={() =>
          setLista((prev) => [...prev, HEROES_DISPONIBLES[prev.length % 4]])
        }
      >
        Simular reclutamiento React
      </button>{" "}
      <button type="button" onClick={() => setLista([])}>
        Reiniciar
      </button>
    </section>
  );
}

export function App() {
  return (
    <main style={{ maxWidth: "760px", margin: "2rem auto", fontFamily: "sans-serif" }}>
      <p>Laboratorio aislado · Paso 23</p>
      <h1>Reactividad y signals</h1>
      <PanelSignals />
      <PanelReactEstado />
    </main>
  );
}

export default App;