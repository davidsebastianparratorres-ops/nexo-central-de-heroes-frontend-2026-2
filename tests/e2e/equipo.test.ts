import { describe, it, expect } from "vitest";
import { equipoReducer } from "../../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("equipoReducer", () => {
  it("añade un integrante sin mutar el estado original", () => {
    const inicial: number[] = [];
    const siguiente = equipoReducer(inicial, { tipo: "añadir", id: 1 });

    expect(siguiente).toEqual([1]);
    expect(inicial).toEqual([]);
  });

  it("no permite IDs duplicados", () => {
    const estado = equipoReducer([1, 2], { tipo: "añadir", id: 2 });
    expect(estado).toEqual([1, 2]);
  });

  it("permite hasta 4 integrantes y rechaza el quinto", () => {
    const conCuatro = [1, 2, 3, 4];
    const conCinco = equipoReducer(conCuatro, { tipo: "añadir", id: 5 });

    expect(conCinco).toEqual([1, 2, 3, 4]);
  });

  it("retira un integrante sin mutar el estado original", () => {
    const inicial = [1, 2, 3];
    const siguiente = equipoReducer(inicial, { tipo: "retirar", id: 2 });

    expect(siguiente).toEqual([1, 3]);
    expect(inicial).toEqual([1, 2, 3]);
  });

  it("vacía el equipo sin mutar el estado original", () => {
    const inicial = [1, 2];
    const siguiente = equipoReducer(inicial, { tipo: "vaciar" });

    expect(siguiente).toEqual([]);
    expect(inicial).toEqual([1, 2]);
  });
});

describe("probarReducer contrato", () => {
  it("devuelve true para equipoReducer válido", () => {
    expect(probarReducer(equipoReducer)).toBe(true);
  });

  it("devuelve false si el reducer muta el arreglo original", () => {
    const mutante = (estado: number[], accion: { tipo: string; id?: number }) => {
      if (accion.tipo === "añadir" && accion.id !== undefined) {
        estado.push(accion.id);
      }
      return estado;
    };

    expect(probarReducer(mutante)).toBe(false);
  });

  it("devuelve false si permite más de 4 integrantes o duplicados", () => {
    const sinLimite = (estado: number[], accion: { tipo: string; id?: number }) => {
      if (accion.tipo === "añadir" && accion.id !== undefined) {
        return [...estado, accion.id];
      }
      return estado;
    };

    expect(probarReducer(sinLimite)).toBe(false);
  });
});