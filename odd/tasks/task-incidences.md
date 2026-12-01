# Feature: incidencias de tarea (atajo rápido 2)

Objective: Add a second global shortcut that opens a capture window tied to a task. Each task lives in its own folder under `userData/tasks/` (separate from the bug inbox at `userData/bugs/`). A task can hold many task-incidences (mini refactors/fixes), each with a `done` checkbox to mark it as done/not done. Tasks themselves can be archived.

Branch: `feature/task-incidences`

Delivery strategy: ask-on-risk (default)

Test runner: `npm run test:unit` and `npm run test:integration` plus legacy `npm run check:*` scripts.

## Specs

S1: A second global shortcut (task shortcut) opens a task capture window. The existing bug shortcut is untouched.
  - Acceptance: pressing the task shortcut from any app opens the task capture window; pressing the bug shortcut still opens the bug capture window.

S2: When the task shortcut fires, the user is asked for a task: existing tasks are listed; if none matches, a new one is created. The chosen task is bound to the capture.
  - Acceptance: a selector shows existing tasks and a "create new" option; selecting or creating binds the capture to that task.

S3: The task capture window is similar to the bug capture window but visually/behaviourally distinct (different title, no Jira/GitHub issue-key focus). It captures title, details, links and images for a task-incidence.
  - Acceptance: the window title differs from "Capturar incidencia"; saving creates a task-incidence linked to the bound task.

S4: A task-incidence has a `done` checkbox (boolean, independent of any state). It can be toggled done/not done.
  - Acceptance: each task-incidence row shows a checkbox; toggling persists `done` and reflects in the list.

S5: Tasks can be archived. Archived tasks are hidden from default lists but can be restored.
  - Acceptance: an archive action flips task state to 'archived'; a restore action flips it back to 'active'.

S6: The main window lists tasks and their task-incidences (pending/done), filterable by task.
  - Acceptance: opening the task list shows tasks; selecting one shows its incidences with done checkboxes.

S7: Existing bug inbox behavior is unchanged (no regression on `bugs:*` channels, shortcut, capture, list, update, delete).

S8: `node --check` passes for every touched JS file; `npm run typecheck` green; applicable `npm run test:*` and `npm run check:*` scripts pass.

S9: The task list is the main view of the task screen. Every item shows the task title, a visual status (pendiente, en progreso, completada), the progress of its subtasks (e.g. "3/5 completadas") and relevant metadata (prioridad, fecha límite). Hovering raises the row, and the list is fully usable with keyboard and screen readers (visible focus, ARIA roles).
  - Acceptance: the list renders one card per task with title, status badge, progress bar and metadata; the card is focusable and announces its title; hover changes the background and elevation.

S10: Clicking a task opens a centred modal with the subtasks of that task, animated with fade-in and scale-up. The modal title is exactly the task name, with the largest typography of the screen. The subtasks list has interactive checkboxes that toggle instantly with a strikethrough, and the modal includes an extended information section (descripción, etiquetas, responsables, fechas, notas).
  - Acceptance: the detail modal opens over the list with the task name as heading; toggling a checkbox marks the row immediately; description, priority, due date, assignee, labels and notes are shown and editable.

S11: The detail modal closes with a visible "X" in the top-right corner, by clicking the backdrop, by pressing ESC, and with a secondary "Cerrar" button.
  - Acceptance: each of those four actions hides the detail modal and leaves the task list open.

S12: The change is a modification of the existing task feature: the shortcut, the storage layout, the copy flows, the capture window and the bug inbox keep working exactly as before.
  - Acceptance: `npm run check:bugs`, `npm run check:settings`, `npm run check:renderer`, the unit and integration suites, typecheck, build and pack stay green; `npm run check:tasks` covers the new task screen.

## Tasks

T1: Domain entity `Task` + `TaskIncidence` (ids, states, done flag, normalize functions) — inline — S1,S2,S3,S4 — commit pending
T2: `JsonTaskRepository` (folders `userData/tasks/<taskId>/`, incidences subfolders, images) — inline — S2,S3,S4,S5 — commit pending
T3: Use cases `ListTasks`, `CreateTask`, `UpdateTask` (archive/restore), `DeleteTask` — inline — S2,S5 — commit pending
T4: Use cases `ListTaskIncidences`, `CreateTaskIncidence`, `UpdateTaskIncidence` (toggle done), `DeleteTaskIncidence` + image ports — inline — S3,S4 — commit pending
T5: IPC channels `tasks:*` and `tasks:incidences:*` + contract types (Task, TaskIncidence, TaskChanges, TaskIncidenceChanges) — inline — S2,S3,S4,S5 — commit pending
T6: Preload + DesTajoApi/CaptureApi methods for tasks and task-incidences — inline — S2,S3,S4 — commit pending
T7: Second global shortcut (taskHotkey) registered in main, opening task capture window; bug shortcut untouched — inline — S1,S7 — commit pending
T8: Task capture window (distinct title/style) bound to a task; task selector (existing/new) before capture — delegated writer (parallel unit with T9) — S1,S2,S3 — commit pending
T9: Main window task list UI (tasks + incidences, done checkbox, archive/restore, filter) — delegated writer (parallel unit with T8) — S5,S6 — commit pending
T10: Focused unit + integration tests for tasks and task-incidences — inline — S2,S3,S4,S5 — commit pending
T11: Legacy check scripts green; typecheck; build; pack — inline — S8 — commit pending
T12: Task metadata in the model (descripción, prioridad, fecha límite, responsable, etiquetas, notas) + progress counters in `listTasks` — inline — S9,S10 — commit pending
T13: Task list redesign (cards with status, progress bar, metadata, hover, keyboard and ARIA) — inline — S9 — commit pending
T14: Task detail modal (heading with the task name, extended info form, subtareas with instant checkbox feedback, X / backdrop / ESC / Cerrar) — inline — S10,S11 — commit pending
T15: `npm run check:tasks` regression script for the task screen + docs — inline — S12 — commit pending

