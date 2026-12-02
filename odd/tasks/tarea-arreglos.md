# Feature: tarea-arreglos

Objective: implementar los arreglos del flujo de captura de tareas y arreglos de la ventana de tarea: atajo Ctrl+Alt+T funcional desde ventana minimizada, pegado automático del texto seleccionado del portapapeles en el fragmento de código, selector de tipo de fragmento con resaltado de sintaxis, y nueva modal independiente para "nuevo arreglo" con información de la tarea padre.

Branch: feature/tarea-arreglos
Delivery strategy: ask-on-risk (default)
Test runner: npm run test:unit, npm run test:integration, npm run check:tasks

## Specs

S1: "Si tengo la aplicación minimizada y pulso sobre crtl+alt+t no me levanta la modal para añadir una tarea y no pregunta sobre que tarea vamos a añadir un arreglo nuevo. El flujo sería, si tengo alguna te permite buscar por el titulo y seleccionar o añadir una nueva tarea. Una vez tengamos la tarea ya añadimos un nuevo arreglo"
  - Scope: al pulsar Ctrl+Alt+T con la app minimizada, la ventana principal debe restaurarse/enfocarse y abrirse la modal de tareas (selector de tarea + crear nueva). Una vez seleccionada/creada una tarea, se añade un nuevo arreglo a esa tarea.
  - Acceptance criteria: (a) al pulsar el atajo con mainWindow minimizada, la ventana se restaura y enfoca; (b) se abre la modal de tareas; (c) el usuario puede buscar por título y seleccionar una tarea existente o crear una nueva; (d) al tener una tarea seleccionada se puede añadir un arreglo nuevo vinculado a ella.
  - Applicable checks: node --check, npm run typecheck, npm run check:tasks, prueba manual del atajo desde app minimizada.

S2: "Si estoy por ejemplo en visual studio code, en slack traza y tengo seleccionado un texto, directamente se tendría que pegar en el fragmeto de codigo del error o refactorizacion."
  - Scope: al abrir la captura de arreglo (ventana de tarea o modal de tarea), si el portapapeles tiene texto, ese texto se pega automáticamente en el campo de fragmento de código.
  - Acceptance criteria: (a) existe canal IPC para leer texto del portapapeles; (b) al abrir el flujo de nuevo arreglo se lee el portapapeles y, si tiene contenido, se rellena el campo de código; (c) no sobrescribe si el usuario ya escribió algo en ese campo.
  - Applicable checks: node --check, npm run typecheck, npm run test:unit, prueba manual copiando texto y abriendo el flujo.

S3: "en fragmento de codigo, que permita elegir entre texto plano, traza, php, js, etc. y le añada colores al framento de código segun el tipo y la sintaxis"
  - Scope: el campo de fragmento de código del arreglo permite elegir un tipo (texto plano, traza, PHP, JS, etc.) y aplica colores de sintaxis según el tipo elegido.
  - Acceptance criteria: (a) existe selector de tipo de código junto al campo de fragmento; (b) se persiste el tipo con la incidencia; (c) el resaltado aplica colores según el tipo y la sintaxis; (d) los tipos mínimos son: texto plano, traza, PHP, JS.
  - Applicable checks: node --check, npm run typecheck, npm run test:unit, prueba manual cambiando de tipo y viendo colores.

S4: "Dentro de la modal de tarea cuando le damos a nuevo arreglo, debería ser una nueva modal, con info de la tarea padre."
  - Scope: al pulsar "+ Nuevo arreglo" dentro de la modal de tarea, se abre una nueva modal independiente (no un formulario inline) que muestra información de la tarea padre (al menos id y título) y contiene los campos del arreglo.
  - Acceptance criteria: (a) existe modal independiente para nuevo arreglo; (b) muestra id y título de la tarea padre; (c) al guardar se cierra la modal de arreglo y vuelve al detalle de la tarea o cierra ambas; (d) el arreglo queda vinculado a la tarea padre.
  - Applicable checks: node --check, npm run typecheck, npm run check:tasks, prueba manual abriendo modal de tarea y dando a nuevo arreglo.

## Tasks

T1: Arreglo 1 — atajo Ctrl+Alt+T restaura ventana minimizada y abre ventana de captura de tarea (S1) — inline — done (commit abd215b)
T2: Arreglo 2 — canal IPC leer portapapeles y pegar texto en fragmento de código al abrir flujo (S2) — inline — done (commit fd06f99)
T3: Arreglo 3 — selector de tipo de código con resaltado de sintaxis (texto plano, traza, PHP, JS) (S3) — inline — done
  T3a: contrato + dominio + use-case (codeType) — done (fd06a14)
  T3b: UI ventana de captura (select + logica + CSS) — done (001cf3f)
  T3c: UI modal de tarea principal (select + logica) — done (a4e8e3d)
  T3d: resaltado de sintaxis aplicado — done (e5df99f, be80a18)
T4: Arreglo 4 — nueva modal independiente para "nuevo arreglo" con info de tarea padre (S4) — inline — done
  T4a: HTML del modal (index.html) — done (0d9f254)
  T4b: JS abrir/cerrar/guardar + imágenes (renderer.js) — done (0d9f254)
  T4c: CSS del modal (styles.css) — done (5d070b1)
T5: Verificación cruzada — node --check (pasado en 6 archivos JS), typecheck y check:tasks pendientes (requieren node_modules no instalado en el worktree), prueba manual pendiente — inline — in progress

## Log

L1: crea un  nuevo worktree, para varios arreglos de la tarea.

L2: Te pongo todos los arreglos a realizar.
1) Si tengo la aplicación minimizada y pulso sobre crtl+alt+t no me levanta la modal para añadir una tarea y no pregunta sobre que tarea vamos a añadir un arreglo nuevo. El flujo sería, si tengo alguna te permite buscar por el titulo y seleccionar o añadir una nueva tarea. Una vez tengamos la tarea ya añadimos un nuevo arreglo
2) Si estoy por ejemplo en visual studio code, en slack traza y tengo seleccionado un texto, directamente se tendría que pegar en el fragmeto de codigo del error o refactorizacion.
3) en fragmento de codigo, que permita elegir entre texto plano, traza, php, js, etc. y le añada colores al framento de código segun el tipo y la sintaxis
4) Dentro de la modal de tarea cuando le damos a nuevo arreglo, debería ser una nueva modal, con info de la tarea padre.

L3: Usuario pide ODD detallado de todo e implementar por fases. Se crea feature document odd/tasks/tarea-arreglos.md con S1-S4 y T1-T5. Pendiente de confirmación para iniciar la fase 1 (T1, S1).

L4: Fase 1 (T1, S1) completada. src/main/index.js: el handler de Ctrl+Alt+T ahora restaura mainWindow si está minimizada, la muestra y la enfoca, y luego abre showTaskCaptureWindow(). Commit abd215b. node --check pasado.

L5: Fase 2 (T2, S2) completada. Canal IPC clipboard:readText expuesto en preloads de ventana principal y task-capture. task-capture.js lee el portapapeles en bindTask() y rellena els.code si está vacío. Commit fd06f99. node --check pasado en ambos JS modificados.

L6: Fase 3 (T3, S3) completada. codeType en contrato, dominio y use-case (fd06a14). Select de tipo en ventana de captura y modal principal (001cf3f, a4e8e3d). Resaltado de sintaxis con preview en ambas ventanas (e5df99f, be80a18). Modulos: src/renderer/code-highlight.js.

Pendiente: T4 (S4) nueva modal independiente para nuevo arreglo con info de tarea padre. T5 verificación cruzada.
