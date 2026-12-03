# Auditoría · Analyzer Scope para concurso de apps (2026-12-03)

Objetivo: **≥ 8/10** y que el crecimiento no lo tire abajo. Rúbrica de 10 criterios habituales en premios de apps
(jurado técnico + usuario). Nota propia, con evidencia medida; no es la nota de un jurado.

## Resultado

| # | Criterio | Antes (2026.12.13) | Después (2026.12.14) | Evidencia |
|---|---|---|---|---|
| 1 | Innovación / concepto | 9 | 9 | Diagnosis por skills sobre la señal, «Ver en la señal», método Ortu (debímetro, inyectores) |
| 2 | Funcionalidad | 9 | 9 | 10 pestañas, 8 canales, PDF con hallazgos, catálogo, sin internet |
| 3 | Diseño visual | 8,5 | 8,5 | Portada con demo en vivo, tema claro/oscuro, una sola letra; + icono de pestaña |
| 4 | Experiencia de uso | 7,5 | 8,5 | Guía de 3 pasos ya no se queda en «Abre tu captura» tras cargar una |
| 5 | Accesibilidad | 7 | 9,5 | Lighthouse 95 → **100**; axe: 6 tipos de fallo grave → **0 en 48 estados** (ES/EN, claro/oscuro, móvil/escritorio, menús, pestañas) |
| 6 | Rendimiento | 5 | 8,5 | 1,9 MB → **1,0 MB**; arranque JS 260 → **50 ms**; Lighthouse móvil (gzip) 63 → **84**, escritorio 99 → **100** |
| 7 | Fiabilidad / pruebas | 8 | 9 | 229 → **232** comprobaciones + presupuesto, todo en CI |
| 8 | Seguridad y privacidad | 6 | 8,5 | **XSS cerrado**: un CSV con `<img onerror>` en la cabecera ejecutaba código 38 veces; ahora 0 (prueba fija). Todo se procesa en local |
| 9 | Escalabilidad del crecimiento | 5,5 | 8,5 | Carga diferida de lo pesado, presupuesto automático, `build.js` bloquea nombres globales repetidos |
| 10 | Documentación | 8 | 8,5 | README, CHANGELOG, `docs/PRESUPUESTO.md`, esta auditoría |
| | **Media** | **7,4** | **8,8** | |

## Hallazgos y arreglos

| Hallazgo | Impacto | Arreglo |
|---|---|---|
| jsPDF (364 KB), GifTool, 4 ejemplos y catálogo se analizaban al abrir | Móvil: FCP 10 s sin gzip, TBT 1,3 s | `{{gz:…}}` en `build.js` + `vendor()`, `ejListos()`, `catItems()` (`00-empaquetado.js`) |
| ~1000 expresiones regulares del diccionario EN compiladas al abrir, aunque la app esté en español | 190 ms de arranque | `phr()` bajo demanda + filtro `includes` antes de cada sustitución |
| Logo de 696×240 px incrustado dos veces | 54 KB y aviso de proporción | Logo 400×138 una vez; la portada copia su `src` |
| XSS por nombre/unidad de canal o nombre de archivo en las lecturas (`#rd`) | Ejecutar código al abrir un CSV ajeno | `txtSeguro()` en `addPages` (nombres, unidades, metadatos, ajustes) |
| Contraste del idioma activo (3,7:1), ámbar del tema claro (3,6:1) | WCAG AA | `#1f6fb5` y `#8f5500` |
| Controles con solo `title`, `select` sin nombre, diálogo sin nombre, sin `h1` en móvil, `main` desplazable sin foco | Lectores de pantalla | `45-accesibilidad.js`, `aria-label` traducible en `applyStatic`, `aria-labelledby`, `h1` oculto visualmente, `tabindex` |
| Guía de primer uso parada en el paso 1 tras cargar una captura | Confunde en la primera visita | Avanza sola al paso 2 |
| Sin icono de pestaña | 404 en consola (buenas prácticas) | SVG en `data:` |

## Lo que queda (no bloquea el 8)
- **PWA instalable** (manifest + service worker): un único HTML no puede registrar un service worker; haría falta servirlo desde un sitio propio.
- **Rendimiento móvil por encima de 90**: el límite ya es el tamaño (493 KB con gzip, sobre todo jsPDF y ejemplos comprimidos). Siguiente paso posible: minificar `src/js` al construir.
- ~~Botón «Abrir archivos…» recortado en móvil~~: hecho (en ≤ 420 px queda solo el icono, con su nombre accesible).

## Cómo se midió
- Lighthouse 13 (móvil y escritorio), HTML servido con gzip como en producción.
- axe-core 4 en Playwright: portada, señal cargada, 4 grupos de herramientas, menú y 9 pestañas × ES/EN × claro/oscuro × 1366/390 px.
- Perfil de CPU del arranque (CDP) y `tests/presupuesto.js`.