## Log

L1: Quiero hacer una modificación, la parte de las incidencias. Hasta ahora era solo para registrar incidencias que nos encontramos al desarrollar una feature. Bien, ahora esto mismo se puede utilizar cuando estamos desarrollando esa feature y la ia modifica archivos, hay que realizar ajustes, yo voy revisando los ficheros y necesito apuntar lo que veo para cuando se termine de desarrollar se modifique esos puntos. Con lo cual estará vinculado a una tarea, y pueden ser multiples. Preguntame dudas que te surjan. Todo surge cuando hacemos el atajo rapido. Y estas mini refactorizaciones o arreglos se podrá marcar o desmarcar como realizados.

L2: Diseño acordado con el usuario: (1) nueva carpeta `userData/tasks/` aparte de `userData/bugs/`; (2) checkbox `done` independiente por incidencia de tarea; (3) ventana de captura parecida pero diferente a la de bug. Dos atajos: el actual de bugs y uno nuevo de tareas. Las tareas se pueden archivar.
L3: Implementado T1-T7 inline (dominio, repositorio, use cases, IPC, contratos, preloads, segundo atajo en main.js, config con taskHotkey). T8 y T9 delegados en paralelo (captura de tarea y lista de tareas en ventana principal). T10: tests unitarios y de integración para tareas. T11: input de atajo de tareas en Settings (Configuracion -> Captura rapida) con captura de combinacion de teclas, por defecto Control+Alt+K. Todo verificado: node --check, typecheck, 258 tests, check scripts legacy (45/45 bugs, todos los demas verdes), build y pack.

L4: Peticion del usuario: "No me gusta como esta quedando, Actúa como un diseñador UX/UI experto y un desarrollador Frontend senior. Necesito que diseñes e implementes la interfaz para una sección de gestión de tareas" con una vista principal escaneable (titulo, estado pendiente/en progreso/completada, progreso "3/5 completadas", prioridad y fecha limite, hover, foco visible, roles ARIA) y una vista de detalle en modal centrada (fade-in + scale-up, titulo = nombre de la tarea, checkboxes con tachado instantaneo, seccion de informacion extendida, cierre con X / backdrop / ESC / boton Cerrar). aclaracion: "es modificacion de lo que ya hay de las tareas".

L5: Rediseño implementado (T12-T14): la pantalla de tareas pasa a ser un listado de tarjetas (`.task-card`) con estado derivado del progreso de las subtareas, barra de progreso, prioridad, fecha limite, responsable y etiquetas; al abrir una tarea se superpone `#taskDetailModal` con el nombre de la tarea como titulo, formulario de informacion extendida, lista de arreglos con checkbox de feedback inmediato y las cuatro vias de cierre. El boton "Copiar arreglos" del detalle estaba roto: se pasaba el evento de click como `taskIdOverride`; ahora se llama con `() => copyTaskIncidences()`. "Nueva tarea" ya no usa `prompt()` sino un formulario en linea.

L6: T15: nuevo `npm run check:tasks` (8 comprobaciones sobre el renderer real con el stub DOM): IDs unicos en el HTML, tarjeta con estado/progreso/metadatos, apertura del detalle, checkbox con tachado inmediato y progreso actualizado, cierre por X / ESC / backdrop, copiar desde la tarjeta y desde el detalle, guardado de metadatos sin perder el progreso, alta de tarea. Verificacion final: node --check, typecheck, 260 tests, check:tasks 8/8, check:renderer 27/27, check:bugs 45/45, check:settings 7/7, build y pack.

## Key Learnings

1. The bug inbox stores one folder per bug under `userData/bugs/<id>/` with `nota.json` and images; the same layout will be reused for tasks under `userData/tasks/<taskId>/`.
2. `BugNote` states are `new` | `created` | `archived`; task states will be `active` | `archived`; task-incidences add a `done` boolean.
3. The shortcut port (`ElectronShortcutPort`) registers one global accelerator with `onActivate`; a second shortcut needs a second port instance and a distinct accelerator config key.
4. `showCaptureWindow()` is the handler bound to the bug shortcut; a parallel `showTaskCaptureWindow()` will be needed for the task shortcut.
5. The capture window preload (`src/preload/capture.ts`) exposes `CaptureApi` over `bugs:*` channels; a task capture preload will expose `tasks:*` channels.
