export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let version = 0;
  let pendiente: Promise<T> | null = null;
  let tieneValor = false;
  let valorCacheado: T;

  function obtener(): Promise<T> {
    if (tieneValor) {
      return Promise.resolve(valorCacheado);
    }

    if (pendiente !== null) {
      return pendiente;
    }

    const versionActual = version;
    const promesa = cargar().then(
      (resultado) => {
        if (versionActual === version) {
          valorCacheado = resultado;
          tieneValor = true;
          pendiente = null;
        }
        return resultado;
      },
      (error) => {
        if (versionActual === version) {
          pendiente = null;
        }
        throw error;
      }
    );

    pendiente = promesa;
    return promesa;
  }

  function invalidar(): void {
    version += 1;
    tieneValor = false;
    pendiente = null;
  }

  return {
    obtener,
    invalidar,
  };
}