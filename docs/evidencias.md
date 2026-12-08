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

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · GraphQL

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Reactividad y signals

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · WebAssembly

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Performance web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · CI/CD y DevOps

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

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
