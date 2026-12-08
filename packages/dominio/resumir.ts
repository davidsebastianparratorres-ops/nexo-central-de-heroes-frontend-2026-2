import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  if (equipo.length === 0) {
    return { coste: 0, potencia: 0, roles: [] as string[] };
  }

  const coste = equipo.reduce((acumulado, heroe) => acumulado + heroe.coste, 0);

  const sumaStats = equipo.reduce(
    (acumulado, heroe) =>
      acumulado + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
    0,
  );
  const potencia = Math.round(sumaStats / 3);

  const roles = Array.from(new Set(equipo.map((heroe) => heroe.rol)));

  return { coste, potencia, roles };
}
