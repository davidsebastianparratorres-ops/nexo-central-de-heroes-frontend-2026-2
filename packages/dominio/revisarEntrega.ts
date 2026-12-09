export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

const PASOS_REQUERIDOS = Array.from({ length: 29 }, (_, indice) => indice + 1);

function esEvidenciaValida(evidencia: Evidencia): boolean {
  return [evidencia.ruta, evidencia.simbolo, evidencia.prueba].every(
    (campo) => typeof campo === "string" && campo.trim().length > 0
  );
}

export function revisarEntrega(evidencias: Evidencia[]): {
  lista: boolean;
  faltantes: number[];
} {
  const porPaso = new Map<number, Evidencia[]>();

  for (const evidencia of evidencias) {
    if (
      !Number.isInteger(evidencia.paso) ||
      evidencia.paso < 1 ||
      evidencia.paso > 29
    ) {
      continue;
    }
    const actuales = porPaso.get(evidencia.paso) ?? [];
    actuales.push(evidencia);
    porPaso.set(evidencia.paso, actuales);
  }

  const faltantes = PASOS_REQUERIDOS.filter((paso) => {
    const registros = porPaso.get(paso);
    if (!registros || registros.length !== 1) {
      return true;
    }
    return !esEvidenciaValida(registros[0]);
  });

  return {
    lista: faltantes.length === 0,
    faltantes,
  };
}