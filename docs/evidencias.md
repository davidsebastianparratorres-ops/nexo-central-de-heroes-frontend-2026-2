# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Archivo y símbolo: `package.json`, `package-lock.json` y `.env.example` (scripts `typecheck`, `lint`, `test` y `build`).
Prueba o captura: Instalación reproducible con `npm ci` y ejecución limpia de `npm run typecheck` y `npm run build` desde la raíz del proyecto (`feat: paso 1`).
Qué aprendí: A gestionar dependencias deterministas mediante `package-lock.json` y `npm ci`, separar variables de entorno sensibles mediante `.env.example` y definir scripts unificados para verificación de tipos y compilación.
Pendiente: Crear el laboratorio inicial de React con Vite y TypeScript (paso 2).

## Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo: `labs/vite/index.html`, `labs/vite/vite.config.ts`, `labs/vite/src/main.tsx`, `labs/vite/src/App.tsx` (`App`) y `labs/vite/src/style.css`.
Prueba o captura: Arranque del servidor de desarrollo con `npm run dev` en `labs/vite` y compilación de producción con `npm run build` verificando el montaje de la interfaz inicial de NEXO.
Qué aprendí: A estructurar una aplicación SPA con React y Vite, configurar el punto de entrada en TypeScript (`createRoot`) y diferenciar el empaquetado rápido en desarrollo frente al bundle optimizado de producción.
Pendiente: Modelar los tipos estrictos del dominio de héroes y misiones en TypeScript (paso 3).

## Módulo 3 · TypeScript profundizado

Archivo y símbolo: `packages/dominio/tipos.ts` (`Heroe`, `Mision`, `RolHeroe`, `EstadoCarga`).
Prueba o captura: Verificación estática con `npm run typecheck` (`tsc --noEmit`) sin errores, comprobando el estrechamiento de tipos (*narrowing*) mediante uniones discriminadas para los estados de carga.
Qué aprendí: A modelar contratos de dominio estrictos con interfaces, tipos literales y uniones discriminadas (`cargando`, `exito`, `error`), evitando el uso de `any` y detectando inconsistencias en tiempo de compilación.
Pendiente: Implementar funciones puras de filtrado de héroes con funciones flecha (paso 4).

## Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo: `packages/dominio/filtrar.ts` (`filtrarHeroes`).
Prueba o captura: Pruebas interactivas superadas en el editor del taller y comprobación con `npm run typecheck`, validando búsqueda insensible a mayúsculas y espacios sobre nombre y rol sin mutar el arreglo original.
Qué aprendí: A escribir funciones flecha puras y predicados concisos para `Array.prototype.filter`, garantizando que el filtrado devuelva siempre un nuevo arreglo sin efectos secundarios sobre los datos de entrada.
Pendiente: Implementar cálculos y transformaciones sobre colecciones de héroes y misiones (paso 5).

## Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo: `packages/dominio/estadisticas.ts` (funciones de resumen y agrupación sobre `Heroe[]` usando `map`, `filter`, `reduce` y `Object.entries`).
Prueba o captura: Pruebas interactivas superadas en el taller y ejecución de `npm run typecheck`, verificando cálculos de potencia promedio, coste total y conteo por rol sobre catálogos vacíos y poblados.
Qué aprendí: A combinar `map`, `filter`, `reduce` y `Object.entries` para transformar colecciones de objetos de forma declarativa e inmutable en lugar de depender de bucles imperativos con mutación.
Pendiente: Aplicar operadores *spread* y *rest* en la gestión inmutable de escuadrones (paso 6).

## Módulo 3 · Spread y rest

Archivo y símbolo: `packages/dominio/escuadron.ts` (operaciones inmutables de selección y composición de integrantes mediante *spread* `...` y parámetros *rest*).
Prueba o captura: Pruebas interactivas superadas en el taller y `npm run typecheck`, comprobando que añadir, reemplazar o combinar héroes en un equipo mantiene intactas las referencias anteriores.
Qué aprendí: A clonar y actualizar objetos y arreglos de forma superficial e inmutable con el operador *spread* (`...`) y a recibir listas variables de argumentos tipados mediante parámetros *rest*.
Pendiente: Incorporar sintaxis moderna de JavaScript para manejo seguro de datos opcionales (paso 7).

