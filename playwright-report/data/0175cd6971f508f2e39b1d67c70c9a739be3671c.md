# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: recorrido.spec.ts >> flujo completo: crear, recuperar, editar y eliminar un equipo
- Location: tests\e2e\recorrido.spec.ts:44:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByLabel(/alias/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content":
    - /url: "#geist-skip-nav"
  - generic [ref=e3]:
    - banner [ref=e4]:
      - link "Vercel logo":
        - /url: /home
        - button [ref=e5] [cursor=pointer]:
          - img "Vercel Logo" [ref=e6]
      - navigation [ref=e8]:
        - navigation [ref=e9]:
          - link [ref=e10] [cursor=pointer]:
            - /url: /signup?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fweb-d7-802c.vercel.app%252Fingresar%26nonce%3Decdc22a3284c7d65e2417394bb30d97647c806ba804cd95caf3779a8b137ebb3
            - paragraph [ref=e12]: Sign Up
    - main [ref=e13]:
      - generic [ref=e15]:
        - heading "Log in to Vercel" [level=1] [ref=e18]
        - generic [ref=e19]:
          - generic [ref=e20]:
            - textbox "Email Address" [ref=e23]
            - button "Continue with Email" [ref=e26] [cursor=pointer]
          - generic [ref=e29]:
            - button "Continue with Google" [ref=e30] [cursor=pointer]:
              - generic [ref=e34]:
                - generic [ref=e35]: Continue with
                - text: Google
            - button "Continue with GitHub" [ref=e36] [cursor=pointer]:
              - generic [ref=e40]:
                - generic [ref=e41]: Continue with
                - text: GitHub
            - button "Continue with ChatGPT" [ref=e42] [cursor=pointer]:
              - generic [ref=e46]:
                - generic [ref=e47]: Continue with
                - text: ChatGPT
            - button "Continue with SAML SSO" [ref=e49] [cursor=pointer]
            - button "Continue with Passkey" [ref=e54] [cursor=pointer]
            - button "Show other options" [ref=e59] [cursor=pointer]
        - paragraph [ref=e62]:
          - text: Don't have an account?
          - link "Sign Up" [ref=e63] [cursor=pointer]:
            - /url: /signup?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fweb-d7-802c.vercel.app%252Fingresar%26nonce%3Decdc22a3284c7d65e2417394bb30d97647c806ba804cd95caf3779a8b137ebb3
      - generic [ref=e66]:
        - link "Terms" [ref=e67] [cursor=pointer]:
          - /url: /legal/terms
        - link "Privacy Policy" [ref=e68] [cursor=pointer]:
          - /url: /legal/privacy-notice
  - alert [ref=e69]
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test";
  2   | 
  3   | // Recorre el flujo obligatorio de NEXO en tu app, contra la API docente real:
  4   | // ingresar → formar un equipo → guardarlo → recargar y recuperarlo → editarlo → eliminarlo.
  5   | //
  6   | // Ejecución (guía completa en /guias/nexo-prueba-recorrido.md):
  7   | //   NEXO_URL=https://tu-app.vercel.app NEXO_ALIAS=tu_alias NEXO_CLAVE=tu-clave npx playwright test
  8   | //
  9   | // La prueba busca botones, enlaces y campos por su nombre accesible, como lo haría
  10  | // un lector de pantalla. Si tu interfaz usa otros textos, cámbialos SOLO en este objeto.
  11  | const textos = {
  12  |   ingresar: /^ingresar$/i, // botón del formulario de acceso
  13  |   salir: /^salir$/i,
  14  |   alias: /alias/i, // etiqueta del campo
  15  |   clave: /clave|contraseña/i,
  16  |   reclutar: /reclutar/i, // botón de cada tarjeta de héroe
  17  |   nombreEquipo: /nombre del equipo/i, // etiqueta del campo en el panel
  18  |   guardarEquipo: /guardar equipo/i,
  19  |   equipoGuardado: /equipo guardado/i, // mensaje después de guardar (role="status")
  20  |   editar: /editar/i,
  21  |   guardarCambios: /guardar cambios/i,
  22  |   eliminar: /eliminar/i,
  23  |   confirmarEliminar: /^(eliminar|sí, eliminar|confirmar)$/i, // si tu app pide confirmación
  24  | };
  25  | 
  26  | const alias = process.env.NEXO_ALIAS;
  27  | const clave = process.env.NEXO_CLAVE;
  28  | test.skip(
  29  |   !alias || !clave,
  30  |   "Define NEXO_ALIAS y NEXO_CLAVE con una cuenta de prueba propia.",
  31  | );
  32  | 
  33  | async function ingresar(page: Page) {
  34  |   await page.goto("/ingresar");
> 35  |   await page.getByLabel(textos.alias).fill(alias!);
      |                                       ^ Error: locator.fill: Test timeout of 60000ms exceeded.
  36  |   await page.getByLabel(textos.clave).fill(clave!);
  37  |   await page.getByRole("button", { name: textos.ingresar }).click();
  38  |   await expect(
  39  |     page.getByRole("button", { name: textos.salir }),
  40  |     "Después de ingresar debe verse un botón «Salir». Revisa iniciarSesion y el Context de sesión.",
  41  |   ).toBeVisible();
  42  | }
  43  | 
  44  | test("flujo completo: crear, recuperar, editar y eliminar un equipo", async ({
  45  |   page,
  46  | }) => {
  47  |   const nombre = `Prueba ${Date.now().toString(36)}`;
  48  |   const nuevoNombre = `${nombre} editado`;
  49  | 
  50  |   await test.step("1. Ingresar con la cuenta de prueba", async () => {
  51  |     await ingresar(page);
  52  |   });
  53  | 
  54  |   await test.step("2. Reclutar dos héroes en la formación de la misión 1", async () => {
  55  |     await page.goto("/formacion/1");
  56  |     const botones = page.getByRole("button", { name: textos.reclutar });
  57  |     await expect(
  58  |       botones.first(),
  59  |       "No hay botones «Reclutar»: revisa que el catálogo cargue en /formacion/1.",
  60  |     ).toBeVisible();
  61  |     await botones.nth(0).click();
  62  |     await botones.nth(1).click();
  63  |   });
  64  | 
  65  |   await test.step("3. Guardar el equipo en la API", async () => {
  66  |     await page.getByLabel(textos.nombreEquipo).fill(nombre);
  67  |     await page.getByRole("button", { name: textos.guardarEquipo }).click();
  68  |     await expect(
  69  |       page.getByRole("status").filter({ hasText: textos.equipoGuardado }),
  70  |       'Después de guardar debe aparecer un mensaje con role="status". Si ves un error, léelo: viene de la API.',
  71  |     ).toBeVisible();
  72  |   });
  73  | 
  74  |   await test.step("4. Recargar, volver a ingresar y encontrar el equipo en /equipos", async () => {
  75  |     await page.reload();
  76  |     await ingresar(page);
  77  |     await page.goto("/equipos");
  78  |     await expect(
  79  |       page.getByText(nombre, { exact: true }),
  80  |       "El equipo no aparece tras recargar: /equipos debe consultar la API, no un estado local.",
  81  |     ).toBeVisible();
  82  |   });
  83  | 
  84  |   const fila = () => page.getByRole("listitem").filter({ hasText: nombre });
  85  | 
  86  |   await test.step("5. Editar el nombre del equipo", async () => {
  87  |     await fila().getByRole("button", { name: textos.editar }).click();
  88  |     await page.getByLabel(textos.nombreEquipo).fill(nuevoNombre);
  89  |     await page.getByRole("button", { name: textos.guardarCambios }).click();
  90  |     await expect(page.getByText(nuevoNombre, { exact: true })).toBeVisible();
  91  |   });
  92  | 
  93  |   await test.step("6. Eliminar el equipo", async () => {
  94  |     const editado = page.getByRole("listitem").filter({ hasText: nuevoNombre });
  95  |     await editado.getByRole("button", { name: textos.eliminar }).click();
  96  |     const confirmar = page
  97  |       .getByRole("dialog")
  98  |       .getByRole("button", { name: textos.confirmarEliminar });
  99  |     if (await confirmar.isVisible().catch(() => false)) await confirmar.click();
  100 |     await expect(
  101 |       page.getByText(nuevoNombre, { exact: true }),
  102 |       "El equipo sigue en la lista: después de DELETE (204) vuelve a consultar GET /equipos.",
  103 |     ).toHaveCount(0);
  104 |   });
  105 | 
  106 |   await test.step("7. Cerrar sesión", async () => {
  107 |     await page.getByRole("button", { name: textos.salir }).click();
  108 |     await expect(
  109 |       page.getByRole("link", { name: textos.ingresar }),
  110 |     ).toBeVisible();
  111 |   });
  112 | });
  113 | 
```