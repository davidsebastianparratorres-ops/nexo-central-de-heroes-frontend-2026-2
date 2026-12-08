import { describe, it, expect } from "vitest";
import { normalizarIds } from "../../packages/dominio/normalizarIds";

describe("normalizarIds.ts (Paso 26 · Desarrollo asistido por IA)", () => {
  it("filtra strings, cero, negativos, decimales, booleanos y duplicados conservando el orden", () => {
    const entrada = [2, "2", 0, -3, 1.5, true, 2, 9];
    const copiaOriginal = [...entrada];

    const resultado = normalizarIds(entrada);

    expect(resultado).toEqual([2, 9]);
    expect(entrada).toEqual(copiaOriginal);
  });

  it("devuelve [] cuando la entrada no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds(undefined)).toEqual([]);
    expect(normalizarIds("123")).toEqual([]);
    expect(normalizarIds(42)).toEqual([]);
    expect(normalizarIds({ 0: 1, length: 1 })).toEqual([]);
  });

  it("descarta NaN, Infinity, -Infinity y -0 sin mutar arrays válidos", () => {
    const entrada = [NaN, Infinity, -Infinity, -0, 7, 3, 7, 1];
    const resultado = normalizarIds(entrada);

    expect(resultado).toEqual([7, 3, 1]);
    expect(entrada).toEqual([NaN, Infinity, -Infinity, -0, 7, 3, 7, 1]);
  });
});