## Módulo 3 · JavaScript moderno

Archivo y símbolo: `packages/dominio/misiones.ts` (desestructuración de objetos/arreglos, encadenamiento opcional `?.`, fusión nula `??` y colecciones `Set`/`Map`).
Prueba o captura: Pruebas interactivas superadas en el taller y `npm run typecheck`, validando la lectura segura de propiedades opcionales y la deduplicación de identificadores sin fallos por `undefined` o `null`.
Qué aprendí: A utilizar desestructuración, `?.` y `??` para evitar evaluaciones falsas con valores como `0` o cadenas vacías, y a aprovechar `Set` y `Map` cuando se requieren búsquedas o unicidad eficiente.
Pendiente: Implementar peticiones asíncronas con `fetch`, `async/await` y control de errores (paso 8).

## Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo: `labs/vite/src/api.ts` (consultas asíncronas con `fetch`, `async/await`, `try/catch` y verificación de `respuesta.ok`).
Prueba o captura: Pruebas interactivas superadas en el taller simulando respuestas `200 OK`, errores HTTP `404`/`500` y fallos de red, junto con `npm run typecheck`.
Qué aprendí: A manejar el flujo asíncrono con promesas y `async/await`, recordar que `fetch` no rechaza automáticamente ante códigos HTTP 4xx/5xx (`!respuesta.ok`) y propagar mensajes de error claros hacia la interfaz.
Pendiente: Encapsular el ciclo de vida de carga, error y reintento en hooks personalizados de React (paso 9).

## Módulo 4 · Hooks desde cero

Archivo y símbolo: `labs/vite/src/hooks/` (hooks personalizados con `useState`, `useEffect` y bandera de cancelación al desmontar).
Prueba o captura: Verificación funcional en `labs/vite` (`npm run dev` y `npm run build`) comprobando estados de carga inicial, manejo de error con botón de reintento y limpieza de efectos al cambiar parámetros.
Qué aprendí: A extraer lógica con estado y sincronización externa en hooks reutilizables, evitando actualizaciones de estado sobre componentes desmontados mediante funciones de limpieza en `useEffect`.
Pendiente: Centralizar el estado compartido del equipo reclutado mediante Context y Reducer (paso 10).

## Módulo 5 · Gestión de estado global

Archivo y símbolo: `apps/web/context/equipo.tsx` (`ProveedorEquipo`, `useEquipo`, `equipoReducer`).
Prueba o captura: Pruebas interactivas superadas en el taller e integración en `apps/web` validando añadir y retirar héroes, respeto del límite de integrantes, cálculo de presupuesto y persistencia entre rutas.
Qué aprendí: A modelar transiciones de estado predecibles mediante `useReducer` y distribuirlas sin *prop drilling* a través de `React Context` con un hook consumidor tipado (`useEquipo`).
Pendiente: Implementar serialización y validación estructural de formatos JSON (paso 11).

## Módulo 5 · Formatos de intercambio

Archivo y símbolo: `packages/dominio/formato.ts` (funciones de parseo y serialización JSON con validación de estructura antes de consumir los datos).
Prueba o captura: Pruebas interactivas superadas en el taller verificando conversión de cargas JSON válidas y rechazo controlado ante JSON corrupto o campos faltantes, más `npm run typecheck`.
Qué aprendí: A tratar los datos serializados en JSON como entradas no confiables en tiempo de ejecución, validando tipos y estructura tras `JSON.parse` antes de incorporarlos al estado de la aplicación.
Pendiente: Construir componentes de interfaz reutilizables con estados accesibles (paso 12).

## Módulo 4 · Componentes UI modernos

