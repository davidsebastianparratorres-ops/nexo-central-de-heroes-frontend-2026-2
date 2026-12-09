import { describe, it, expect, vi, afterEach } from "vitest";
import {
  listarEquipos,
  obtenerEquipo,
  crearEquipo,
  reemplazarEquipo,
  actualizarEquipo,
  eliminarEquipo,
  listarAsignaciones,
  obtenerAsignacion,
  crearAsignacion,
  reemplazarAsignacion,
  actualizarAsignacion,
  eliminarAsignacion,
} from "../../apps/web/lib/operaciones";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("operaciones.ts (Paso 18)", () => {
  it("ejecuta las operaciones de equipos con verbo, URL, token y cuerpo correctos", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 1, nombre: "Alfa" }],
    } as Response);

    const lista = await listarEquipos("tok-1");
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/equipos$/),
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer tok-1" },
      })
    );
    expect(lista).toEqual([{ id: 1, nombre: "Alfa" }]);

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 83, nombre: "Alfa" }),
    } as Response);
    await obtenerEquipo("tok-1", 83);
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/equipos\/83$/),
      expect.objectContaining({ method: "GET" })
    );

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ id: 83, nombre: "Nuevo" }),
    } as Response);
    await crearEquipo("tok-1", { nombre: "Nuevo", integrantes: [1, 2] });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/equipos$/),
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer tok-1",
        },
        body: JSON.stringify({ nombre: "Nuevo", integrantes: [1, 2] }),
      })
    );

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 83, nombre: "Reemplazado" }),
    } as Response);
    await reemplazarEquipo("tok-1", 83, {
      nombre: "Reemplazado",
      integrantes: [3, 4],
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/equipos\/83$/),
      expect.objectContaining({ method: "PUT" })
    );

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 83, nombre: "Nuevo nombre" }),
    } as Response);
    await actualizarEquipo("tok-1", 83, { nombre: "Nuevo nombre" });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/equipos\/83$/),
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ nombre: "Nuevo nombre" }),
      })
    );
  });

  it("ejecuta las operaciones de asignaciones correctamente", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 10, equipoId: 83, misionId: 1 }],
    } as Response);

    await listarAsignaciones("tok-2");
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/asignaciones$/),
      expect.objectContaining({ method: "GET" })
    );

    await obtenerAsignacion("tok-2", 10);
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/asignaciones\/10$/),
      expect.objectContaining({ method: "GET" })
    );

    await crearAsignacion("tok-2", { equipoId: 83, misionId: 1 });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/asignaciones$/),
      expect.objectContaining({ method: "POST" })
    );

    await reemplazarAsignacion("tok-2", 10, { equipoId: 83, misionId: 2 });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/asignaciones\/10$/),
      expect.objectContaining({ method: "PUT" })
    );

    await actualizarAsignacion("tok-2", 10, { misionId: 3 });
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/asignaciones\/10$/),
      expect.objectContaining({ method: "PATCH" })
    );
  });

  it("DELETE con 204 devuelve undefined sin intentar leer JSON", async () => {
    const jsonSpy = vi.fn(() => {
      throw new Error("No debe leerse JSON en 204");
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 204,
      json: jsonSpy,
    } as unknown as Response);

    const resEquipo = await eliminarEquipo("tok-1", 83);
    const resAsig = await eliminarAsignacion("tok-1", 10);

    expect(resEquipo).toBeUndefined();
    expect(resAsig).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("desasigna los registros activos del equipo después de un 409 y reintenta eliminarlo", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          error: { mensaje: "El equipo tiene asignaciones activas." },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          { id: 10, equipoId: 83, misionId: 1 },
          { id: 11, equipoId: 84, misionId: 2 },
          { id: 12, equipoId: 83, misionId: 3 },
        ],
      } as Response)
      .mockResolvedValueOnce({ ok: true, status: 204 } as Response)
      .mockResolvedValueOnce({ ok: true, status: 204 } as Response)
      .mockResolvedValueOnce({ ok: true, status: 204 } as Response);

    await expect(eliminarEquipo("tok-1", 83)).resolves.toBeUndefined();

    expect(
      fetchMock.mock.calls.map(([, opciones]) => opciones?.method),
    ).toEqual(["DELETE", "GET", "DELETE", "DELETE", "DELETE"]);
    expect(fetchMock.mock.calls[2][0]).toEqual(
      expect.stringMatching(/\/asignaciones\/10$/),
    );
    expect(fetchMock.mock.calls[3][0]).toEqual(
      expect.stringMatching(/\/asignaciones\/12$/),
    );
    expect(fetchMock.mock.calls[4][0]).toEqual(
      expect.stringMatching(/\/equipos\/83$/),
    );
  });

  it("conserva el 409 cuando no encuentra asignaciones para el equipo", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          error: { mensaje: "Conflicto al eliminar." },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [{ id: 10, equipoId: 84, misionId: 2 }],
      } as Response);

    await expect(eliminarEquipo("tok-1", 83)).rejects.toMatchObject({
      message: "Conflicto al eliminar.",
      status: 409,
    });
  });

  it("propaga errores HTTP (400, 401, 403, 404, 409) con status y mensaje", async () => {
    for (const status of [400, 401, 403, 404, 409]) {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        ok: false,
        status,
        json: async () => ({ error: { mensaje: `Fallo ${status}` } }),
      } as Response);

      await expect(listarEquipos("tok-1")).rejects.toMatchObject({
        message: `Fallo ${status}`,
        status,
      });
    }
  });
});
