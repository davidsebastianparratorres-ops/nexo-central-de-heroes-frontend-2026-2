import { describe, it, expect } from "vitest";
import {
  revisarEntrega,
  type Evidencia,
} from "../../packages/dominio/revisarEntrega";

function crearEvidenciasCompletas(): Evidencia[] {
  return Array.from({ length: 29 }, (_, i) => ({
    paso: i + 1,
    ruta: `src/paso-${i + 1}.ts`,
    simbolo: `simboloPaso${i + 1}`,
    prueba: `tests/paso-${i + 1}.test.ts`,
  }));
}

describe("revisarEntrega (Paso 29 · Profesionalización frontend)", () => {
  it("devuelve lista: true y faltantes vacío cuando los 29 pasos están completos", () => {
    expect(revisarEntrega(crearEvidenciasCompletas())).toEqual({
      lista: true,
      faltantes: [],
    });
  });

  it("detecta pasos ausentes y los devuelve ordenados", () => {
    const parcial = crearEvidenciasCompletas().filter(
      (e) => e.paso !== 19 && e.paso !== 4
    );
    expect(revisarEntrega(parcial)).toEqual({
      lista: false,
      faltantes: [4, 19],
    });
  });

  it("marca como pendientes los pasos con campos vacíos o duplicados e ignora fuera de 1-29", () => {
    const lista = crearEvidenciasCompletas();
    lista[2] = { paso: 3, ruta: "   ", simbolo: "fn", prueba: "test.ts" };
    lista.push({
      paso: 10,
      ruta: "duplicado.ts",
      simbolo: "dup",
      prueba: "dup.test.ts",
    });
    lista.push({ paso: 0, ruta: "x.ts", simbolo: "x", prueba: "x.ts" });
    lista.push({ paso: 30, ruta: "y.ts", simbolo: "y", prueba: "y.ts" });

    expect(revisarEntrega(lista)).toEqual({
      lista: false,
      faltantes: [3, 10],
    });
  });
});