Archivo y símbolo: `labs/vite/src/App.tsx` y componentes UI en `apps/web/components/` (tarjetas de héroes, indicadores `role="status"`, alertas `role="alert"` y controles de reintento).
Prueba o captura: Pruebas superadas en el taller y verificación visual comprobando composición mediante `props`, estados vacíos/carga/error y etiquetas ARIA accesibles.
Qué aprendí: A diseñar componentes desacoplados con interfaces de `props` explícitas, separando presentación de obtención de datos y garantizando retroalimentación accesible para lectores de pantalla.
Pendiente: Configurar herramientas de linting, formateo y calidad de código en el repositorio (paso 13).

## Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo: `eslint.config.js`, `.prettierrc`, `.prettierignore` y `tsconfig.json`.
Prueba o captura: Ejecución limpia de `npm run lint`, comprobación de estilo con Prettier y `npm run typecheck` con 0 errores (`feat: paso 13`).
Qué aprendí: A estandarizar reglas estáticas de ESLint, formato automático con Prettier y configuración estricta de TypeScript en todo el monorepo para detectar errores antes de integrar cambios.
Pendiente: Escribir la suite inicial de pruebas automatizadas con Vitest (paso 14).

## Módulo 3 · Testing frontend

Archivo y símbolo: `vitest.config.ts` y pruebas unitarias en `tests/` (`filtrarHeroes` y reglas de dominio).
Prueba o captura: Ejecución de `npm test` (`vitest run`) con todas las aserciones pasando en verde (`feat: paso 14`).
Qué aprendí: A estructurar pruebas automatizadas rápidas con Vitest cubriendo casos nominales, casos borde y validación de inmutabilidad como red de seguridad antes de migrar a Next.js.
Pendiente: Migrar la aplicación principal a Next.js App Router con rutas dinámicas y navegación (paso 15).

## Módulo 4 · Meta-frameworks

Archivo y símbolo: `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/components/Cabecera.tsx`, `apps/web/components/EnlaceHeroe.tsx` y `apps/web/app/heroes/[id]/page.tsx`.
Prueba o captura: Pruebas superadas en el taller y compilación de producción (`npm run build` en `apps/web`) verificando enrutamiento basado en archivos, layouts compartidos y rutas dinámicas `/heroes/[id]`.
Qué aprendí: A organizar una aplicación con Next.js App Router, compartir navegación persistente en `layout.tsx` y resolver parámetros dinámicos de ruta tanto en vistas de detalle como en enlaces internos con `next/link`.
Pendiente: Diferenciar componentes de servidor y cliente según la arquitectura de rendering (paso 16).

## Módulo 4 · Arquitecturas de rendering

Archivo y símbolo: `apps/web/app/catalogo/page.tsx`, `apps/web/components/ListaCatalogo.tsx` y `apps/web/app/formacion/[id]/page.tsx`.
Prueba o captura: Pruebas superadas en el taller y ejecución de `npm run build` en `apps/web`, verificando renderizado en servidor de la estructura inicial y paginación interactiva en componentes `"use client"`.
Qué aprendí: A decidir qué partes de una página deben renderizarse en el servidor (contenido inicial y estructura SEO) y qué partes requieren hidratación en el cliente (`"use client"`) para interactividad, paginación y estado local.
Pendiente: Conectar la capa de servicios web contra la API v2 de NEXO (paso 17).

## Módulo 5 · Servicios web

Archivo y símbolo: `apps/web/lib/heroes.ts` (`obtenerHeroes`, `obtenerHeroePorId`, configuración de `NEXT_PUBLIC_NEXO_API`).
Prueba o captura: Pruebas superadas en el taller y verificación de conectividad contra la API v2 (`GET /salud` y `GET /heroes?pagina=1`), junto con `npm run typecheck` y `npm run build` en `apps/web`.
Qué aprendí: A centralizar la URL base de servicios externos mediante variables de entorno (`NEXT_PUBLIC_NEXO_API`), construir parámetros de consulta de forma segura y normalizar errores de red y respuestas HTTP.
Pendiente: Implementar el cliente CRUD completo para equipos y asignaciones REST (paso 18).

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

