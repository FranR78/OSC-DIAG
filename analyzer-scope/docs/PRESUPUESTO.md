# Presupuesto de Analyzer Scope

Para que el crecimiento (skills, procedimientos, pestañas, ejemplos) no deje una app lenta o rota sin avisar.
`tests/presupuesto.js` lo comprueba en cada `npm test` y en GitHub Actions; los límites están en `tests/presupuesto.json`.

| Medida | Límite | Hoy (2026.12.14) |
|---|---|---|
| HTML entregado | 1300 KB | 991 KB |
| HTML servido con gzip | 600 KB | 493 KB |
| JS que se analiza al abrir | 850 KB | 735 KB |
| Arranque escritorio (mediana de 3) | 150 ms | ≈ 50 ms |
| Arranque móvil (CPU ×4) | 450 ms | ≈ 155 ms |
| jsPDF / GifTool cargados al abrir | 0 | 0 |
| Errores JS al abrir | 0 | 0 |
| Fallos graves de accesibilidad (axe, 48 estados) | 0 | 0 |

## Reglas para crecer sin pasarse
1. **Lo pesado que no hace falta al abrir va comprimido** y se descomprime al usarlo:
   librerías con `{{gz:vendor/…}}` + `vendor('id')`; ejemplos (salvo el 1.º) → `ejListos()`; contenido del catálogo → `catItems()`.
2. **Nada caro en el arranque**: tablas, expresiones regulares en masa o cálculos, la primera vez que se usen (ej.: `phr()` del idioma).
3. **Texto de un archivo nunca a `innerHTML` sin pasar por `txtSeguro()`/`esc()`** (`addPages` ya sanea nombres, unidades, metadatos y ajustes).
4. **Nombres globales únicos**: `build.js` falla si dos módulos de `src/js/` declaran arriba el mismo nombre.
5. Subir un límite es una decisión: se cambia `presupuesto.json` en un commit propio que diga por qué.

## Medir a mano (opcional)
Lighthouse con el HTML servido con gzip (como lo sirven Apps Script o GitHub Pages): móvil 84 · accesibilidad 100 · buenas prácticas 100 · SEO 100; escritorio 100 en todo.
