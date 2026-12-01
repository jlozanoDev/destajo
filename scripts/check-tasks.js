'use strict';
// Headless regression checks for the task screen: the task list, the detail
// modal of subtareas, the copy flows and the extended task metadata.
// Run with: npm run check:tasks   (node + assert, no test framework).
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { createHarness } = require('./test-support/renderer-stub');

const checks = [];
const check = (name, fn) => checks.push({ name, fn });
const tick = () => new Promise((resolve) => setImmediate(resolve));
const settle = async () => {
  for (let i = 0; i < 8; i++) await tick();
};

const TASK_ID = 't-20261128120000-abcd';
const ARCHIVED_TASK_ID = 't-20261129120000-abce';

function makeTask(overrides) {
  return Object.assign(
    {
      id: TASK_ID,
      title: 'Tarea de ejemplo',
      state: 'active',
      description: 'Revisar los cambios de la IA',
      priority: 'high',
      dueDate: '2026-12-31',
      assignee: 'Ana',
      labels: ['frontend', 'revision'],
      notes: 'Copiar pendientes al terminar',
      incidenceCount: 3,
      doneIncidenceCount: 1,
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-30T12:00:00.000Z',
    },
    overrides || {}
  );
}

function makeIncidence(overrides) {
  return Object.assign(
    {
      id: 'i-20261128130000-aaaa',
      taskId: TASK_ID,
      title: 'Arreglo pendiente',
      details: 'Detalle del arreglo',
      code: 'const a = 1;',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T13:00:00.000Z',
      updatedAt: '2026-11-28T13:03:00.000Z',
    },
    overrides || {}
  );
}

// El stub guarda el texto en `_text` y los hijos aparte, asi que el texto de
// un nodo se recorre a mano.
function textOf(node) {
  if (!node) return '';
  let text = node._text || '';
  for (const child of node.children || []) text += ' ' + textOf(child);
  return text.replace(/\s+/g, ' ').trim();
}

function clickEvent(target) {
  return {
    preventDefault: () => {},
    stopPropagation: () => {},
    target: target || null,
  };
}

function createTaskHarness(overrides) {
  const tasks = [
    makeTask(),
    makeTask({
      id: ARCHIVED_TASK_ID,
      title: 'Tarea archivada',
      state: 'archived',
      priority: 'low',
      labels: [],
      assignee: '',
      incidenceCount: 2,
      doneIncidenceCount: 2,
    }),
  ];
  const incidences = [
    makeIncidence(),
    makeIncidence({
      id: 'i-20261128130001-aaab',
      title: 'Arreglo hecho',
      done: true,
      updatedAt: '2026-11-28T13:02:00.000Z',
    }),
    makeIncidence({
      id: 'i-20261128130002-aaac',
      title: 'Arreglo pendiente 2',
      updatedAt: '2026-11-28T13:01:00.000Z',
    }),
  ];

  const apiResults = Object.assign(
    {
      listTasks: {
        ok: true,
        items: tasks.map((item) => Object.assign({}, item)),
      },
      listTaskIncidences: (taskId) => ({
        ok: true,
        items: incidences
          .filter((item) => item.taskId === taskId)
          .map((item) => Object.assign({}, item)),
      }),
      updateTask: (id, changes) => {
        const task = tasks.find((item) => item.id === id);
        return {
          ok: true,
          item: Object.assign({}, task, changes),
        };
      },
      updateTaskIncidence: (id, changes) => {
        const incidence = incidences.find(
          (item) => item.id === String(id).split('/')[1]
        );
        if (incidence) Object.assign(incidence, changes);
        return { ok: true, item: Object.assign({}, incidence || {}) };
      },
      createTask: {
        ok: true,
        item: makeTask({
          id: 't-20261201120000-abcf',
          title: 'Tarea nueva',
          incidenceCount: 0,
          doneIncidenceCount: 0,
        }),
      },
      deleteTask: { ok: true },
      writeClipboard: true,
    },
    overrides || {}
  );

  return createHarness({ apiResults });
}

async function openTaskScreen(harness) {
  harness.el('tasksBtn').dispatch('click', clickEvent());
  await settle();
}

async function openTaskDetail(harness) {
  const card = harness.el('taskList').children[0];
  const open = card.children[0];
  open.dispatch('click', clickEvent(open));
  await settle();
}

