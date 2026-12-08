# Registro de desarrollo asistido por IA · NEXO

> Política aplicada: no se enviaron credenciales, tokens de sesión (`Bearer`), variables de entorno ni datos personales en ningún prompt. Todo fragmento generado fue auditado, probado con Vitest y validado con TypeScript (`tsc --noEmit`).

---

## Uso 1 · Normalización estricta de IDs importados (`packages/dominio/normalizarIds.ts`)

* **Prompt utilizado:**  
  «Escribe una función TypeScript `normalizarIds(valor: unknown): number[]` que reciba un valor desconocido, devuelva `[]` si no es array, conserve solo enteros positivos sin duplicados manteniendo el orden y sin mutar la entrada.»
* **Fragmento recibido de la IA:**  
  ```ts
  export function normalizarIds(valor: any) {
    return valor.map(Number).filter(Boolean);
  }
  ```
* **Revisión humana y fallos detectados:**
  1. Usa `any` en lugar de `unknown` y no valida `Array.isArray(valor)`, lanzando `TypeError` si recibe `null`, `undefined` o un objeto.
  2. `map(Number)` convierte cadenas (`"2"` → `2`) y booleanos (`true` → `1`), violando la restricción de conservar solo valores que ya sean de tipo `number`.
  3. `filter(Boolean)` deja pasar números negativos (`-3`), decimales (`1.5`) e `Infinity`.
  4. No elimina IDs duplicados.
* **Corrección aplicada:**  
  Se reemplazó por validación explícita con `Array.isArray(valor)`, guarda estricta `typeof item === "number" && Number.isInteger(item) && item > 0`, y deduplicación en orden mediante `Set<number>` sin mutar el arreglo original. Se integró en `apps/web/components/PanelEquipo.tsx` únicamente para sanitizar selecciones externas importadas en JSON sin ocultar las validaciones del formulario Zod.
* **Prueba de verificación:**  
  `tests/e2e/normalizarIds.test.ts` ejecutado con `npx vitest run` (`[2, "2", 0, -3, 1.5, true, 2, 9]` → `[2, 9]`, entradas no-array → `[]`, e inmutabilidad verificada).

---

## Uso 2 · Sugerencia rechazada: Caché de catálogo mediante `localStorage` sin invalidación

* **Prompt utilizado:**  
  «¿Cómo puedo evitar que el catálogo público de héroes en Next.js vuelva a descargar las 3 páginas de la API cada vez que el usuario navega entre misiones?»
* **Fragmento recibido de la IA:**  
  ```ts
  export async function obtenerCatalogo() {
    const guardado = localStorage.getItem("catalogo_heroes");
    if (guardado) return JSON.parse(guardado);
    const res = await fetch("/api/nexo/v2/heroes");
    const data = await res.json();
    localStorage.setItem("catalogo_heroes", JSON.stringify(data));
    return data;
  }
  ```
* **Revisión humana — Sugerencia rechazada y motivo:**  
  **Rechazada** por tres motivos técnicos:
  1. `localStorage` no existe en el entorno de servidor de Next.js (`ReferenceError: localStorage is not defined` en SSR).
  2. No deduplica peticiones simultáneas en vuelo: si dos componentes montan a la vez antes de guardar el resultado, disparan peticiones duplicadas.
  3. Persiste datos indefinidamente entre sesiones sin mecanismo de invalidación manual ni protección frente a carreras de red.
* **Alternativa implementada:**  
  Se diseñó `crearCacheCatalogo` en `apps/web/lib/cacheCatalogo.ts` (Paso 25) en memoria con deduplicación de promesas pendientes (`pendiente`), control de versión incremental (`version`) al ejecutar `invalidar()` desde el botón **Actualizar**, y sin almacenar respuestas fallidas.
* **Prueba de verificación:**  
  `tests/e2e/cacheCatalogo.test.ts` ejecutado con `npx vitest run` y medición en DevTools *Network* (`1425 ms` en primera carga → `0 ms` y `0` peticiones en reingreso → `894 ms` al invalidar).

---

## Uso 3 · Compilación y fallback de cálculo en WebAssembly (`labs/vite/src/potenciaWasm.ts`)

* **Prompt utilizado:**  
  «Muestra cómo instanciar un módulo WebAssembly que exporta `media(f64, f64, f64): f64` con `WebAssembly.instantiateStreaming` y un respaldo en JavaScript si falla la carga del `.wasm`.»
* **Fragmento recibido de la IA:**  
  ```ts
  const { instance } = await WebAssembly.instantiateStreaming(fetch("/potencia.wasm"));
  const total = integrantes.reduce(
    (acc, h) => acc + Math.round(instance.exports.media(h.fuerza, h.inteligencia, h.velocidad)),
    0
  );
  ```
* **Revisión humana y corrección aplicada:**
  1. El fragmento aplicaba `Math.round(...)` dentro del `reduce` (redondeando cada héroe por separado) en vez de sumar las medias exactas en `f64` y redondear **al final** (`Math.round(sumaMedias)`), lo que causaba desviaciones de ±1 respecto a la regla del dominio.
  2. Carecía de manejo de errores (`try/catch`) y respaldo para servidores que no devuelven el encabezado `application/wasm` o responden con HTTP 404.
  Se corrigió sumando primero las medias sin redondear, aplicando `Math.round` al total y añadiendo respaldo con `arrayBuffer()` más fallback completo a `calcularPotenciaJs`.
* **Prueba de verificación:**  
  `tests/e2e/potenciaWasm.test.ts` ejecutado con `npx vitest run` (paridad exacta entre WASM y JS con medias decimales `60.666... + 60.666...` → `121`, y activación automática de `js-fallback` ante HTTP 404).