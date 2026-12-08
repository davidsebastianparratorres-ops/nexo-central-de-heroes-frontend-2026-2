# Instalación de NEXO

Gestor elegido: npm
Motivo: Viene integrado con Node.js, mantiene un único lockfile (`package-lock.json`) de forma nativa y permite instalaciones reproducibles consistentes con `npm ci` tanto en local como en CI/CD.

Instalación reproducible con npm: `npm ci`
Equivalente en pnpm: `pnpm install --frozen-lockfile`
Equivalente en Yarn moderno: `yarn install --immutable`

Versión de Node utilizada: v24.19.0 (npm 11.17.0)
