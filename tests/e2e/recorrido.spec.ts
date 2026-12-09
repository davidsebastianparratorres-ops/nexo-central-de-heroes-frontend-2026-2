import { expect, test, type Page } from "@playwright/test";

// Recorre el flujo obligatorio de NEXO en tu app, contra la API docente real:
// ingresar → formar un equipo → guardarlo → recargar y recuperarlo → editarlo → eliminarlo.
//
// Ejecución (guía completa en /guias/nexo-prueba-recorrido.md):
//   NEXO_URL=https://tu-app.vercel.app NEXO_ALIAS=tu_alias NEXO_CLAVE=tu-clave npx playwright test
//
// La prueba busca botones, enlaces y campos por su nombre accesible, como lo haría
// un lector de pantalla. Si tu interfaz usa otros textos, cámbialos SOLO en este objeto.
const textos = {
  ingresar: /^ingresar$/i, // botón del formulario de acceso
  salir: /^salir$/i,
  alias: /alias/i, // etiqueta del campo
  clave: /clave|contraseña/i,
  reclutar: /reclutar/i, // botón de cada tarjeta de héroe
  nombreEquipo: /nombre del equipo/i, // etiqueta del campo en el panel
  guardarEquipo: /guardar equipo/i,
  equipoGuardado: /equipo guardado/i, // mensaje después de guardar (role="status")
  editar: /editar/i,
  guardarCambios: /guardar cambios/i,
  eliminar: /eliminar/i,
  confirmarEliminar: /^(eliminar|sí, eliminar|confirmar)$/i, // si tu app pide confirmación
};

const alias = process.env.NEXO_ALIAS;
const clave = process.env.NEXO_CLAVE;
test.skip(
  !alias || !clave,
  "Define NEXO_ALIAS y NEXO_CLAVE con una cuenta de prueba propia.",
);

async function ingresar(page: Page) {
  await page.goto("/ingresar");
  await page.getByLabel(textos.alias).fill(alias!);
  await page.getByLabel(textos.clave).fill(clave!);
  await page.getByRole("button", { name: textos.ingresar }).click();
  await expect(
    page.getByRole("button", { name: textos.salir }),
    "Después de ingresar debe verse un botón «Salir». Revisa iniciarSesion y el Context de sesión.",
  ).toBeVisible();
}

test("flujo completo: crear, recuperar, editar y eliminar un equipo", async ({
  page,
}) => {
  const nombre = `Prueba ${Date.now().toString(36)}`;
  const nuevoNombre = `${nombre} editado`;

  await test.step("1. Ingresar con la cuenta de prueba", async () => {
    await ingresar(page);
  });

  await test.step("2. Reclutar héroes válidos en la formación de la misión 1", async () => {
    await page.goto("/formacion/1");
    const arsenal = page.getByRole("region", { name: "Héroes disponibles" });
    const tarjetas = arsenal.getByRole("article");
    await expect(
      tarjetas.nth(2),
      "No hay suficientes tarjetas: revisa que el catálogo cargue en /formacion/1.",
    ).toBeVisible();
    for (let indice = 0; indice < 3; indice += 1) {
      await tarjetas
        .nth(indice)
        .getByRole("button", { name: textos.reclutar })
        .click();
    }

    const panel = page.getByRole("complementary", { name: "Tu equipo" });
    await expect(
      panel.getByRole("heading", { name: "Tu formación 3/4" }),
    ).toBeVisible();
    const resumen = page.getByRole("region", { name: "Resumen del escuadrón" });
    await expect(resumen).toContainText("75 / 100 cr.");
    await expect(resumen).toContainText("184 / 180");
  });

  await test.step("3. Guardar el equipo en la API", async () => {
    const solicitudesAsignacion: string[] = [];
    const solicitudesEquipo: string[] = [];
    const registrarSolicitud = (solicitud: {
      method(): string;
      url(): string;
      postData(): string | null;
    }) => {
      const cuerpo = solicitud.postData() ?? "";
      if (solicitud.method() !== "POST") return;
      if (/\/equipos(?:\/|$)/i.test(solicitud.url())) {
        solicitudesEquipo.push(solicitud.url());
      }
      if (
        /\/asignaciones(?:\/|$)/i.test(solicitud.url()) ||
        cuerpo.includes("asignarEquipo")
      ) {
        solicitudesAsignacion.push(solicitud.url());
      }
    };
    page.on("request", registrarSolicitud);

    await page.getByLabel(textos.nombreEquipo).fill(nombre);
    await page.getByRole("button", { name: textos.guardarEquipo }).click();
    await expect(
      page.getByRole("status").filter({ hasText: textos.equipoGuardado }),
      'Después de guardar debe aparecer un mensaje con role="status". Si ves un error, léelo: viene de la API.',
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Asignar a la misión$/i }),
    ).toBeVisible();
    expect(solicitudesEquipo).toHaveLength(1);
    expect(solicitudesAsignacion).toEqual([]);
    page.off("request", registrarSolicitud);
  });

  await test.step("4. Recargar y conservar la sesión para encontrar el equipo en /equipos", async () => {
    await page.reload();
    await expect(
      page.getByRole("button", { name: textos.salir }),
      "La sesión de la pestaña debe persistir después de recargar.",
    ).toBeVisible();
    await page.goto("/equipos");
    await expect(
      page.getByText(nombre, { exact: true }),
      "El equipo no aparece tras recargar: /equipos debe consultar la API, no un estado local.",
    ).toBeVisible();
  });

  const fila = () => page.getByRole("listitem").filter({ hasText: nombre });

  await test.step("5. Editar el nombre del equipo", async () => {
    await fila().getByRole("button", { name: textos.editar }).click();
    await page.getByLabel(textos.nombreEquipo).fill(nuevoNombre);
    await page.getByRole("button", { name: textos.guardarCambios }).click();
    await expect(page.getByText(nuevoNombre, { exact: true })).toBeVisible();
  });

  await test.step("6. Eliminar el equipo", async () => {
    const editado = page.getByRole("listitem").filter({ hasText: nuevoNombre });
    await editado.getByRole("button", { name: textos.eliminar }).click();
    const confirmar = page
      .getByRole("dialog")
      .getByRole("button", { name: textos.confirmarEliminar });
    if (await confirmar.isVisible().catch(() => false)) await confirmar.click();
    await expect(
      page.getByText(nuevoNombre, { exact: true }),
      "El equipo sigue en la lista: después de DELETE (204) vuelve a consultar GET /equipos.",
    ).toHaveCount(0);
  });

  await test.step("7. Cerrar sesión", async () => {
    await page.getByRole("button", { name: textos.salir }).click();
    await expect(
      page.getByRole("link", { name: textos.ingresar }),
    ).toBeVisible();
  });
});
