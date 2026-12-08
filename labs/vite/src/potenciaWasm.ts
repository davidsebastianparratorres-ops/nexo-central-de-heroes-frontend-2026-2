export type AtributosHeroe = {
  fuerza: number;
  inteligencia: number;
  velocidad: number;
};

export type ExportacionesPotenciaWasm = {
  media: (fuerza: number, inteligencia: number, velocidad: number) => number;
};

export type ResultadoPotencia = {
  potencia: number;
  motor: "wasm" | "js-fallback";
  tiempoCargaMs: number;
  tiempoCalculoMs: number;
  errorCarga?: string;
};

export function mediaJs(
  fuerza: number,
  inteligencia: number,
  velocidad: number
): number {
  return (fuerza + inteligencia + velocidad) / 3;
}

export function calcularPotenciaJs(integrantes: AtributosHeroe[]): number {
  const sumaMedias = integrantes.reduce(
    (acumulado, heroe) =>
      acumulado + mediaJs(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0
  );
  return Math.round(sumaMedias);
}

export async function cargarMediaWasm(
  url = "/potencia.wasm"
): Promise<ExportacionesPotenciaWasm["media"]> {
  const respuestaPromise = fetch(url);

  if (typeof WebAssembly.instantiateStreaming === "function") {
    try {
      const { instance } = await WebAssembly.instantiateStreaming(
        respuestaPromise
      );
      const media = instance.exports.media;
      if (typeof media === "function") {
        return media as ExportacionesPotenciaWasm["media"];
      }
    } catch {
      // Si instantiateStreaming falla (p. ej. MIME type o respuesta HTTP no válida),
      // se intenta leer los bytes y validar respuesta.ok explícitamente.
    }
  }

  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${url} (HTTP ${respuesta.status})`);
  }

  const bytes = await respuesta.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes);
  const media = instance.exports.media;

  if (typeof media !== "function") {
    throw new Error("El binario WASM no exporta la función media");
  }

  return media as ExportacionesPotenciaWasm["media"];
}

export async function calcularPotenciaEquipo(
  integrantes: AtributosHeroe[],
  urlWasm = "/potencia.wasm"
): Promise<ResultadoPotencia> {
  const inicioCarga = performance.now();

  try {
    const mediaWasm = await cargarMediaWasm(urlWasm);
    const finCarga = performance.now();

    const inicioCalculo = performance.now();
    const sumaMedias = integrantes.reduce(
      (acumulado, heroe) =>
        acumulado + mediaWasm(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
      0
    );
    const potencia = Math.round(sumaMedias);
    const finCalculo = performance.now();

    return {
      potencia,
      motor: "wasm",
      tiempoCargaMs: Number((finCarga - inicioCarga).toFixed(3)),
      tiempoCalculoMs: Number((finCalculo - inicioCalculo).toFixed(3)),
    };
  } catch (err) {
    const finCarga = performance.now();
    const inicioCalculo = performance.now();
    const potencia = calcularPotenciaJs(integrantes);
    const finCalculo = performance.now();

    return {
      potencia,
      motor: "js-fallback",
      tiempoCargaMs: Number((finCarga - inicioCarga).toFixed(3)),
      tiempoCalculoMs: Number((finCalculo - inicioCalculo).toFixed(3)),
      errorCarga:
        err instanceof Error ? err.message : "Fallo desconocido al cargar WASM",
    };
  }
}