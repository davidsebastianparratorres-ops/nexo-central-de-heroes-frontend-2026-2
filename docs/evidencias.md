# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · TypeScript profundizado

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Spread y rest

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · JavaScript moderno

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Hooks desde cero

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Gestión de estado global

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Formatos de intercambio

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Componentes UI modernos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Testing frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Meta-frameworks

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Arquitecturas de rendering

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Servicios web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · REST API

Archivo y símbolo: `apps/web/lib/operaciones.ts` (`listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion`, `eliminarAsignacion`, `procesarRespuesta`), integrado en `apps/web/app/equipos/page.tsx` y `apps/web/components/PanelEquipo.tsx`.
Prueba o captura: `tests/e2e/operaciones.test.ts` ejecutado con `npm test` (12 tests pasando en 2 archivos), verificando verbos HTTP, encabezados `Authorization: Bearer` y `Content-Type: application/json`, retorno `undefined` en respuestas `204` sin leer JSON, y propagación de códigos `400`, `401`, `403`, `404` y `409`; además pasaron `npm run typecheck`, `npm run lint` (0 errores) y `npm run build` en `apps/web`.
Qué aprendí: A estructurar un cliente REST completo respetando la semántica de cada verbo HTTP (enviando cuerpo JSON únicamente en `POST`, `PUT` y `PATCH`), manejar respuestas `204 No Content` sin invocar `respuesta.json()`, y diferenciar conflictos de integridad como `409` al eliminar recursos con dependencias activas.
Pendiente: Implementar el flujo de inicio, registro y cierre de sesión con token en memoria (`/ingresar` y `Cabecera`, paso 19) y validar las respuestas de la API con Zod (`interpretarEquipo`, paso 21).

## Módulo 5 · Autenticación y autorización

Archivo y símbolo: `apps/web/lib/autenticacion.ts` (`registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual`, `cerrarSesion`, `procesarRespuesta`), integrado en `apps/web/app/ingresar/page.tsx`, `apps/web/components/Cabecera.tsx`, `apps/web/app/equipos/page.tsx` y `apps/web/components/PanelEquipo.tsx`.
Prueba o captura: `tests/e2e/autenticacion.test.ts` ejecutado con `npm test` (verificando POST `/auth/registro`, POST `/auth/login`, GET `/auth/me` con `Bearer`, POST `/auth/logout` con respuesta `204` sin leer JSON, propagación de `401` tras revocar token y errores de red); también pasaron `npm run typecheck`, `npm run lint` (0 errores) y `npm run build` en `apps/web`, además de la prueba manual en `/ingresar`.
Qué aprendí: A gestionar sesiones mediante tokens en memoria (`React Context` sin `localStorage` ni cookies), propagar el encabezado `Authorization: Bearer` en rutas protegidas, manejar respuestas `204` en el cierre de sesión con reintento ante fallos de red y limpiar la sesión automáticamente cuando la API devuelve `401`.
Pendiente: Implementar la validación completa de formularios (paso 20) y el formulario de publicación de misiones en `/coordinacion` (paso 20).

## Módulo 5 · Formularios complejos

Archivo y símbolo: `apps/web/lib/formulario.ts` (`equipoSchema`, `leerFormulario`, `DatosEquipo`), integrado mediante React Hook Form, `zodResolver` y `useFieldArray` en `apps/web/components/PanelEquipo.tsx` (`/formacion/[id]`) y `apps/web/app/coordinacion/page.tsx` (`/coordinacion`).
Prueba o captura: `tests/e2e/formulario.test.ts` ejecutado con `npm test` (validando recorte de `nombre` de 3 a 60 caracteres, conversión de `FormData.getAll("integrantes")` a enteros positivos únicos de 2 a 4 elementos y retorno discriminado de `safeParse`); también pasaron `npm run typecheck`, `npm run lint` y `npm run build` en `apps/web`, además de las pruebas manuales en `/formacion/1` y `/coordinacion`.
Qué aprendí: A compartir un mismo esquema Zod entre el parseo puro de `FormData` (`safeParse`) y formularios interactivos con React Hook Form (`zodResolver` + `useFieldArray`), garantizando que los datos se validen y transformen en el cliente antes de disparar peticiones a la API y mostrando tanto errores por campo como errores devueltos por el servidor (`400`, `401`, `403`).
Pendiente: Validar y tipar estrictamente las respuestas de la API en tiempo de ejecución con Zod (`interpretarEquipo`, paso 21) e integrar las consultas y mutaciones GraphQL (paso 22).

## Módulo 5 · APIs type-safe

