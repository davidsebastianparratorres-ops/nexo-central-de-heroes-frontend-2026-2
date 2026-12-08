import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  const yaExiste = equipo.some((integrante) => integrante.id === heroe.id);
  if (equipo.length >= 4 || yaExiste) {
    return equipo;
  }

  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
