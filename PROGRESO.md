# Progreso — Distribuidora JK

Sitio estático en HTML, CSS y JavaScript moderno (**ES6+**), sin frameworks ni backend por ahora. Preparado para abrir en local, publicar en Cloudflare Pages (`User-page/index.html` como entrada) y escalar por fases hacia una aplicación web completa.

## Estándar técnico y reglas para agentes

- **JavaScript moderno (ES6+):** Usar `const` y `let` en lugar de `var` (evitar `var` en código nuevo o al refactorizar). Preferir funciones limpias y código legible para facilitar el mantenimiento y el aprendizaje a largo plazo.
- **Convención de idioma:**
  - Nombres de carpetas, archivos, clases, IDs, variables y claves de objetos en **inglés**.
  - Textos visibles al cliente e interfaz en **español**.
- **Moneda:** `$` (USD).
- **Alcance actual:** Sin frameworks, sin bundler, sin APIs ni backend real. No inventar endpoints ni dependencias externas innecesarias.
- **Estructura del repositorio (`jk-distribuidora-catalogo/`):**
  - `User-page/` → Catálogo público (`assets/`, `css/`, `js/`, `index.html`).
  - `Admin-page/` → Prototipo de panel administrativo local (crear, editar, pausar, vista previa de imagen y exportar `products.js`).
  - `PROGRESO.md` → Fuente de verdad y relevo entre editores/agentes.
  - **Flujo de trabajo por roles:** Todo cambio relevante empieza en modo Revisor / Auditor (diagnóstico y plan sin editar), espera aprobación explícita ("Aprobado"), pasa a Constructor / Editor + Tester / Verificador (`node --check` y `0` `var`) y cierra actualizando `Handoff` e `Historial de avance`.
- **Aislamiento de módulos:** Mientras se construye `Admin-page/`, no modificar `User-page/` ni `User-page/js/products.js` salvo instrucción explícita.
- **UX de `Admin-page/`:** Interfaz simple para usuarios no técnicos con vista tipo tablero/pipeline por etapas/estados (p. ej., Borrador, Activo, Lote del día, Agotado), CRUD, vista previa de imagen y exportación limpia a `products.js` mediante `localStorage`.


## Qué hay construido (Fase 1 + Fase 1.5)

- **Portada y marca:** Encabezado, eslogan *Fabricamos sabores para compartir* y espacio de logo provisional (`User-page/assets/logo.svg`).
- **Redes y contacto:** `instagramUrl` unificada en `https://www.instagram.com/jkalimentos.ve/` y `whatsappUrl` en `window.JK_CONFIG` (aún con número placeholder).
- **Filtros de catálogo:** **Todos**, **Postres**, **Dulces**, **Pasapalos**.
- **Tarjetas de producto:** Foto (`<img class="product-img">` → `User-page/assets/`), nombre, categoría, precio unitario en `$`, hint de mayoreo y estado de disponibilidad.
- **Sistema de estados (`status`) implementado en `User-page/js/products.js`:**
  - `made_to_order` → "Disponible bajo pedido" + botón **"Reservar / Consultar"**
  - `daily_batch` → "Cupos del día" + botón **"Reservar / Consultar"**
  - `coming_soon` → "Próximamente" (deshabilitado para carrito)
  - `sold_out` → "Agotado" (deshabilitado para carrito)
- **Lógica de carrito (`User-page/js/app.js`):**
  - Valida disponibilidad con `isOrderable(p)` en `addToCart` y `changeQty`.
  - Oculta el contador numérico exacto de stock al cliente en la tarjeta pública.
  - Aplica `wholesalePrice` al alcanzar `minWholesaleQty`, calcula el total en `$` y persiste el carrito en `localStorage`.
  - El botón “Abrir WhatsApp” solo abre el chat; **no** arma ni envía el mensaje del pedido todavía.
- **Campos por producto en `window.JK_PRODUCTS`:** `id`, `name`, `category`, `unitPrice`, `wholesalePrice`, `minWholesaleQty`, `stock`, `status`, `description`, `image`.

## Decisiones de diseño

- Paleta negro / carbón, dorado, rojo y crema.
- Tipografía de sistema (`Georgia` en títulos, `Segoe UI` en cuerpo); sin CDNs ni fuentes externas.
- Fotos de producto: colocar JPG/PNG en `User-page/assets/` con el nombre indicado en cada `image` de `User-page/js/products.js`.

## Cómo probar en local

1. Abre `User-page/index.html` con **Go Live** (VS Code / Cursor), **o** sirve la carpeta `User-page`:
   - Python: `python -m http.server 8080` → `http://localhost:8080`
2. Prueba filtros, estados (`made_to_order`, `daily_batch`, `coming_soon`, `sold_out`), mayoreo al subir cantidad, límites de cupos y el panel lateral de pedido.

## Publicación en Cloudflare Pages / Netlify

- Origen: `User-page/`.
- Build: ninguno (sitio estático).
- Destino / output: `/` (raíz). Entrada: `index.html`.

## Limitación del stock sin backend

