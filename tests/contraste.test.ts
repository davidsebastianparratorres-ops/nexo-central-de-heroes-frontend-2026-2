import { describe, it, expect } from "vitest";
import { luminancia, contraste, cumpleAA } from "../packages/estilos/contraste";

const PALETA = {
  fondo: "#0c181a",
  superficie: "#142426",
  borde: "#304243",
  bordeFuerte: "#6d897a",
  texto: "#eef1e8",
  textoSuave: "#c0d0c6",
  textoTenue: "#a4b5b3",
  acentoLima: "#c9ee85",
  acentoOro: "#dfc48a",
  sobreAcento: "#142320",
};

describe("Contraste WCAG 2.2 de la paleta NEXO (Paso 34)", () => {
  it("calcula extremos y casos de referencia de WCAG", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(contraste(PALETA.acentoLima, PALETA.fondo)).toBe(13.82);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("valida texto principal, suave y tenue sobre superficie (WCAG AA >= 4.5)", () => {
    expect(cumpleAA(PALETA.texto, PALETA.superficie)).toBe(true);
    expect(cumpleAA(PALETA.textoSuave, PALETA.superficie)).toBe(true);
    expect(cumpleAA(PALETA.textoTenue, PALETA.superficie)).toBe(true);
  });

  it("valida acentos (lima y oro) sobre fondo y texto sobre acento", () => {
    expect(cumpleAA(PALETA.acentoLima, PALETA.fondo)).toBe(true);
    expect(cumpleAA(PALETA.acentoOro, PALETA.fondo)).toBe(true);
    expect(cumpleAA(PALETA.sobreAcento, PALETA.acentoLima)).toBe(true);
    expect(cumpleAA(PALETA.sobreAcento, PALETA.acentoOro)).toBe(true);
  });

  it("demuestra que --color-borde (1.71) requiere --color-borde-fuerte (>= 3) en controles", () => {
    expect(contraste(PALETA.borde, PALETA.fondo)).toBe(1.71);
    expect(contraste(PALETA.bordeFuerte, PALETA.fondo)).toBeGreaterThanOrEqual(3);
  });

  it("rechaza formatos hexadecimales inválidos", () => {
    expect(() => luminancia("fff")).toThrow();
    expect(() => luminancia("#fff")).toThrow();
    expect(() => luminancia("#12345g")).toThrow();
    expect(() => luminancia("#12345678")).toThrow();
  });
});