Archivo y símbolo: `apps/web/lib/respuestaEquipo.ts` (`Equipo`, `ResultadoEquipo`, `esEquipo`, `interpretarEquipo`), integrado en `apps/web/components/PanelEquipo.tsx` y `apps/web/app/equipos/page.tsx`.
Prueba o captura: `tests/e2e/respuestaEquipo.test.ts` ejecutado con `npm test` (validando aceptación de `Equipo` válido, rechazo de `id` como string, enteros no positivos, `null`, campos ausentes y números no finitos o negativos como `NaN`, `Infinity` y `-1`); también pasaron `npm run typecheck`, `npm run lint` y `npm run build` en `apps/web`.
Qué aprendí: A validar datos externos (`unknown`) en tiempo de ejecución mediante *type guards* y *narrowing* de TypeScript (`in`, `Number.isInteger`, `Number.isFinite`) sin recurrir a aserciones inseguras (`as`), devolviendo un tipo discriminado (`{ ok: true, equipo } | { ok: false, error }`) que separa fallos de contrato JSON de errores HTTP o de red.
Pendiente: Implementar las consultas y mutaciones GraphQL (`consultarMision` y `asignarEquipo`) en el paso 22.

## Módulo 5 · GraphQL

Archivo y símbolo: `apps/web/lib/consultas.ts` (`consultarMision`, `asignarEquipo`, `ejecutarGraphQL`), integrado en `apps/web/components/BriefingMision.tsx`, `apps/web/app/formacion/[id]/page.tsx`, `apps/web/components/PanelEquipo.tsx` y `apps/web/app/equipos/page.tsx`.
Prueba o captura: `tests/e2e/consultas.test.ts` ejecutado con `npm test` (validando `query` `mision(id: $id)`, `mutation` `asignarEquipo(input: $input)` con `Bearer token`, lanzamiento de `Error` cuando HTTP 200 devuelve `errors` como `"Sin permiso"`, y fallos HTTP o de red); también pasaron `npm run typecheck`, `npm run lint` y `npm run build` en `apps/web`.
Qué aprendí: A consumir un único endpoint GraphQL (`POST /graphql`) enviando `{ query, variables }` tipadas, inspeccionar explícitamente el arreglo `errors` incluso cuando el servidor responde con estado HTTP `200`, y gestionar la accesibilidad del foco en diálogos modales (`Escape` y retorno de foco al disparador).
Pendiente: Completar los siguientes pasos del taller en el módulo 6 (integración de catálogo en formación, pruebas E2E con Playwright y estilos finales).

## Módulo 4 · Reactividad y signals

Archivo y símbolo: `labs/signals/src/presupuesto.ts` (`crearPresupuesto`, `costes`, `disponible`, `añadir`, `retirar`) y `labs/signals/src/App.tsx` (`PanelSignals`, `PanelReactEstado`, `reclutados`, `potenciaTotal`).
Prueba o captura: `tests/e2e/presupuesto.test.ts` ejecutado con `npm test` (validando el cálculo derivado `100 → 75 → 45 → 70`, notificaciones mediante `subscribe` sin mutar el arreglo anterior e independencia entre instancias de `crearPresupuesto`), junto con `npm run build` en `labs/signals` y la comparación de renderizados en `http://localhost:5173/`.
Qué aprendí: A modelar estado reactivo granular fuera de React con `signal` y valores derivados con `computed` (`@preact/signals-core`), evitando efectos secundarios de sincronización (`useEffect`). Mientras que **Signals** conviene para estado compartido que cambia con alta frecuencia y valores derivados (ya que actualiza únicamente los componentes suscritos sin envolver la app en proveedores), **React `useState` / `Context`** resulta más adecuado para estado local de interfaz o datos de sesión poco frecuentes integrados en el ciclo de vida estándar de Next.js.
Pendiente: Implementar el módulo de cálculo pesado en WebAssembly (`wasm/`, paso 24) y optimizar el rendimiento de la aplicación principal (paso 25).

## Módulo 4 · WebAssembly

Archivo y símbolo: `wasm/potencia.wat` (`media`), binario compilado `labs/vite/public/potencia.wasm`, y cargador `labs/vite/src/potenciaWasm.ts` (`cargarMediaWasm`, `calcularPotenciaEquipo`, `calcularPotenciaJs`), integrado en `labs/vite/src/App.tsx`.
Prueba o captura: `tests/e2e/potenciaWasm.test.ts` ejecutado con `npm test` (validando ejecución del binario compilado, paridad exacta entre WASM y JS redondeando tras sumar las medias y activación de `js-fallback` ante fallo HTTP 404), junto con `npm run typecheck`, `npm run build` en `labs/vite` y comprobación visual en el laboratorio.
Qué aprendí: A escribir una función aritmética en formato texto WebAssembly (`.wat`), compilarla a `.wasm` con `wabt`, instanciarla en el navegador con `WebAssembly.instantiateStreaming` y mantener paridad numérica y resiliencia mediante un fallback en JavaScript cuando el binario no está disponible.
Pendiente: Aplicar optimizaciones de rendimiento en la aplicación principal (paso 25).

## Módulo 6 · Performance web