check('S1 el HTML de tareas no repite IDs y declara los dos dialogos', () => {
  const html = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'index.html'),
    'utf8'
  );
  const ids = Array.from(html.matchAll(/id="([^"]+)"/g)).map((match) => match[1]);
  const seen = new Set();
  const duplicates = [];
  for (const id of ids) {
    if (seen.has(id)) duplicates.push(id);
    seen.add(id);
  }
  assert.deepStrictEqual(
    duplicates,
    [],
    'no puede haber IDs repetidos: getElementById solo encuentra el primero'
  );
  assert.ok(
    /id="taskList"[\s\S]{0,300}role="list"/.test(html),
    'la lista de tareas debe declarar rol list'
  );
  assert.ok(
    /id="taskDetailModal"[\s\S]{0,300}role="dialog"/.test(html),
    'el detalle de la tarea debe ser un dialogo'
  );
  assert.ok(
    /id="taskDetailModal"[\s\S]{0,300}aria-modal="true"/.test(html),
    'el detalle de la tarea debe ser modal'
  );
});

check('S2 la lista muestra estado, progreso y metadatos de cada tarea', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);

  assert.strictEqual(h.isHidden('tasksModal'), false, 'debe abrirse la pantalla');
  const cards = h.el('taskList').children;
  assert.strictEqual(cards.length, 1, 'solo se listan las tareas activas');
  const open = cards[0].children[0];
  const text = textOf(open);
  assert.ok(text.includes('Tarea de ejemplo'), 'la tarjeta muestra el titulo');
  assert.ok(text.includes('En progreso'), 'la tarjeta muestra el estado');
  assert.ok(text.includes('1/3 completadas'), 'la tarjeta muestra el progreso');
  assert.ok(text.includes('Prioridad Alta'), 'la tarjeta muestra la prioridad');
  assert.ok(text.includes('Vence'), 'la tarjeta muestra la fecha limite');
  assert.ok(
    String(open.getAttribute('aria-label') || '').includes('Tarea de ejemplo'),
    'la tarjeta se anuncia con su titulo'
  );
});

check('S3 al abrir una tarea se muestra su modal de subtareas', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);
  await openTaskDetail(h);

  assert.strictEqual(
    h.isHidden('taskDetailModal'),
    false,
    'la modal de detalle debe abrirse'
  );
  assert.strictEqual(
    h.el('taskDetailTitle').textContent,
    'Tarea de ejemplo',
    'el titulo de la modal es el nombre de la tarea'
  );
  assert.ok(
    textOf(h.el('taskDetailBadges')).includes('En progreso'),
    'la modal muestra el estado de la tarea'
  );
  assert.strictEqual(
    h.el('taskIncidenceList').children.length,
    3,
    'se listan todas las subtareas'
  );
  assert.ok(
    textOf(h.el('taskIncidenceList')).includes('Arreglo pendiente'),
    'las subtareas muestran su titulo'
  );
});

check('S4 marcar una subtarea la tacha al instante y actualiza el progreso', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);
  await openTaskDetail(h);

  const card = h.el('taskIncidenceList').children[0];
  const checkbox = card.children[0];
  assert.strictEqual(checkbox.type, 'checkbox', 'la subtarea tiene checkbox');
  checkbox.checked = true;
  checkbox.dispatch('change', clickEvent(checkbox));
  assert.ok(
    card.className.includes('done'),
    'el tachado aparece sin esperar al disco'
  );

  await settle();
  const update = h.calls
    .filter((call) => call.name === 'updateTaskIncidence')
    .pop();
  assert.ok(update, 'se guarda el estado de la subtarea');
  assert.strictEqual(update.args[1].done, true, 'se guarda como realizada');
  assert.ok(
    textOf(h.el('taskIncidencesCount')).includes('1 pendientes'),
    'el contador de pendientes se actualiza'
  );
  assert.ok(
    textOf(h.el('taskList').children[0].children[0]).includes('2/3 completadas'),
    'el progreso de la lista se actualiza'
  );
});

check('S5 la modal de detalle se cierra con X, con ESC y con el backdrop', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);

  await openTaskDetail(h);
  h.el('taskDetailCloseBtn').dispatch('click', clickEvent());
  await settle();
  assert.strictEqual(
    h.isHidden('taskDetailModal'),
    true,
    'la X cierra el detalle'
  );

  await openTaskDetail(h);
  await h.document.dispatch('keydown', {
    key: 'Escape',
    preventDefault: () => {},
  });
  await settle();
  assert.strictEqual(
    h.isHidden('taskDetailModal'),
    true,
    'ESC cierra el detalle'
  );
  assert.strictEqual(
    h.isHidden('tasksModal'),
    false,
    'ESC no cierra la pantalla de tareas completa'
  );

  await openTaskDetail(h);
  const overlay = h.el('taskDetailModal');
  overlay.dispatch('click', clickEvent(overlay));
  await settle();
  assert.strictEqual(
    h.isHidden('taskDetailModal'),
    true,
    'el click en el backdrop cierra el detalle'
  );
});

