import { describe, it, expect } from "vitest";
import {
  esEquipo,
  interpretarEquipo,
} from "../../apps/web/lib/respuestaEquipo";

const equipoValido = {
  id: 83,
  usuarioId: 12,
  nombre: "Escuadrón Nexo",
  integrantes: [1, 4, 7],
  coste: 180,
  potencia: 215,
  roles: ["Vanguardia", "Soporte", "Táctico"],
};

describe("respuestaEquipo.ts (Paso 21)", () => {
  it("acepta un Equipo válido y lo conserva en interpretarEquipo", () => {
    expect(esEquipo(equipoValido)).toBe(true);

    const resultado = interpretarEquipo(equipoValido);
    expect(resultado).toEqual({
      ok: true,
      equipo: equipoValido,
    });
  });

  it("rechaza id como string (ej. id='83') o enteros no positivos", () => {
    expect(interpretarEquipo({ ...equipoValido, id: "83" })).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
    expect(esEquipo({ ...equipoValido, id: 0 })).toBe(false);
    expect(esEquipo({ ...equipoValido, id: -5 })).toBe(false);
    expect(esEquipo({ ...equipoValido, id: 1.5 })).toBe(false);
    expect(esEquipo({ ...equipoValido, usuarioId: "12" })).toBe(false);
    expect(esEquipo({ ...equipoValido, usuarioId: 0 })).toBe(false);
  });

  it("rechaza null, undefined, primitivos, arreglos y campos ausentes", () => {
    expect(interpretarEquipo(null)).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
    expect(esEquipo(undefined)).toBe(false);
    expect(esEquipo("equipo")).toBe(false);
    expect(esEquipo([])).toBe(false);

    const { roles: _omitido, ...sinRoles } = equipoValido;
    expect(esEquipo(sinRoles)).toBe(false);
  });

  it("rechaza coste o potencia negativos, NaN o Infinity", () => {
    expect(esEquipo({ ...equipoValido, coste: -1 })).toBe(false);
    expect(esEquipo({ ...equipoValido, coste: Number.NaN })).toBe(false);
    expect(esEquipo({ ...equipoValido, potencia: Number.POSITIVE_INFINITY })).toBe(
      false
    );
    expect(esEquipo({ ...equipoValido, coste: "180" })).toBe(false);
    // Cero sí es finito no negativo
    expect(esEquipo({ ...equipoValido, coste: 0, potencia: 0 })).toBe(true);
  });

  it("rechaza integrantes o roles con tipos incorrectos", () => {
    expect(esEquipo({ ...equipoValido, integrantes: [1, "2"] })).toBe(false);
    expect(esEquipo({ ...equipoValido, integrantes: [1, 0] })).toBe(false);
    expect(esEquipo({ ...equipoValido, roles: ["Vanguardia", 123] })).toBe(
      false
    );
  });
});