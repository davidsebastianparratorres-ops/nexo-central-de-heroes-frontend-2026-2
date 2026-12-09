# Despliegue en producción · NEXO

## 1. Configuración del entorno publicado
* **Plataforma:** Vercel (HTTPS automático)
* **URL de producción:** `https://web-five-beta-31.vercel.app/`
* **Directorio raíz (`Root Directory`):** `apps/web`
* **Variable de entorno:** `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`
* **Commit desplegado:** `c3324a3`
* **Protección de despliegue:** Rama `main` protegida en GitHub con los *status checks* obligatorios `verificar` y `verificar-subproyectos`.

## 2. Prueba de humo (`scripts/comprobarPublicacion.ts`)
Resultado obtenido contra producción:
```json
{
  "lista": true,
  "frontend": 200,
  "api": 200
}