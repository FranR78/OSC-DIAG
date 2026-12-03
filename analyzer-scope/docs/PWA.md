# Versión web instalable (PWA) · Cloudflare Pages

`node build.js` genera `dist/web/`: la versión libre + manifiesto, service worker, iconos y `_headers`.
Publicada en Cloudflare Pages se **instala como app** (PC: Chrome/Edge «Instalar»; Android: «Instalar app»;
iPhone: Safari → Compartir → «Añadir a pantalla de inicio»), **funciona sin conexión** y en PC abre los `.csv`
con «Abrir con → Analyzer Scope». `tests/pwa.js` lo comprueba (instalable, sin conexión, PDF).

## Alta en Cloudflare (una vez, ~5 min)
1. Cuenta gratuita en Cloudflare → **Workers & Pages** → **Create** → pestaña **Pages** → **Connect to Git**.
2. Autorizar la app de Cloudflare en GitHub **solo para `OSC-DIAG`** (vale con repo privado).
3. Ajustes de compilación:
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: *(vacío)*
   - Build output directory: `analyzer-scope/dist/web`
4. **Save and Deploy** → queda en `https://<nombre-del-proyecto>.pages.dev`.
5. (Opcional) Settings → Builds → desactivar las vistas previas de otras ramas.

Los nombres de menús pueden cambiar en el panel de Cloudflare; los cuatro valores del paso 3 son lo importante.

## Funcionamiento
- Cada push a `main` publica la versión nueva. Al abrir la app con conexión se carga la nueva; sin conexión, la última guardada.
- `dist/web/` se genera, no se edita: se cambia `src/` (y `src/pwa/` para manifiesto, service worker, iconos y cabeceras).
- Sin datos de nadie: la URL es pública y todo se procesa en el navegador. Las versiones portal y del servidor Apps Script siguen igual.

## Tiendas (opcional, para el concurso)
Con la URL publicada, PWABuilder (pwabuilder.com) genera el paquete para Microsoft Store y Google Play a partir del manifiesto.
