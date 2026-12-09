import { describe, it, expect, vi, afterEach } from "vitest";
import { comprobarPublicacion } from "../../scripts/comprobarPublicacion";

describe("comprobarPublicacion.ts (Paso 28 · Despliegue)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("normaliza barras finales y devuelve lista: true cuando ambas responden 200", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "https://nexo.vercel.app/catalogo") {
        return new Response("ok", { status: 200 });
      }
      if (url === "https://api.ejemplo.com/api/nexo/v2/salud") {
        return new Response("ok", { status: 200 });
      }
      return new Response("not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await comprobarPublicacion(
      "https://nexo.vercel.app///",
      "https://api.ejemplo.com/api/nexo/v2/"
    );

    expect(res).toEqual({ lista: true, frontend: 200, api: 200 });
  });

  it("devuelve lista: false si la API responde 503 conservando el 200 del frontend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        new Response("", { status: url.endsWith("/catalogo") ? 200 : 503 })
      )
    );

    const res = await comprobarPublicacion(
      "https://nexo.vercel.app",
      "https://api.ejemplo.com/api/nexo/v2"
    );

    expect(res).toEqual({ lista: false, frontend: 200, api: 503 });
  });

  it("devuelve null en frontend si hay error de red y consulta la API de todos modos", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/catalogo")) {
          throw new TypeError("fetch failed");
        }
        return new Response("ok", { status: 200 });
      })
    );

    const res = await comprobarPublicacion(
      "https://caido.vercel.app",
      "https://api.ejemplo.com/api/nexo/v2"
    );

    expect(res).toEqual({ lista: false, frontend: null, api: 200 });
  });
});