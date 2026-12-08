import { describe, it, expect, vi, afterEach } from "vitest";
import {
  registrarUsuario,
  iniciarSesion,
  obtenerUsuarioActual,
  cerrarSesion,
} from "../../apps/web/lib/autenticacion";
import { listarEquipos } from "../../apps/web/lib/operaciones";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("autenticacion.ts (Paso 19)", () => {
  it("registrarUsuario envía POST /auth/registro y devuelve Sesion", async () => {
    const sesionMock = {
      token: "tok-reg-1",
      expiraEn: "2026-12-31T23:59:59Z",
      usuario: { id: 1, usuario: "david", rol: "operador" },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => sesionMock,
    } as Response);

    const res = await registrarUsuario({ usuario: "david", clave: "123" });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/registro$/),
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: "david", clave: "123" }),
      })
    );
    expect(res).toEqual(sesionMock);
  });

  it("iniciarSesion envía POST /auth/login y devuelve Sesion", async () => {
    const sesionMock = {
      token: "tok-login-1",
      expiraEn: "2026-12-31T23:59:59Z",
      usuario: { id: 1, usuario: "david", rol: "operador" },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => sesionMock,
    } as Response);

    const res = await iniciarSesion({ usuario: "david", clave: "123" });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/login$/),
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: "david", clave: "123" }),
      })
    );
    expect(res).toEqual(sesionMock);
  });

  it("obtenerUsuarioActual envía GET /auth/me con Bearer token y devuelve Usuario", async () => {
    const usuarioMock = { id: 1, usuario: "david", rol: "coordinador" };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => usuarioMock,
    } as Response);

    const res = await obtenerUsuarioActual("tok-abc");

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/me$/),
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer tok-abc" },
      })
    );
    expect(res).toEqual(usuarioMock);
  });

  it("cerrarSesion envía POST /auth/logout con Bearer token y devuelve undefined en 204 sin leer JSON", async () => {
    const jsonSpy = vi.fn(() => {
      throw new Error("No debe leerse JSON en 204");
    });

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 204,
      json: jsonSpy,
    } as unknown as Response);

    const res = await cerrarSesion("tok-abc");

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/logout$/),
      expect.objectContaining({
        method: "POST",
        headers: { Authorization: "Bearer tok-abc" },
      })
    );
    expect(res).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("conserva status y mensaje en errores HTTP y rechaza fallos de red", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { mensaje: "Credenciales inválidas" } }),
    } as Response);

    await expect(
      iniciarSesion({ usuario: "x", clave: "mal" })
    ).rejects.toMatchObject({
      message: "Credenciales inválidas",
      status: 401,
    });

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
      new TypeError("Failed to fetch")
    );

    await expect(cerrarSesion("tok-abc")).rejects.toThrow("Failed to fetch");
  });

  it("un token revocado tras cerrarSesion recibe 401 al consultar equipos", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 204,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ error: { mensaje: "Token revocado" } }),
      } as Response);

    await cerrarSesion("tok-revocado");

    await expect(listarEquipos("tok-revocado")).rejects.toMatchObject({
      message: "Token revocado",
      status: 401,
    });
  });
});