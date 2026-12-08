import type { Accion } from "../../packages/dominio/equipoReducer";

export function probarReducer(
  reducer: (estado: number[], accion: Accion) => number[]
): boolean {
  const mismoArreglo = (a: number[], b: number[]) =>
    a.length === b.length && a.every((valor, indice) => valor === b[indice]);

  try {
    // 1. Añadir en estado vacío sin mutar el original
    const base0: number[] = [];
    const copia0 = [...base0];
    const r1 = reducer(base0, { tipo: "añadir", id: 1 });
    if (!mismoArreglo(base0, copia0) || !mismoArreglo(r1, [1])) {
      return false;
    }

    // 2. Rechazar duplicados
    const copia1 = [...r1];
    const r2 = reducer(r1, { tipo: "añadir", id: 1 });
    if (!mismoArreglo(r1, copia1) || !mismoArreglo(r2, [1])) {
      return false;
    }

    // 3. Permitir hasta 4 integrantes y rechazar el 5.º
    const r3 = reducer(r2, { tipo: "añadir", id: 2 });
    const r4 = reducer(r3, { tipo: "añadir", id: 3 });
    const r5 = reducer(r4, { tipo: "añadir", id: 4 });
    if (!mismoArreglo(r5, [1, 2, 3, 4])) {
      return false;
    }

    const copia5 = [...r5];
    const r6 = reducer(r5, { tipo: "añadir", id: 5 });
    if (!mismoArreglo(r5, copia5) || !mismoArreglo(r6, [1, 2, 3, 4])) {
      return false;
    }

    // 4. Retirar un integrante sin mutar el original
    const copia6 = [...r6];
    const r7 = reducer(r6, { tipo: "retirar", id: 2 });
    if (!mismoArreglo(r6, copia6) || !mismoArreglo(r7, [1, 3, 4])) {
      return false;
    }

    // 5. Vaciar el equipo sin mutar el original
    const copia7 = [...r7];
    const r8 = reducer(r7, { tipo: "vaciar" });
    if (!mismoArreglo(r7, copia7) || !mismoArreglo(r8, [])) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}