check('S6 copiar arreglos funciona desde la tarjeta y desde el detalle', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);

  const card = h.el('taskList').children[0];
  const copyBtn = card.children[1];
  copyBtn.dispatch('click', clickEvent(copyBtn));
  await settle();

  let copy = h.calls.filter((call) => call.name === 'writeClipboard').pop();
  assert.ok(copy, 'la tarjeta copia al portapapeles');
  assert.ok(
    String(copy.args[0]).includes('## Arreglo pendiente'),
    'el markdown incluye los arreglos de la tarea'
  );
  assert.ok(
    String(copy.args[0]).includes('```'),
    'el markdown incluye el fragmento de codigo'
  );
  assert.ok(
    h.el('taskListMessage').textContent.includes('copiados'),
    'se informa en la lista'
  );

  await openTaskDetail(h);
  h.el('taskCopyIncidencesBtn').dispatch('click', clickEvent());
  await settle();
  copy = h.calls.filter((call) => call.name === 'writeClipboard').pop();
  assert.ok(copy, 'el detalle copia al portapapeles');
  assert.ok(
    h.el('taskMessage').textContent.includes('copiados'),
    'se informa en el detalle'
  );
});

check('S7 guardar guarda titulo y metadatos extendidos sin perder el progreso', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);
  await openTaskDetail(h);

  h.el('taskTitleInput').value = 'Tarea renombrada';
  h.el('taskDescriptionInput').value = 'Nueva descripcion';
  h.el('taskPrioritySelect').value = 'low';
  h.el('taskDueDateInput').value = '2026-12-15';
  h.el('taskAssigneeInput').value = 'Luis';
  h.el('taskLabelsInput').value = 'ia, revision';
  h.el('taskNotesInput').value = 'Nota nueva';
  h.el('taskSaveBtn').dispatch('click', clickEvent());
  await settle();

  const update = h.calls.filter((call) => call.name === 'updateTask').pop();
  assert.ok(update, 'se guarda la tarea');
  // El renderer corre en otro realm (vm), asi que se comparan campo a campo.
  const changes = update.args[1];
  assert.strictEqual(changes.title, 'Tarea renombrada');
  assert.strictEqual(changes.description, 'Nueva descripcion');
  assert.strictEqual(changes.priority, 'low');
  assert.strictEqual(changes.dueDate, '2026-12-15');
  assert.strictEqual(changes.assignee, 'Luis');
  assert.strictEqual(changes.notes, 'Nota nueva');
  assert.deepStrictEqual(
    Array.from(changes.labels),
    ['ia', 'revision'],
    'las etiquetas se guardan como lista'
  );
  assert.strictEqual(
    h.el('taskDetailTitle').textContent,
    'Tarea renombrada',
    'el titulo de la modal se actualiza'
  );
  assert.ok(
    textOf(h.el('taskList').children[0].children[0]).includes('1/3 completadas'),
    'el progreso sobrevive al guardado'
  );
});

check('S8 nueva tarea se crea desde el formulario en linea', async () => {
  const h = createTaskHarness();
  await openTaskScreen(h);

  h.el('taskNewBtn').dispatch('click', clickEvent());
  await settle();
  assert.strictEqual(
    h.isHidden('taskNewForm'),
    false,
    'se muestra el formulario de nueva tarea'
  );
  h.el('taskNewTitleInput').value = 'Tarea nueva';
  h.el('taskNewConfirmBtn').dispatch('click', clickEvent());
  await settle();

  const create = h.calls.filter((call) => call.name === 'createTask').pop();
  assert.ok(create, 'se crea la tarea');
  assert.strictEqual(create.args[0].title, 'Tarea nueva');
  assert.strictEqual(
    h.isHidden('taskNewForm'),
    true,
    'el formulario se cierra tras crear'
  );
});

(async () => {
  let failed = 0;
  for (const c of checks) {
    try {
      await c.fn();
      console.log('  ok  - ' + c.name);
    } catch (err) {
      failed += 1;
      console.log('  FAIL- ' + c.name + ' :: ' + (err && err.message));
    }
  }
  console.log(
    `TASK SCREEN CHECKS: ${checks.length - failed}/${checks.length} passed`
  );
  process.exitCode = failed ? 1 : 0;
})().catch((err) => {
  console.error('CHECK FALLA:', err && err.stack);
  process.exitCode = 1;
});
