# Progreso — Distribuidora JK

Sitio estático en HTML, CSS y JavaScript moderno (**ES6+**), sin frameworks ni backend por ahora. Preparado para abrir en local, publicar en Cloudflare Pages (`User-page/index.html` como entrada) y escalar por fases hacia una aplicación web completa.

## Estándar técnico y reglas para agentes

- **JavaScript moderno (ES6+):** Usar `const` y `let` en lugar de `var` (evitar `var` en código nuevo o al refactorizar). Preferir funciones limpias y código legible para facilitar el mantenimiento y el aprendizaje a largo plazo.
- **Convención de idioma:**
  - Nombres de carpetas, archivos, clases, IDs, variables y claves de objetos en **inglés**.
  - Textos visibles al cliente e interfaz en **español**.
- **Moneda:** `$` (USD).
- **Alcance actual:** Sin frameworks, sin bundler, sin APIs ni backend real. No inventar endpoints ni dependencias externas innecesarias.
- **Estructura del repositorio (`PROYECTO-NUEVO/`):**
  - `User-page/` → Catálogo público (`assets/`, `css/`, `js/`, `index.html`).
  - `Admin-page/` → Prototipo de panel administrativo local (crear, editar, pausar, vista previa de imagen y exportar `products.js`).
  - `PROGRESO.md` → Fuente de verdad y relevo entre editores/agentes.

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

- **Último editor / modelo:** Antigravity (`Gemini Hydrogen (Medium)`) — 2026-12-21.
- **Archivos tocados:** `User-page/index.html`, `User-page/css/styles.css`, `User-page/js/app.js`, `User-page/js/products.js` (clasificación y comentarios delimitadores `Inicio / Fin` por bloques para revisión manual, sin cambiar lógica ni datos), `PROGRESO.md`.
- **Resultado del testeo:**
  - `node --check User-page/js/products.js` → exit `0` (OK).
  - `node --check User-page/js/app.js` → exit `0` (OK).
  - Verificación de `var` en ambos JS → `0` coincidencias.
- **Qué quedó listo:**
  - Todo el código de `User-page/` (`index.html`, `styles.css`, `app.js`, `products.js`) quedó clasificado y comentado por bloques claros (`Inicio` / `Fin`) conservando intactos el catálogo, el carrito, la cartera temporal `.jk-wallet-*` con su crédito MIT de Uiverse.io, el footer y `Admin-page/`.
- **Qué sigue pendiente:**
  - Revisión manual en navegador (`Go Live`) del header, catálogo, carrito y cartera temporal `#payment-methods-test`.
  - Prototipo funcional de `Admin-page/` (CRUD local, vista previa de imagen, borrador en `localStorage`, exportar/copiar `products.js`).
  - Reemplazar logo oficial y fotos reales en `User-page/assets/`.
- **Siguiente editor:** Cualquier agente (Antigravity, Cursor, VS Code, OpenCode).
- **Siguiente paso exacto:**
  1. Tras tu revisión manual en `User-page/`, decidir qué ajustar o eliminar del bloque temporal `#payment-methods-test`, y luego construir `Admin-page/`.

### Historial de avance

- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Auditoría completa de `User-page/` (0 errores, 0 `var`, 0 colisiones) y clasificación con comentarios delimitadores `Inicio / Fin` en `User-page/index.html`, `User-page/css/styles.css`, `User-page/js/app.js` y `User-page/js/products.js` sin alterar lógica ni datos. Validado con `node --check` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se delimitó el header con comentarios y slot para menú futuro en `User-page/index.html` y `User-page/css/styles.css`, devolviendo en PC la marca a la izquierda y `Pedido` a la derecha con `.is-compact` de mayor presencia (`min-height: 68px`) y transición `cubic-bezier(0.22, 1, 0.36, 1)` sin salto seco, manteniendo el layout apilado limpio en `<= 720px` y `<= 480px`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se refactorizó el header a 2 filas limpias (`.header-main` centrado + `.order-bar` debajo sin redes arriba, scroll fluido en móvil sin `backdrop-filter` en `<= 720px`), se agregaron íconos SVG al footer y se convirtió la cartera temporal `.jk-wallet-*` a puro clic/tap (sin `:hover` ni `mouseenter`) con abanico amplio y media queries completos (`720px` y `480px`) en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`. Validado con `node --check` (exit `0`).
- **2026-12-21 — Antigravity (`Gemini Hydrogen (Medium)`):** Se implementó el bloque temporal de prueba `"Métodos de pago (prueba)"` (cartera interactiva `.jk-wallet-*` con crédito Uiverse.io `byllzz`, paleta `:root`, datos ficticios de Pago Móvil, Transferencia y Binance, marcador `[data-wallet-balance]` y soporte escritorio/móvil) en `User-page/index.html`, `User-page/css/styles.css` y `User-page/js/app.js`. Validado con `node --check` (exit `0`).
- **2026-12-20 — Antigravity (`Gemini Hydrogen (Medium)`):** Se mejoró el header de `User-page` (tamaño y legibilidad inicial, comportamiento compacto al hacer scroll con `.site-header.is-compact` + `setupCompactHeader()` y diseño en 1 fila en móvil) en `User-page/css/styles.css` y `User-page/js/app.js`, verificando `https://wa.me/584144051681` en el header. Validado con `node --check` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se agregó campo numérico editable `.qty-input` (`[data-qty]`) en `renderCart`, `setQty(id, rawValue)` y listeners `change`/`keydown` en `User-page/js/app.js`, más estilos `.qty-input` en `User-page/css/styles.css`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se eliminó el tope numérico de `stock` en `sanitizeCart`, `addToCart` y `changeQty` dentro de `User-page/js/app.js` para permitir cantidades altas (100+) en productos `made_to_order` y `daily_batch`, manteniendo `isOrderable(p)`, `wholesalePrice` y `localStorage`. Validado con `node --check` en `products.js` y `app.js` (exit `0`).
- **2026-12-19 — Antigravity (`Gemini Hydrogen (Medium)`):** Se auditó `User-page/js/products.js` (confirmando `savory-pinchos` con `stock: 0` y sin `var`) y se migraron las 34 declaraciones `var` de `User-page/js/app.js` a `const` (32) y `let` (2). Validado con `node --check` en ambos archivos (exit `0`).
- **Previo — Cursor (`Grok 4.7`):** Se completó Fase 1.5 en `User-page/js/products.js` y `User-page/js/app.js`.