Archivo y símbolo: `apps/web/lib/cacheCatalogo.ts` (`crearCacheCatalogo`, `obtener`, `invalidar`), `apps/web/lib/catalogoPublico.ts` (`cacheCatalogoPublico`, `descargarCatalogoCompleto`) y `apps/web/components/CatalogoReclutable.tsx` (botón `Actualizar`), integrado en `apps/web/app/formacion/[id]/page.tsx` y conectado con `apps/web/context/equipo.tsx`.
Prueba o captura: `tests/e2e/cacheCatalogo.test.ts` ejecutado con `npm test` (validando deduplicación de lecturas simultáneas, hit de caché, invalidación, no almacenamiento de errores y protección contra condiciones de carrera), además de mediciones en DevTools (`Network` y `Lighthouse` x3) sobre `npm start` en `http://localhost:3000/formacion/1`:

| Escenario / Métrica | Medición registrada |
| :--- | :--- |
| Carga inicial `/formacion/1` (`Network`) | 3 peticiones (`heroes?pagina=1..3`: `607 ms`, `416 ms`, `402 ms`), total **`1425 ms`** (`2.6 kB`) |
| Reingreso a `/formacion/1` (`cacheCatalogoPublico`) | **0 peticiones de red, `0 ms`** (hit en memoria) |
| Clic en botón `Actualizar` (`invalidar()`) | 3 peticiones nuevas, total **`894 ms`** |
| Lighthouse Corrida 1 / 2 / 3 (Mediana) | Performance: `85 / 85 / 85` (mediana **`85`**) · LCP: `0.5 s / 0.4 s / 0.4 s` (mediana **`0.4 s`**) · TBT: `0 ms / 0 ms / 0 ms` (mediana **`0 ms`**) · CLS: `0.303 / 0.303 / 0.303` (mediana **`0.303`**) |
| Compilación de producción (`npm run build`) | Build de Next.js completado sin errores de tipos ni lint (`apps/web`) |

Qué aprendí: A deduplicar promesas en vuelo y cachear respuestas exitosas en memoria separando datos públicos de datos privados de sesión, evitando condiciones de carrera mediante un contador de versión al invalidar (`1425 ms` en primera descarga frente a `0 ms` y `0` peticiones al volver a entrar). Asimismo, a interpretar métricas de laboratorio en Lighthouse (donde LCP fue `0.4 s` y TBT `0 ms`, mientras que el CLS de `0.303` refleja el desplazamiento al insertarse dinámicamente el briefing y el catálogo tras el fetch inicial, además de recordar que Lighthouse mide entorno local y no datos reales de campo CrUX).
Pendiente: Implementar `normalizarIds` y registrar las decisiones de desarrollo asistido por IA en `docs/ia.md` (paso 26).

## Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo: `packages/dominio/normalizarIds.ts` (`normalizarIds`), integrado en `apps/web/components/PanelEquipo.tsx` (`manejarImportarSeleccion`), y registro completo en `docs/ia.md`.
Prueba o captura: `tests/e2e/normalizarIds.test.ts` ejecutado con `npx vitest run` (`[2, "2", 0, -3, 1.5, true, 2, 9]` → `[2, 9]`, manejo de entradas no-array y preservación de inmutabilidad), junto con `npm run typecheck` y `npm run lint`.
Qué aprendí: A auditar críticamente código generado por IA en lugar de aceptarlo sin pruebas —detectando fallos de coerción implícita (`Number`), filtros incompletos (`Boolean`) y ausencia de validación de entrada en `valor.map(Number).filter(Boolean)`—, y a documentar de forma trazable prompts, fragmentos recibidos, sugerencias rechazadas y pruebas automatizadas sin exponer credenciales.
Pendiente: Configurar el flujo de integración continua CI/CD (paso 27) y el despliegue en producción (paso 28).

## Módulo 6 · CI/CD y DevOps

Archivo y símbolo: `.github/workflows/ci.yml` (`jobs.verificar` y `jobs.verificar-subproyectos` sobre `ubuntu-latest` con `actions/checkout@v4` y `actions/setup-node@v4` en Node `22`).
Prueba o captura:
- Ejecución roja en GitHub Actions (bloqueada en `npm test -- --run` antes de `npm run build`): https://github.com/davidsebastianparratorres-ops/nexo-central-de-heroes-frontend-2026-2/actions/runs/48212703042
- Ejecución verde en GitHub Actions (todos los checks superados): https://github.com/davidsebastianparratorres-ops/nexo-central-de-heroes-frontend-2026-2/actions/runs/48212486271
- Regla de protección de rama en `main` exigiendo los *status checks* `verificar` y `verificar-subproyectos` antes de fusionar y desplegar.

Qué aprendí: A automatizar la verificación continua de calidad mediante un pipeline reproducible (`npm ci`, linter, comprobación de tipos, pruebas unitarias y compilación de producción) que impide integrar o desplegar código roto cuando falla cualquiera de las etapas.
Pendiente: Desplegar la aplicación `apps/web` en Vercel con HTTPS, variables de entorno y ensayo de rollback (paso 28).

## Módulo 6 · Despliegue en producción

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Profesionalización frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:
