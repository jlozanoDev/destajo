# desTajo — Rediseño página de inicio: Dashboard

Objetivo: rediseñar la página de inicio como dashboard con dos columnas: columna 1 = menciones de Jira (alto completo); columna 2 = fila con tareas (arriba) y bugs (abajo).
Rama: `feature/dashboard-inicio` (worktree: `../destajo-worktrees/dashboard-inicio`)
Base: `main` limpio; cambios sin commitear en `main` (`index.html`, `styles.css`) se dejan en `main`, no se llevan al worktree.
Estrategia de entrega: `ask-on-risk`
Runner de pruebas: `npm run test:unit` y `npm test`

## Specs

S1. "las menciones de jira" — Columna 1 del dashboard muestra las menciones/notificaciones de Jira (tarjetas existentes de notificaciones), con pestañas "Todas", "No leídas", "Leídas", ordenadas de más reciente a más antigua.
S2. "bugs pendientes e crear" — Columna 2, fila inferior: panel de bugs del buzón de incidencias con filtro "Pendientes" y permite crear uno nuevo abriendo el modal de captura existente.
S3. "tareas con arreglos pendientes" — Columna 2, fila superior: panel de tareas activas con arreglos pendientes; abrir detalle reusa el modal de tarea existente.

## Tasks

T1: Explorar estado actual de index.html, renderer.js y los modales de bugs/tareas — inline [done]
T2: Crear worktree y rama feature/dashboard-inicio — inline [done] [commit 431c375 base, rama creada; d709f22 dashboard implementado]
T3: Diseño/layout del dashboard (2 columnas) en index.html + styles.css — inline [done]
T4: Conectar panel de menciones de Jira con datos existentes — inline [done] (renderMentions en renderer.js)
T5: Panel de bugs pendientes + crear (abre modal existente) — inline [done] (renderDashboardBugs + openBugsModal)
T6: Panel de tareas con arreglos pendientes (abre modal existente) — inline [done] (renderDashboardTasks + openTaskModal)
T7: Pruebas unitarias/funcionales del dashboard — inline [partial] (test:integration 77/77 OK; test:unit 2 fallos preexistentes en config-use-cases hotkeys, no relacionados)
T8: Build (`npm run build`) y typecheck (`npm run typecheck`) — inline [pending] (typecheck tiene error preexistente en config-use-cases.js no relacionado; build no ejecutado aún)

## Log

L1: [02-Dec-2026] Usuario: "Crea un nuevo work tree para rediseñar la pagina de inicio. Hacerlo un dashboard, donde se verá por un lado las menciones de jira, por otro bugs pendientes e crear, y tareas con arreglos pendientes. Preguntame si tienes dudas. Crea un odd"
L2: [02-Dec-2026] Decisiones del usuario:
- El documento ODD debe vivir en la rama de trabajo (no en main).
- Layout: 2 columnas. Columna 1 = menciones (alto completo); columna 2 = fila con tareas (arriba) y bugs (abajo).
- Se mantienen los modales existentes de bugs y tareas como detalle al hacer clic.
- Menciones de Jira: pestañas con todas (no solo no leídas).
- "Crear bug" abre el modal de captura existente.

L3: [02-Dec-2026] Implementación completada (T3-T6):
- src/renderer/index.html: se reemplaza #cards por #dashboard con 2 columnas (col1=menciones, col2=tareas arriba + bugs abajo), tabs Todas/No leidas/Leidas, botón "Crear incidencia".
- src/renderer/styles.css: reglas .dashboard, .dashboard-panel, .dashboard-panel-header, .dashboard-col-1/2, .mentions-list, .dashboard-tasks, .dashboard-bugs, .btn-sm.
- src/renderer/renderer.js: state.mentionFilter; renderDashboard(), renderMentions(), renderDashboardTasks(), renderDashboardBugs(); renderCards() redirigido a renderDashboard(); event listeners de tabs de menciones y botón crear bug (abre openBugsModal).
- Se mantienen los modales existentes de bugs y tareas para detalle al clic.
- node_modules instalado en el worktree para pruebas (no se commitea).

L4: [02-Dec-2026] Commit d709f22 en feature/dashboard-inicio: "feat(ui): redisenar pagina de inicio como dashboard" (4 archivos, +484/-28).

Tarea T8 pendiente: `npm run build` no ejecutado aún (pendiente de decisión del usuario para publicar).

Decisiones confirmadas, sin preguntas abiertas pendientes.
