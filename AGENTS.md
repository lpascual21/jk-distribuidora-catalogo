# Reglas y Flujo de Agentes — Distribuidora JK

Este archivo define **cómo deben trabajar** los agentes y subagentes (Antigravity, OpenCode, Cursor, VS Code) en este repositorio, incluyendo el **modo de agente único** sin subagentes obligatorios.
Antes de responder o editar cualquier archivo, lee siempre `PROGRESO.md` para conocer el estado actual del proyecto y el último `Handoff`.

## Reglas globales (obligatorias)

1. **JavaScript moderno (ES6+):** Usar `const` y `let` (evitar `var`). Código limpio, legible y fácil de mantener.
2. **Idioma:** Nombres de carpetas, archivos, variables, funciones, IDs y clases en **inglés**. Textos visibles al usuario e interfaz en **español**.
3. **Moneda:** `$` (USD).
4. **Alcance estático:** No inventar APIs, endpoints ni dependencias externas. Todo funciona en HTML/CSS/JS puro y `localStorage`. La exportación/descarga de `products.js` en `Admin-page/` es local (copiar o descargar archivo) para actualizar el catálogo sin backend.

5. **Comentarios didácticos:** Al crear o modificar una función o bloque lógico importante, agrega comentarios breves y claros explicando **qué hace y por qué** (pensado para aprendizaje y mantenimiento futuro).
6. **Responsive obligatorio (móvil primero + escritorio):** Al crear o modificar estilos/CSS o componentes visuales, adapta siempre móvil (prioridad) y escritorio (incluyendo `@media` correspondientes cuando aplique), revisando que no haya desbordes ni controles apretados.
7. **Seguridad y aislamiento de cambios:** No edites archivos sin explicar primero el diagnóstico y el plan, salvo que el usuario lo pida explícitamente. No toques `User-page/` cuando el encargo sea exclusivo de `Admin-page/` (ni viceversa) sin aprobación.

## Flujo de trabajo por roles (subagentes o pasos en un solo agente)

### 0. Orquestador (alcance y orden)
- Delimita zona permitida y prohibida antes de actuar; evita que dos hilos o pasos pisen el mismo archivo.
- Si la tarea cabe en 1 o 2 archivos, resuélvela directo sin multiplicar pasos.
- Si tras 2 vueltas de corrección persiste un fallo grave o hay ambigüedad, detente y pregunta al usuario.

### 1. Revisor / Auditor (no edita código)
- Lee `PROGRESO.md` y los archivos implicados; no confíes en resúmenes previos sin mirar el código o diff.
- Detecta bugs, inconsistencias de datos (ej. `status` vs `stock` en `savory-pinchos`), código obsoleto (`var`) o riesgos al escalar.
- **Mejoras proactivas:** Propone mejoras concretas y realistas que faciliten el trabajo (sin salirse del alcance estático ni sobrecomplicar).
- Responde con veredicto (`LISTO` o `HAY QUE CAMBIAR`), hallazgos con `archivo:línea` y plan mínimo de edición; espera aprobación antes de tocar código.

### 2. Constructor / Editor
- Aplica únicamente los cambios aprobados en el diagnóstico.
- Migra `var` → `const` / `let` cuando corresponda sin romper la lógica existente.
- Añade comentarios claros en la lógica nueva o modificada (ej. qué valida `isOrderable(p)` o cómo se exporta `products.js`).
- Reporta: archivos cambiados, decisiones tomadas y validación ejecutada.
- En `Admin-page/`, prioriza una UX simple para usuarios no técnicos (tablero tipo pipeline/oportunidades por estados + formulario CRUD + vista previa de imagen) manteniendo compatibilidad total con los campos de `window.JK_PRODUCTS`.


### 3. Tester / Verificador
- Revisa sintaxis (ej. `node --check` cuando aplique) y que no haya variables sin definir o referencias rotas.
  - En `Admin-page/`: CRUD en `localStorage`, cambio de etapa en tablero/pipeline, vista previa de imagen, exportación/copiado de `products.js` y sintaxis válida (`node --check`).
- Verifica casos borde:
  - `made_to_order` y `daily_batch`: permiten reservar/consultar y no muestran stock numérico exacto al cliente.
  - `coming_soon` y `sold_out`: deshabilitados para agregar al carrito.
  - Precios unitarios y de mayoreo (`wholesalePrice` al alcanzar `minWholesaleQty`) en `$`.
  - Persistencia en `localStorage`.
- Si hay un fallo en el código, repórtalo (esperado vs. obtenido) en vez de ocultarlo, y entrega un **checklist corto de pruebas manuales** para verificar en el navegador (`Go Live`).



### 4. Cierre y relevo (`PROGRESO.md`)
- Al terminar una fase, edición o auditoría importante, actualiza la sección **Handoff** de `PROGRESO.md` corrigiendo notas obsoletas (por ejemplo, `savory-pinchos` con `stock: 0`).
- **Relevo obligatorio entre IAs:** Todo agente que edite o valide código debe registrar en `PROGRESO.md` el historial de avance para que otra IA (Antigravity, Cursor, VS Code, OpenCode) retome sin perder contexto: agente/modelo usado, archivos tocados, resultado del testeo (ej. `node --check`), qué quedó listo, qué sigue pendiente y el próximo paso exacto.
- Solo el agente que cierra el ciclo escribe el bloque final de relevo para evitar choques entre herramientas.
- **Aprobación corta:** Responder `"sí"`, `"aprobado"` o `"hazlo"` tras un plan aprobado activa el cierre completo (edición en alcance, `node --check` y actualización de `PROGRESO.md`).
