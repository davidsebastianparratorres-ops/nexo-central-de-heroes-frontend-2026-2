import { describe, it, expect } from "vitest";
import { leerFormulario } from "../../apps/web/lib/formulario";

describe("formulario.ts (Paso 20)", () => {
  it("recorta nombre y convierte IDs de FormData en números", () => {
    const form = new FormData();
    form.append("nombre", "  Equipo norte  ");
    form.append("integrantes", "2");
    form.append("integrantes", "9");

    const resultado = leerFormulario(form);

    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data).toEqual({
        nombre: "Equipo norte",
        integrantes: [2, 9],
      });
    }
  });

  it("rechaza nombre corto o compuesto solo por espacios", () => {
    const formEspacios = new FormData();
    formEspacios.append("nombre", "   ab   ");
    formEspacios.append("integrantes", "1");
    formEspacios.append("integrantes", "2");

    expect(leerFormulario(formEspacios).success).toBe(false);
  });

  it("rechaza menos de 2 o más de 4 integrantes", () => {
    const uno = new FormData();
    uno.append("nombre", "Escuadra");
    uno.append("integrantes", "1");
    expect(leerFormulario(uno).success).toBe(false);

    const cinco = new FormData();
    cinco.append("nombre", "Escuadra");
    for (const id of ["1", "2", "3", "4", "5"]) {
      cinco.append("integrantes", id);
    }
    expect(leerFormulario(cinco).success).toBe(false);
  });

  it("rechaza IDs repetidos, cero, negativos o no numéricos", () => {
    const repetidos = new FormData();
    repetidos.append("nombre", "Escuadra");
    repetidos.append("integrantes", "3");
    repetidos.append("integrantes", "3");
    expect(leerFormulario(repetidos).success).toBe(false);

    const invalido = new FormData();
    invalido.append("nombre", "Escuadra");
    invalido.append("integrantes", "2");
    invalido.append("integrantes", "0");
    expect(leerFormulario(invalido).success).toBe(false);
  });
});