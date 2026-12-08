import { describe, it, expect, vi } from "vitest";
import { crearPresupuesto } from "../../labs/signals/src/presupuesto";

describe("presupuesto.ts (Paso 23 · Signals)", () => {
  it("calcula disponible.value tras añadir y retirar elementos", () => {
    const { disponible, añadir, retirar } = crearPresupuesto(100);

    expect(disponible.value).toBe(100);

    añadir(25);
    expect(disponible.value).toBe(75);

    añadir(30);
    expect(disponible.value).toBe(45);

    retirar(0);
    expect(disponible.value).toBe(70);
  });

  it("notifica cambios por subscribe y no muta el array previo", () => {
    const { costes, disponible, añadir, retirar } = crearPresupuesto(100);
    const historialDisponibles: number[] = [];

    const cancelar = disponible.subscribe((valor) => {
      historialDisponibles.push(valor);
    });

    const referenciaInicial = costes.value;
    añadir(40);
    const referenciaTrasAñadir = costes.value;

    expect(referenciaInicial).toEqual([]);
    expect(referenciaTrasAñadir).toEqual([40]);
    expect(referenciaTrasAñadir).not.toBe(referenciaInicial);

    retirar(0);
    expect(referenciaTrasAñadir).toEqual([40]);
    expect(costes.value).toEqual([]);
    expect(historialDisponibles).toEqual([100, 60, 100]);

    cancelar();
  });

  it("mantiene dos presupuestos completamente independientes", () => {
    const p1 = crearPresupuesto(100);
    const p2 = crearPresupuesto(250);

    p1.añadir(35);
    p2.añadir(100);

    expect(p1.disponible.value).toBe(65);
    expect(p2.disponible.value).toBe(150);
    expect(p1.costes.value).toEqual([35]);
    expect(p2.costes.value).toEqual([100]);
  });
});