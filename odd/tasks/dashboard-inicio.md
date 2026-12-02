# desTajo — Rediseño página de inicio: Dashboard

Objetivo: rediseñar la página de inicio como dashboard con dos columnas: columna 1 = menciones de Jira (alto completo); columna 2 = fila con tareas (arriba) y bugs (abajo).
Rama: `feature/dashboard-inicio` (directorio principal, rama checkout desde `origin/feature/dashboard-inicio`)
Base: `main` limpio
Estrategia de entrega: `ask-on-risk`
Runner de pruebas: `npm run test:unit` y `npm test`

## Specs

S1. "las menciones de jira" — Columna 1 del dashboard muestra las menciones/notificaciones de Jira (tarjetas existentes de notificaciones), con pestañas "Todas", "No leídas", "Leídas", ordenadas de más reciente a más antigua.
S2. "bugs pendientes e crear" — Columna 2, fila inferior: panel de bugs del buzón de incidencias con filtro "Pendientes" y permite crear uno nuevo abriendo el modal de captura existente.
S3. "tareas con arreglos pendientes" — Columna 2, fila superior: panel de tareas activas con arreglos pendientes; abrir detalle reusa el modal de tarea existente.

## Tasks

T1: Explorar estado actual de index.html, renderer.js y los modales de bugs/tareas — inline [done]
T2: Crear rama feature/dashboard-inicio — inline [done] [commit 431c375 base, rama creada]
T3: Diseño/layout del dashboard (2 columnas) en index.html + styles.css — inline [done]
T4: Conectar panel de menciones de Jira con datos existentes — inline [done] (renderMentions en renderer.js)
T5: Panel de bugs pendientes + crear (abre modal existente) — inline [done] (renderDashboardBugs + openBugsModal)
T6: Panel de tareas con arreglos pendientes (abre modal existente) — inline [done] (renderDashboardTasks + openTaskModal)
T7: Pruebas unitarias/funcionales del dashboard — inline [done] (test:unit 183/183, test:integration 77/77)
T8: Build (`npm run build`) y typecheck (`npm run typecheck`) — inline [done] (ambos pasan)
T9: Ventana maximizada al 100% al arrancar — inline [done] (maximized: ya estaba en main/index.js)
T10: Select2 buscable (tipo select2) en todos los 5 selects del proyecto — inline [done] (taskPrioritySelect, taskIncidenceCodeTypeInput, taskNewIncidenceCodeTypeInput, taskSelect, codeTypeInput)
T11: Botón "Nueva tarea" en el panel de tareas del dashboard — inline [done] (abre openTaskModal)

## Log

L1: [02-Dec-2026] Usuario: "Crea un nuevo work tree para rediseñar la pagina de inicio. Hacerlo un dashboard, donde se verá por un lado las menciones de jira, por otro bugs pendientes e crear, y tareas con arreglos pendientes. Preguntame si tienes dudas. Crea un odd"
L2: [02-Dec-2026] Decisiones del usuario:
- El documento ODD debe vivir en la rama de trabajo (no en main).
- Layout: 2 columnas. Columna 1 = menciones (alto completo); columna 2 = fila con tareas (arriba) y bugs (abajo).
- Se mantienen los modales existentes de bugs y tareas como detalle al hacer clic.
- Menciones de Jira: pestañas con todas (no solo no leídas).
- "Crear bug" abre el modal de captura existente.

L3: [02-Dec-2026] Implementación inicial (T3-T6):
- src/renderer/index.html: se reemplaza #cards por #dashboard con 2 columnas (col1=menciones, col2=tareas arriba + bugs abajo), tabs Todas/No leidas/Leidas, botón "Crear incidencia".
- src/renderer/styles.css: reglas .dashboard, .dashboard-panel, .dashboard-panel-header, .dashboard-col-1/2, .mentions-list, .dashboard-tasks, .dashboard-bugs, .btn-sm.
- src/renderer/renderer.js: state.mentionFilter; renderDashboard(), renderMentions(), renderDashboardTasks(), renderDashboardBugs(); renderCards() redirigido a renderDashboard(); event listeners de tabs de menciones y botón crear bug (abre openBugsModal).
- Se mantienen los modales existentes de bugs y tareas para detalle al clic.

L4: [02-Dec-2026] Commit d709f22 en feature/dashboard-inicio: "feat(ui): redisenar pagina de inicio como dashboard" (4 archivos, +484/-28).

L5: [02-Dec-2026] Corrección crítica: showNotConfigured() referenciaba els.emptyState y els.cards (eliminados en el rediseño), lo que lanzaba error de JS y rompía toda la app. Se reescribió showNotConfigured() para usar els.mentionsEmpty y els.mentionsList, y se agregó renderDashboard() tras showNotConfigured() en init() para que los paneles de bugs y tareas se rendericen incluso sin configuración de Jira. Commit 3006998: "fix(ui): corregir render del dashboard sin configuracion de Jira".

L6: [02-Dec-2026] Ajuste de márgenes del dashboard: gap entre columnas 32px, gap entre tareas/bugs 32px, padding interno de paneles 16px, gap entre items 16px. Commit 0300feb: "style(ui): aumentar separacion interna y entre paneles del dashboard".

L7: [02-Dec-2026] Select2 buscable en todos los selects + botón Nueva tarea:
- src/renderer/index.html: envuelve los 3 selects en .ds-select2-wrapper con .ds-select2 (input readonly + flecha + desplegable de opciones), agrega botón "Nueva tarea" al header del panel de tareas.
- src/renderer/task-capture/index.html: envuelve taskSelect y codeTypeInput en .ds-select2-wrapper.
- src/renderer/styles.css: .ds-select2 con estilo de botón primario (fondo verde var(--primary)), .ds-select2-options desplegable, .ds-select2-option con hover/selected, soporte tema claro/oscuro.
- src/renderer/renderer.js: setupSelect2(wrapper) para wiring de abrir/cerrar/filtrar/seleccionar, ensureSelect2GlobalListener() para cerrar al hacer clic fuera, llamado en init() para todos los .ds-select2-wrapper.
- Commit 0a54ea1: "feat(ui): select2 buscable en todos los selects y boton Nueva tarea".

Tarea T8 completada: typecheck, test:unit, test:integration y npm run build pasan. Rama subida a origin/feature/dashboard-inicio.

Decisiones confirmadas, sin preguntas abiertas pendientes.
