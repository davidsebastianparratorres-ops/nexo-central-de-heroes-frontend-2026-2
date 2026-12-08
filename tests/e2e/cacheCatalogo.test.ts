import { describe, it, expect, vi } from "vitest";
import { crearCacheCatalogo } from "../../apps/web/lib/cacheCatalogo";

describe("cacheCatalogo.ts (Paso 25 · Performance web)", () => {
  it("dos llamadas simultáneas a obtener() ejecutan cargar() una sola vez y reutilizan el resultado", async () => {
    let resolver!: (valor: string[]) => void;
    const cargar = vi.fn(
      () =>
        new Promise<string[]>((res) => {
          resolver = res;
        })
    );

    const cache = crearCacheCatalogo(cargar);

    const p1 = cache.obtener();
    const p2 = cache.obtener();

    expect(cargar).toHaveBeenCalledTimes(1);

    resolver(["Bruma", "Bastión"]);
    const [r1, r2] = await Promise.all([p1, p2]);

    expect(r1).toEqual(["Bruma", "Bastión"]);
    expect(r2).toEqual(["Bruma", "Bastión"]);

    // Lectura posterior sigue usando la caché sin volver a llamar cargar()
    const r3 = await cache.obtener();
    expect(r3).toEqual(["Bruma", "Bastión"]);
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalidar() fuerza una nueva carga en la siguiente llamada a obtener()", async () => {
    let contador = 0;
    const cargar = vi.fn(async () => {
      contador += 1;
      return `version-${contador}`;
    });

    const cache = crearCacheCatalogo(cargar);

    expect(await cache.obtener()).toBe("version-1");
    expect(await cache.obtener()).toBe("version-1");
    expect(cargar).toHaveBeenCalledTimes(1);

    cache.invalidar();

    expect(await cache.obtener()).toBe("version-2");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("un fallo no queda almacenado y permite reintentar en la siguiente llamada", async () => {
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Fallo de red"))
      .mockResolvedValueOnce("recuperado");

    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).rejects.toThrow("Fallo de red");
    expect(cargar).toHaveBeenCalledTimes(1);

    const resultado = await cache.obtener();
    expect(resultado).toBe("recuperado");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("si se invalida con una petición pendiente, su resultado no reemplaza la caché nueva", async () => {
    let resolverAntigua!: (v: string) => void;
    let resolverNueva!: (v: string) => void;

    const cargar = vi
      .fn<() => Promise<string>>()
      .mockImplementationOnce(
        () =>
          new Promise<string>((res) => {
            resolverAntigua = res;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<string>((res) => {
            resolverNueva = res;
          })
      );

    const cache = crearCacheCatalogo(cargar);

    const promesaAntigua = cache.obtener();
    // Invalidamos antes de que termine la petición antigua
    cache.invalidar();
    const promesaNueva = cache.obtener();

    // La petición antigua resuelve primero
    resolverAntigua("datos-viejos");
    expect(await promesaAntigua).toBe("datos-viejos");

    // Luego resuelve la petición nueva
    resolverNueva("datos-frescos");
    expect(await promesaNueva).toBe("datos-frescos");

    // La caché debe conservar los datos nuevos, nunca los viejos
    expect(await cache.obtener()).toBe("datos-frescos");
    expect(cargar).toHaveBeenCalledTimes(2);
  });
});