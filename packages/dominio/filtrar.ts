import type { Heroe } from "./tipos";

const normalizarTexto = (valor: string): string =>
  valor
    .trim()
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const termino = normalizarTexto(texto);
  if (!termino) {
    return heroes;
  }

  return heroes.filter((heroe) =>
    normalizarTexto(heroe.nombre).includes(termino),
  );
};
