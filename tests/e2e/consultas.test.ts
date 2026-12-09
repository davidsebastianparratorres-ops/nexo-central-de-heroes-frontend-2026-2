import { describe, it, expect, vi, afterEach } from "vitest";
import {
  consultarMision,
  asignarEquipo,
} from "../../apps/web/lib/consultas";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("consultas.ts (Paso 22 · GraphQL)", () => {
  it("consultarMision(2) envía POST /graphql con variable id y devuelve data.mision", async () => {
    const misionMock = {
      nombre: "Apagón en el puerto",
      lugar: { nombre: "Muelle 04" },
      heroes: [{ id: 1, nombre: "Bruma", rol: "Sigilo" }],
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { mision: misionMock } }),
    } as Response);

    const resultado = await consultarMision(2);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/graphql$/),
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
    );

    const opciones = fetchMock.mock.calls[0]?.[1];
    const cuerpoEnviado = JSON.parse(String(opciones?.body));
    expect(cuerpoEnviado.variables).toEqual({ id: 2 });
    expect(cuerpoEnviado.query).toContain("mision(id: $id)");
    expect(resultado).toEqual(misionMock);
  });

  it("asignarEquipo envía mutación con Bearer token e input y devuelve data.asignarEquipo", async () => {
    const asignacionMock = { id: 15, equipoId: 83, misionId: 1 };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { asignarEquipo: asignacionMock } }),
    } as Response);

    const resultado = await asignarEquipo("tok-gql", {
      equipoId: 83,
      misionId: 1,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/graphql$/),
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer tok-gql",
        },
      })
    );

    const opciones = fetchMock.mock.calls[0]?.[1];
    const cuerpoEnviado = JSON.parse(String(opciones?.body));
    expect(cuerpoEnviado.variables).toEqual({
      input: { equipoId: 83, misionId: 1 },
    });
    expect(cuerpoEnviado.query).toContain("asignarEquipo(input: $input)");
    expect(resultado).toEqual(asignacionMock);
  });

  it("rechaza con Error cuando HTTP 200 trae errors (ej. Sin permiso)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: null,
        errors: [{ message: "Sin permiso" }],
      }),
    } as Response);

    await expect(
      asignarEquipo("tok-sin-permiso", { equipoId: 83, misionId: 1 })
    ).rejects.toThrow("Sin permiso");
  });

  it("rechaza ante error HTTP o fallo de red", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ errors: [{ message: "Fallo interno" }] }),
    } as Response);

    await expect(consultarMision(2)).rejects.toThrow("Fallo interno");

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
      new TypeError("Failed to fetch")
    );

    await expect(consultarMision(2)).rejects.toThrow("Failed to fetch");
  });
});