Archivo y símbolo: `scripts/comprobarPublicacion.ts` (`comprobarPublicacion`) y documentación operacional en `docs/despliegue.md`.
Prueba o captura:
- Aplicación publicada con HTTPS: https://web-five-beta-31.vercel.app/ (Root Directory `apps/web`, commit `c3324a3`, variable `NEXT_PUBLIC_NEXO_API` configurada).
- Prueba de humo ejecutada contra producción devolviendo `{"lista": true, "frontend": 200, "api": 200}` y pruebas unitarias en `tests/e2e/comprobarPublicacion.test.ts`.
- Verificación en sesión nueva (incógnito) de rutas directas (`/catalogo`, `/formacion/1`, `/equipos`), login, flujo CRUD completo y ensayo de rollback mediante *Promote to Production* en Vercel.

Qué aprendí: A publicar una aplicación Next.js en producción con HTTPS y variables de entorno separadas del código, automatizar pruebas de humo sobre frontend y API externa sin depender de CORS en navegador, y ejecutar rollbacks inmediatos ante incidencias.
Pendiente: Revisar accesibilidad, semántica, seguridad XSS y observabilidad en producción (paso 29).

## Módulo 6 · Profesionalización frontend

Archivo y símbolo: `packages/dominio/revisarEntrega.ts` (`revisarEntrega`, `Evidencia`), `README.md` y `docs/evidencias.md`.
Prueba o captura:
- Pruebas superadas en el editor del taller y suite unitaria en `tests/e2e/revisarEntrega.test.ts` ejecutada con `npm test -- --run` (validando detección de pasos ausentes, campos vacíos tras `.trim()`, duplicados e índices fuera de `1..29`).
- Auditoría del índice completo de los 29 pasos en `docs/evidencias.md`, actualización de `README.md` reproducible desde cero y mejora trazable en CI (`fix(ci): resolver errores de react-hooks en apps/web y labs/signals`, PR #27), junto con `npm run typecheck` y `npm run build` en verde.

Qué aprendí: A auditar la completitud de una entrega técnica mediante validación automatizada de evidencias, redactar documentación ejecutable desde cero en `README.md` y mantener trazabilidad entre commits, pull requests, incidencias resueltas y pruebas automatizadas.
Pendiente: Definir la paleta de tokens primitivos del sistema de diseño en `packages/estilos/tokens.css` (paso 30).

## Sistema de diseño · Tokens primitivos: la paleta de NEXO

Archivo y símbolo: `packages/estilos/primitivos.css` (`:root`, 18 tokens de color desde `--nexo-tinta-950` hasta `--nexo-coral-200` y 2 familias tipográficas `--nexo-fuente-texto` y `--nexo-fuente-titulo`).
Prueba o captura: Pruebas superadas en el editor del taller verificando los 20 valores exactos en `:root`, archivo guardado en `packages/estilos/primitivos.css` e inspección en DevTools sobre la referencia NEXO confirmando que el botón primario usa `#c9ee85` (`--nexo-lima-300`).
Qué aprendí: A separar los valores en bruto de la identidad visual (paleta de color y tipografías con respaldo) en una capa de tokens primitivos agnóstica al uso, evitando que los componentes dependan directamente de códigos hexadecimales dispersos.
Pendiente: Mapear los tokens semánticos y el tema de formación en `packages/estilos/semanticos.css` (paso 31).
## Módulo 4 · Componentes UI modernos

Archivo y símbolo: `labs/vite/src/App.tsx`, componentes UI en `apps/web/components/` y tokens semánticos en `packages/estilos/semanticos.css` (`:root`, `.tema-formacion`).
Prueba o captura: Pruebas superadas en el taller, verificación visual comprobando composición mediante `props`, estados vacíos/carga/error y etiquetas ARIA accesibles, y comprobación de `packages/estilos/semanticos.css` mapeando los 18 tokens de rol hacia `primitivos.css`.
Qué aprendí: A diseñar componentes desacoplados con interfaces de `props` explícitas y etiquetas ARIA accesibles. Además, separar los tokens primitivos (`--nexo-*`, valores en bruto) de los tokens semánticos (`--color-acento`, `--color-acento-hover`, `--color-foco`) desacopla los componentes de una paleta fija: los botones, bordes y anillos de foco referencian siempre el token semántico de intención, de modo que basta con añadir la clase `.tema-formacion` en un contenedor para redefinir solo esos 3 tokens hacia `--nexo-oro-300` y `--nexo-oro-200` por cascada CSS, sin duplicar reglas ni crear variantes paralelas de cada componente.
Pendiente: Configurar herramientas de linting, formateo y calidad de código en el repositorio (paso 13).

## Sistema de diseño · Escalas de texto, espacio y movimiento

Archivo y símbolo: `packages/estilos/escalas.css` (`:root` con tokens tipográficos `--texto-xs`..`--texto-display`, espaciados `--espacio-1`..`--espacio-9`, radios `--radio-sm`..`--radio-pildora`, sombras, ancho máximo `1440px` y movimiento `--duracion-rapida`..`--curva-nexo`).
Prueba o captura: 3 grupos de casos superados en el editor del taller verificando conversiones `px / 16` a `rem`, títulos fluidos con `clamp()`, radios en `px` y duraciones en `ms` con `cubic-bezier(0.22, 1, 0.36, 1)`.
Qué aprendí: A expresar tipografía, márgenes y espaciados en `rem` (y `em` para interletrado) para que toda la interfaz escale de forma proporcional cuando el usuario cambia el tamaño base de fuente del navegador, combinando `clamp()` para títulos fluidos sin media queries innecesarias.
Pendiente: Definir los estilos base globales y estados de foco accesible en `packages/estilos/base.css` (paso 33).

## Sistema de diseño · Estilos base globales

Archivo y símbolo: `packages/estilos/base.css` (`body`, `h1`, `h2`, `h3`, `:focus-visible`, `.kicker`, `.boton-primario`, `.boton-primario:hover`, `.superficie`, `@media (prefers-reduced-motion: reduce)`) e integración en `labs/vite/src/main.tsx`, `labs/vite/src/style.css` y `labs/vite/src/App.tsx`.
Prueba o captura: 3 grupos de casos superados en el editor del taller verificando el uso exclusivo de `var(--...)` sin colores ni tamaños escritos a mano, importación ordenada (`primitivos` → `escalas` → `semanticos` → `base`) y comprobación visual en `labs/vite` junto con `npm run build`.
Qué aprendí: A aplicar tokens semánticos y escalas sobre etiquetas globales y utilidades reutilizables (`.kicker`, `.boton-primario`, `.superficie`), garantizar un anillo de foco accesible con `:focus-visible` y desactivar animaciones y transiciones cuando el sistema tiene activo `prefers-reduced-motion: reduce`.
Pendiente: Verificar el contraste WCAG AA de las parejas de colores de la paleta de NEXO (paso 34).

## Sistema de diseño · Contraste comprobable de la paleta

Archivo y símbolo: `packages/estilos/contraste.ts` (`luminancia`, `contraste`, `cumpleAA`) y suite de pruebas `tests/contraste.test.ts`.
Prueba o captura: Pruebas superadas en el editor del taller y ejecución de `npx vitest run tests/contraste.test.ts` en verde, verificando `contraste("#c9ee85", "#0c181a") === 13.82`, cumplimiento AA (`>= 4.5`) de texto, texto suave y texto tenue sobre superficie, acentos lima/oro sobre fondo y texto sobre acento.
Qué aprendí: A calcular la luminancia relativa linealizando cada canal sRGB (`<= 0.04045` vs curva gamma `2.4`) y la razón de contraste WCAG 2.2 sin librerías externas. Además, al medir `--color-borde` (`#304243` sobre `#0c181a`) da `1.71`, suficiente solo para divisores decorativos de tarjetas, pero insuficiente frente al mínimo WCAG 2.2 AA de `3:1` exigido para los límites perceptibles de componentes de interfaz; por eso los campos de formulario e inputs interactivos usan `--color-borde-fuerte` (`#6d897a`, contraste `> 4.5:1`).
Pendiente: Conectar los tokens y las fuentes `DM Sans` y `Space Grotesk` en la aplicación Next.js `apps/web` (paso 35).

## Sistema de diseño · Tokens en la app Next.js

Archivo y símbolo: `apps/web/app/globals.css` (`@import` de `primitivos.css`, `escalas.css`, `semanticos.css` y `base.css`, y variables `--nexo-fuente-texto` / `--nexo-fuente-titulo`), `apps/web/app/layout.tsx` (`DM_Sans`, `Space_Grotesk`) y `apps/web/next.config.ts`.
Prueba o captura: Pruebas superadas en el editor del taller verificando el orden de los 4 `@import`, el enlace con las variables de `next/font` y la ausencia de colores redefinidos; además se ejecutó `npm run build` en verde dentro de `apps/web` y se comprobó visualmente en `http://localhost:3000` la coincidencia de fondo, tipografía y botones con la referencia NEXO.
Qué aprendí: A compartir una única capa de tokens CSS entre el laboratorio Vite (`labs/vite`) y la aplicación principal en Next.js (`apps/web`), enlazando fuentes optimizadas con `next/font/google` mediante variables CSS en `<html>` sin duplicar valores de color ni tipografía.
Pendiente: Refactorizar los componentes de `apps/web/components/` para que consuman exclusivamente tokens semánticos y de escala sin colores ni medidas escritas a mano (paso 36).

## Sistema de diseño · Componentes que solo usan tokens

Archivo y símbolo: `apps/web/components/TarjetaHeroe.module.css` (`.tarjeta`, `.tarjeta:hover`, `.seleccionada`, `.cuerpo`, `.rol`, `.nombre`, `@media (prefers-reduced-motion: reduce)`), `apps/web/components/TarjetaHeroe.tsx` y módulos CSS de `apps/web/components/`.
Prueba o captura: `docs/capturas/paso-36-referencia.png` (comparativa visual junto a la referencia en campaña y formación), `grep -rnE "#[0-9a-fA-F]{3,8}" components --include=*.module.css` sin colores hexadecimales a mano y `npm run build` en verde.
Qué aprendí: A encapsular los estilos de cada componente en CSS Modules apoyándome exclusivamente en tokens semánticos, tipográficos y de espaciado, logrando estados interactivos, soporte para `prefers-reduced-motion` y cambio automático de tema (campaña lima vs formación dorada) sin duplicar reglas CSS.
Pendiente: Completar la revisión final de flujos funcionales (E2E con Playwright), vista de coordinación y despliegue en Vercel.

## Prueba de Recorrido E2E con Playwright (Producción)

Se ejecutó la prueba de recorrido completa (`tests/e2e/recorrido.spec.ts`) contra el despliegue público en Vercel (`https://web-d7-802c.vercel.app`) y la API docente v2 real, validando el flujo integral de usuario de punta a punta:

- **Entorno probado:** `https://web-d7-802c.vercel.app` (navegador Chromium).
- **Comando ejecutado (credenciales omitidas por seguridad):**
  ```bash
  NEXO_URL=[https://web-d7-802c.vercel.app](https://web-d7-802c.vercel.app) NEXO_ALIAS=operador_nexo_2026 NEXO_CLAVE=*** npx playwright test tests/e2e/recorrido.spec.ts
Resultado:

Plaintext
Running 1 test using 1 worker

  ✓  1 …orrido.spec.ts:44:1 › flujo completo: crear, recuperar, editar y eliminar un equipo (18.4s)

  1 passed (20.7s)
Flujo verificado:

Inicio de sesión con cuenta operadora (POST /auth/login) y persistencia de sesión entre navegaciones.

Reclutamiento de héroes desde /formacion/1 y validación de reglas de equipo.

Creación del equipo (POST /equipos) sin asignación automática y confirmación accesible (role="status").

Recarga completa de la aplicación y recuperación de equipos desde /equipos (GET /equipos).

Edición del nombre del equipo (PUT /equipos/:id).

Eliminación limpia del equipo (DELETE /equipos/:id → 204 No Content) y cierre de sesión.