El inventario vive en `User-page/js/products.js` y se descuenta **solo en esta pestaña** respecto al carrito. No hay servidor: dos clientes pueden reservar las mismas unidades; recargar restaura el stock del archivo (el carrito puede reaparecer desde `localStorage`); borrar datos del navegador borra el pedido. El stock no es fuente de verdad hasta que exista un backend.

## Pendientes y hoja de ruta (evolución futura)

- **Corto plazo (Fase 1.5 — Auditoría y Admin):**
  - ~~Auditar y migrar `var` → `const` / `let` (ES6+) en `User-page/js/products.js` y `User-page/js/app.js`.~~ *(Completado: `products.js` sin `var`; 34 declaraciones `var` migradas a `const`/`let` en `app.js`).*
  - ~~Revisar inconsistencia de datos: `savory-pinchos` tiene `status: "coming_soon"` pero conserva `stock: 7` (alinear a `0` si aplica).~~ *(Verificado: `savory-pinchos` ya tiene `stock: 0` en `User-page/js/products.js`).*
  - Construir prototipo funcional de `Admin-page/` (formulario CRUD, vista previa de imagen local + ruta manual `assets/...`, tabla de productos, borrador en `localStorage`, copiar y descargar `products.js`).
  - Reemplazar logo oficial, fotos reales en `User-page/assets/` y número real de WhatsApp en `window.JK_CONFIG`.
- **Mediano plazo (Fase 2 — Pedidos y UX):**
  - Armado automático de mensaje de pedido prellenado para WhatsApp.
  - Mejoras de accesibilidad, rendimiento y modularización (ES Modules si crece el código).
- **Largo plazo (Fase 3 — Escalabilidad / Backend):**
  - Base de datos real, API REST, autenticación para `Admin-page/`, stock compartido en tiempo real y pasarela/registro de pedidos.

## Handoff (Relevo entre editores / agentes)

- **Último editor / modelo:** Antigravity (`Gemini Hydrogen (Medium)`) — 2026-12-31.
- **Archivos tocados:** `Admin-page/index.html`, `Admin-page/css/styles.css`, `Admin-page/js/admin.js` (pulido visual del modal sin scroll horizontal, columna `"Lote del día"` en una línea, y botones `"Descargar catálogo"` / `"Copiar catálogo"`), `PROGRESO.md`. (`User-page/` y `User-page/js/products.js` intactos).
- **Resultado del testeo:**
  - `node --check Admin-page/js/admin.js` → exit `0` (OK).
  - Verificación de `var` en `Admin-page/js/admin.js` → `0` coincidencias.
  - `git status -s` → `User-page/` sin modificaciones.
- **Qué quedó listo:**
  - Modal CRUD en `Admin-page/css/styles.css` sin scroll horizontal (`overflow-x: hidden`, `min-width: 0` en contenedores grid y `overflow-wrap: anywhere` en hints), más ancho en escritorio (`min(100% - 2rem, 740px)`) y espaciado compacto para leer completo `"Etapa en el catálogo"`.
  - Tercera columna del tablero renombrada a `"Lote del día"` (manteniendo `daily_batch`) para alinear las 4 columnas horizontalmente.
  - Botones principales renombrados a **`Descargar catálogo`** y **`Copiar catálogo`** (descargando `products.js`) con guía de 3 pasos actualizada para usuario no técnico.
- **Qué sigue pendiente:**
  - Prueba manual en navegador (`Go Live`) de `Admin-page/index.html` y `User-page/index.html`.
  - Reemplazar logo oficial, agregar fotos reales en `User-page/assets/` y confirmar número final de WhatsApp en `window.JK_CONFIG`.
- **Siguiente editor:** Cualquier agente (Antigravity, Cursor, VS Code, OpenCode).
- **Siguiente paso exacto:**
  1. Verificar en navegador (`Go Live`) el modal de edición, la alineación del tablero de 4 columnas y los botones de exportación en `Admin-page/index.html`.

### Historial de avance

- **2026-12-31 — Antigravity (`Gemini Hydrogen (Medium)`):** Pulido visual en `Admin-page/` (`Admin-page/index.html`, `Admin-page/css/styles.css`, `Admin-page/js/admin.js`): se eliminó el scroll horizontal del modal (`overflow-x: hidden`, `min-width: 0`), se amplió a `740px` en escritorio con padding compacto; se acortó la 3.ª columna a `"Lote del día"` (conservando `daily_batch`); y se renombraron los botones a `"Descargar catálogo"` y `"Copiar catálogo"` manteniendo `products.js` como archivo descargado. Validado con `node --check` (exit `0`), `0` `var` y `User-page/` intacta.

- **2026-12-31 — Antigravity (`Gemini Hydrogen (XHigh)`):** Se creó la estructura inicial de `Admin-page/` (`Admin-page/index.html`, `Admin-page/css/styles.css`, `Admin-page/js/admin.js`) en ES6+ (`0` `var`), diseño responsive móvil-primero + escritorio y paleta JK, sin modificar `User-page/` ni `User-page/js/products.js`. Incluye tablero pipeline de 4 etapas (selector rápido + *drag & drop*), vista tabla, filtros/buscador, formulario CRUD con vista previa de imagen local/ruta manual, confirmaciones modales, borrador en `localStorage` y exportador local (copiar/descargar `products.js` conservando `window.JK_CONFIG`). Validado con `node --check` (exit `0`), `41/41` IDs DOM verificados y smoke test VM de exportación exitosa.

