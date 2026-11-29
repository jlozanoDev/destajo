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

## Log

L1: Quiero hacer una modificación, la parte de las incidencias. Hasta ahora era solo para registrar incidencias que nos encontramos al desarrollar una feature. Bien, ahora esto mismo se puede utilizar cuando estamos desarrollando esa feature y la ia modifica archivos, hay que realizar ajustes, yo voy revisando los ficheros y necesito apuntar lo que veo para cuando se termine de desarrollar se modifique esos puntos. Con lo cual estará vinculado a una tarea, y pueden ser multiples. Preguntame dudas que te surjan. Todo surge cuando hacemos el atajo rapido. Y estas mini refactorizaciones o arreglos se podrá marcar o desmarcar como realizados.

L2: Diseño acordado con el usuario: (1) nueva carpeta `userData/tasks/` aparte de `userData/bugs/`; (2) checkbox `done` independiente por incidencia de tarea; (3) ventana de captura parecida pero diferente a la de bug. Dos atajos: el actual de bugs y uno nuevo de tareas. Las tareas se pueden archivar.
L3: Implementado T1-T7 inline (dominio, repositorio, use cases, IPC, contratos, preloads, segundo atajo en main.js, config con taskHotkey). T8 y T9 delegados en paralelo (captura de tarea y lista de tareas en ventana principal). T10: tests unitarios y de integración para tareas. T11: input de atajo de tareas en Settings (Configuracion -> Captura rapida) con captura de combinacion de teclas, por defecto Control+Alt+K. Todo verificado: node --check, typecheck, 258 tests, check scripts legacy (45/45 bugs, todos los demas verdes), build y pack.

## Key Learnings

1. The bug inbox stores one folder per bug under `userData/bugs/<id>/` with `nota.json` and images; the same layout will be reused for tasks under `userData/tasks/<taskId>/`.
2. `BugNote` states are `new` | `created` | `archived`; task states will be `active` | `archived`; task-incidences add a `done` boolean.
3. The shortcut port (`ElectronShortcutPort`) registers one global accelerator with `onActivate`; a second shortcut needs a second port instance and a distinct accelerator config key.
4. `showCaptureWindow()` is the handler bound to the bug shortcut; a parallel `showTaskCaptureWindow()` will be needed for the task shortcut.
5. The capture window preload (`src/preload/capture.ts`) exposes `CaptureApi` over `bugs:*` channels; a task capture preload will expose `tasks:*` channels.