- **2026-12-31 — Antigravity (`Gemini Helium (High)`):** Segunda pasada de auditoría y corrección sobre `#payment-methods-test` en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`: se movió `flex-wrap: wrap` a `.jk-wallet-card-bottom` global y se quitó `flex-shrink: 0` en `.jk-wallet-number-wrap` (con `overflow-wrap: anywhere`) para evitar overflow en escritorio/`<= 720px`; se centró `.jk-wallet::after`; se actualizó `"Total Balance"` / `"Tasa BCV"` a `"Total del pedido"` / `"Monto referencial en USD"`; se agregó `aria-hidden="true"` a asteriscos decorativos y sincronización de `aria-hidden` + `visibility` en `[data-wallet-balance]`; se cachearon `totalUnits()` y `totalAmount()` en `renderCart()`; se estableció `"Selecciona una tarjeta"` en `#jk-wallet-detail` al deseleccionar/cerrar; y se alinearon comentarios `Inicio/Fin`. Validado con `node --check` (exit `0`), `0` `var` y `products.js` sin cambios.

- **2026-12-31 — Antigravity (`Gemini Hydrogen (Medium)`):** Se auditó y optimizó `#payment-methods-test` en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`: se quitó "temporal" del subtítulo, se corrigió ARIA (sin botones anidados, `aria-expanded` en `.jk-wallet-pocket`, `aria-pressed` en tarjetas, `:focus-visible`), se evitó el cierre al hacer clic en `#jk-wallet-detail`, se ajustó responsive (`720px`/`480px`) y `prefers-reduced-motion`, y se sincronizó `[data-wallet-balance]` con `formatPrice(totalAmount())` en `renderCart()`. Validado con `node --check` (exit `0`) y `0` `var`.

- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Auditoría completa de `User-page/` (0 errores, 0 `var`, 0 colisiones) y clasificación con comentarios delimitadores `Inicio / Fin` en `User-page/index.html`, `User-page/css/styles.css`, `User-page/js/app.js` y `User-page/js/products.js` sin alterar lógica ni datos. Validado con `node --check` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se delimitó el header con comentarios y slot para menú futuro en `User-page/index.html` y `User-page/css/styles.css`, devolviendo en PC la marca a la izquierda y `Pedido` a la derecha con `.is-compact` de mayor presencia (`min-height: 68px`) y transición `cubic-bezier(0.22, 1, 0.36, 1)` sin salto seco, manteniendo el layout apilado limpio en `<= 720px` y `<= 480px`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se refactorizó el header a 2 filas limpias (`.header-main` centrado + `.order-bar` debajo sin redes arriba, scroll fluido en móvil sin `backdrop-filter` en `<= 720px`), se agregaron íconos SVG al footer y se convirtió la cartera temporal `.jk-wallet-*` a puro clic/tap (sin `:hover` ni `mouseenter`) con abanico amplio y media queries completos (`720px` y `480px`) en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`. Validado con `node --check` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se implementó el bloque temporal de prueba `"Métodos de pago (prueba)"` (cartera interactiva `.jk-wallet-*` con crédito Uiverse.io `byllzz`, paleta `:root`, datos ficticios de Pago Móvil, Transferencia y Binance, marcador `[data-wallet-balance]` y soporte escritorio/móvil) en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`. Validado con `node --check` (exit `0`).
- **2026-12-20 — Antigravity (`Gemini Hydrogen (Medium)`):** Se mejoró el header de `User-page` (tamaño y legibilidad inicial, comportamiento compacto al hacer scroll con `.site-header.is-compact` + `setupCompactHeader()` y diseño en 1 fila en móvil) en `User-page/css/styles.css` y `User-page/js/app.js`, verificando `https://wa.me/584144051681` en el header. Validado con `node --check` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se agregó campo numérico editable `.qty-input` (`[data-qty]`) en `renderCart`, `setQty(id, rawValue)` y listeners `change`/`keydown` en `User-page/js/app.js`, más estilos `.qty-input` en `User-page/css/styles.css`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se eliminó el tope numérico de `stock` en `sanitizeCart`, `addToCart` y `changeQty` dentro de `User-page/js/app.js` para permitir cantidades altas (100+) en productos `made_to_order` y `daily_batch`, manteniendo `isOrderable(p)`, `wholesalePrice` y `localStorage`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se auditó `User-page/js/products.js` (confirmando `savory-pinchos` con `stock: 0` y sin `var`) y se migraron las 34 declaraciones `var` de `User-page/js/app.js` a `const` (32) y `let` (2). Validado con `node --check` en ambos archivos (exit `0`).
- **Previo — Cursor (`Grok 4.7`):** Se completó Fase 1.5 en `User-page/js/products.js` y `User-page/js/app.js`.
