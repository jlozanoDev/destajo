const MAX_IMAGES = 20;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_LINKS = 10;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const CREATE_TASK_VALUE = '__create_task__';

import { highlightCode } from '../code-highlight.js';

const els = {
  taskSelect: document.getElementById('taskSelect'),
  newTaskPanel: document.getElementById('newTaskPanel'),
  newTaskTitle: document.getElementById('newTaskTitle'),
  createTaskBtn: document.getElementById('createTaskBtn'),
  capturePanel: document.getElementById('capturePanel'),
  incidencesPanel: document.getElementById('incidencesPanel'),
  incidenceList: document.getElementById('incidenceList'),
  emptyIncidences: document.getElementById('emptyIncidences'),
  title: document.getElementById('titleInput'),
  titleError: document.getElementById('titleError'),
  details: document.getElementById('detailsInput'),
  link: document.getElementById('linkInput'),
  addLinkBtn: document.getElementById('addLinkBtn'),
  linkChips: document.getElementById('linkChips'),
  linkError: document.getElementById('linkError'),
  code: document.getElementById('codeInput'),
  codeTypeInput: document.getElementById('codeTypeInput'),
  codePreview: document.getElementById('codePreview'),
  dropZone: document.getElementById('dropZone'),
  imageStrip: document.getElementById('imageStrip'),
  dropHint: document.getElementById('dropHint'),
  imageInput: document.getElementById('imageInput'),
  imageError: document.getElementById('imageError'),
  status: document.getElementById('statusText'),
  saveBtn: document.getElementById('saveBtn'),
  closeBtn: document.getElementById('closeBtn'),
  footerCloseBtn: document.getElementById('footerCloseBtn'),
};

const state = {
  taskId: '',
  links: [],
  images: [],
  code: '',
  codeType: 'plain',
  saving: false,
  loadingTasks: false,
};

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme || 'light';
}

async function applyStoredTheme() {
  try {
    const config = await window.api.getConfig();
    applyTheme((config && config.theme) || 'light');
  } catch (err) {
    applyTheme('light');
  }
}

function setStatus(text, isError = false) {
  els.status.textContent = text || '';
  els.status.classList.toggle('error', Boolean(isError));
}

function showError(element, text) {
  element.textContent = text || '';
  element.classList.toggle('hidden', !text);
}

function classifyLink(url) {
  const text = String(url || '').trim();
  if (!/^https?:\/\//i.test(text)) return { url: text, kind: 'otro' };
  if (/\.slack\.com\/archives\//i.test(text)) return { url: text, kind: 'slack' };
  if (/\/browse\/[A-Za-z][A-Za-z0-9_]*-\d+/i.test(text)) return { url: text, kind: 'jira' };
  return { url: text, kind: 'web' };
}

function pushLink(rawUrl) {
  const text = String(rawUrl || '').trim();
  if (!text) return false;
  if (state.links.some((link) => link.url === text)) {
    showError(els.linkError, 'Ese enlace ya está añadido.');
    return false;
  }
  if (state.links.length >= MAX_LINKS) {
    showError(els.linkError, `Puedes añadir un máximo de ${MAX_LINKS} enlaces.`);
    return false;
  }
  state.links.push(classifyLink(text));
  showError(els.linkError, '');
  renderLinks();
  return true;
}

function renderLinks() {
  els.linkChips.textContent = '';
  for (const link of state.links) {
    const chip = document.createElement('span');
    chip.className = 'chip';

    const url = document.createElement('span');
    url.className = 'chip-url';
    url.textContent = link.url;
    url.title = link.url;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-remove';
    remove.textContent = '×';
    remove.title = 'Quitar enlace';
    remove.setAttribute('aria-label', `Quitar enlace ${link.url}`);
    remove.addEventListener('click', () => {
      state.links = state.links.filter((item) => item !== link);
      renderLinks();
    });

    chip.append(url, remove);
    els.linkChips.append(chip);
  }
}

function renderImages() {
  els.imageStrip.textContent = '';
  els.dropZone.classList.toggle('has-images', state.images.length > 0);
  els.dropHint.textContent = state.images.length
    ? `${state.images.length}/${MAX_IMAGES} imágenes seleccionadas`
    : 'Suelta imágenes o haz clic para elegir';

  for (const image of state.images) {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.title = image.name || 'Imagen';

    const preview = document.createElement('img');
    preview.src = image.objectUrl;
    preview.alt = image.name || 'Vista previa de imagen';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'thumb-remove';
    remove.textContent = '×';
    remove.title = 'Quitar imagen';
    remove.setAttribute('aria-label', `Quitar imagen ${image.name || ''}`);
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      state.images = state.images.filter((item) => item !== image);
      URL.revokeObjectURL(image.objectUrl);
      renderImages();
    });

    thumb.append(preview, remove);
    els.imageStrip.append(thumb);
  }
}

async function addFiles(files) {
  const list = Array.from(files || []);
  let rejected = 0;
  let overflow = 0;

  for (const file of list) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
      rejected += 1;
      continue;
    }
    if (state.images.length >= MAX_IMAGES) {
      overflow += 1;
      continue;
    }
    const bytes = await file.arrayBuffer();
    state.images.push({
      name: file.name || '',
      type: file.type,
      bytes,
      objectUrl: URL.createObjectURL(file),
    });
  }

  const messages = [];
  if (rejected) {
    messages.push(
      `${rejected === 1 ? 'Se rechazó 1 archivo' : `Se rechazaron ${rejected} archivos`}: usa PNG, JPG, GIF o WebP de hasta 10 MB.`
    );
  }
  if (overflow) messages.push(`Cada incidencia admite un máximo de ${MAX_IMAGES} imágenes.`);
  showError(els.imageError, messages.join(' '));
  renderImages();
}

function resetForm() {
  for (const image of state.images) URL.revokeObjectURL(image.objectUrl);
  state.links = [];
  state.images = [];
  state.code = '';
  state.codeType = 'plain';
  els.title.value = '';
  els.details.value = '';
  els.link.value = '';
  els.code.value = '';
  els.codeTypeInput.value = 'plain';
  els.imageInput.value = '';
  showError(els.titleError, '');
  showError(els.linkError, '');
  showError(els.imageError, '');
  renderLinks();
  renderImages();
  updateCodePreview();
}

function updateCodePreview() {
  const text = els.code.value || '';
  const type = state.codeType || 'plain';
  els.codePreview.innerHTML = highlightCode(text, type);
  els.codePreview.hidden = !text;
}

function renderIncidences(items) {
  els.incidenceList.textContent = '';
  els.emptyIncidences.classList.toggle('hidden', items.length > 0);

  for (const incidence of items) {
    const row = document.createElement('li');
    row.className = 'incidence-row';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(incidence.done);
    checkbox.setAttribute('aria-label', `Marcar como realizada: ${incidence.title}`);
    checkbox.addEventListener('change', async () => {
      checkbox.disabled = true;
      try {
        const result = await window.api.updateTaskIncidence(incidence.id, {
          done: checkbox.checked,
        });
        checkbox.disabled = false;
        if (!result || !result.ok) {
          checkbox.checked = !checkbox.checked;
          setStatus((result && result.error) || 'No se pudo actualizar la incidencia.', true);
          return;
        }
        setStatus('');
      } catch (error) {
        checkbox.disabled = false;
        checkbox.checked = !checkbox.checked;
        setStatus(error.message || 'No se pudo actualizar la incidencia.', true);
      }
    });

    const title = document.createElement('span');
    title.className = incidence.done ? 'incidence-title done' : 'incidence-title';
    title.textContent = incidence.title;
    checkbox.addEventListener('change', () => {
      title.classList.toggle('done', checkbox.checked);
    });

    row.append(checkbox, title);
    els.incidenceList.append(row);
  }
}

async function loadIncidences(taskId) {
  const result = await window.api.listTaskIncidences(taskId);
  if (!result || !result.ok) {
    setStatus((result && result.error) || 'No se pudieron cargar las incidencias.', true);
    renderIncidences([]);
    return;
  }
  renderIncidences(result.items || []);
}

async function bindTask(task) {
  state.taskId = task.id;
  els.taskSelect.value = task.id;
  els.capturePanel.classList.remove('hidden');
  els.incidencesPanel.classList.remove('hidden');
  resetForm();
  setStatus('');
  try {
    const clipboardText = await window.api.readClipboard();
    const text = String(clipboardText || '').trim();
    if (text && !els.code.value) {
      els.code.value = text;
    }
  } catch (err) {
    // El portapapeles no es crítico: si falla, el campo queda vacío.
  }
  loadIncidences(task.id).catch((error) => {
    setStatus(error.message || 'No se pudieron cargar las incidencias.', true);
  });
  els.title.focus();
}

async function loadTasks(selectedTaskId = '') {
  if (state.loadingTasks) return;
  state.loadingTasks = true;
  els.taskSelect.disabled = true;
  els.taskSelect.textContent = '';
  const loadingOption = document.createElement('option');
  loadingOption.value = '';
  loadingOption.textContent = 'Cargando tareas…';
  els.taskSelect.append(loadingOption);

  try {
    const result = await window.api.listTasks();
    if (!result || !result.ok) {
      throw new Error((result && result.error) || 'No se pudieron cargar las tareas.');
    }

    const tasks = result.items || [];
    els.taskSelect.textContent = '';
    const prompt = document.createElement('option');
    prompt.value = '';
    prompt.textContent = 'Selecciona una tarea';
    els.taskSelect.append(prompt);

    for (const task of tasks) {
      const option = document.createElement('option');
      option.value = task.id;
      option.textContent = task.title;
      els.taskSelect.append(option);
    }

    const createOption = document.createElement('option');
    createOption.value = CREATE_TASK_VALUE;
    createOption.textContent = '＋ Crear tarea nueva';
    els.taskSelect.append(createOption);
    els.taskSelect.disabled = false;
    setStatus('');

    const selected = tasks.find((task) => task.id === selectedTaskId);
    if (selected) {
      bindTask(selected);
    } else {
      state.taskId = '';
      els.taskSelect.value = '';
      els.newTaskPanel.classList.add('hidden');
      els.capturePanel.classList.add('hidden');
      els.incidencesPanel.classList.add('hidden');
    }
  } catch (error) {
    els.taskSelect.textContent = '';
    const failedOption = document.createElement('option');
    failedOption.value = '';
    failedOption.textContent = 'No se pudieron cargar las tareas';
    els.taskSelect.append(failedOption);
    setStatus(error.message || 'No se pudieron cargar las tareas.', true);
  } finally {
    state.loadingTasks = false;
    els.taskSelect.disabled = false;
  }
}

async function createTask() {
  const title = els.newTaskTitle.value.trim();
  if (!title) {
    setStatus('Escribe un título para crear la tarea.', true);
    els.newTaskTitle.focus();
    return;
  }

  els.createTaskBtn.disabled = true;
  setStatus('Creando tarea…');
  try {
    const result = await window.api.createTask({ title });
    if (!result || !result.ok) {
      setStatus((result && result.error) || 'No se pudo crear la tarea.', true);
      return;
    }
    els.newTaskTitle.value = '';
    els.newTaskPanel.classList.add('hidden');
    await loadTasks(result.item && result.item.id);
  } catch (error) {
    setStatus(error.message || 'No se pudo crear la tarea.', true);
  } finally {
    els.createTaskBtn.disabled = false;
  }
}

async function save() {
  if (!state.taskId || state.saving) return;
  const title = els.title.value.trim();
  if (!title) {
    showError(els.titleError, 'Escribe un título para guardar.');
    els.title.focus();
    return;
  }
  showError(els.titleError, '');

  state.saving = true;
  els.saveBtn.disabled = true;
  setStatus('Guardando incidencia…');
  try {
    const result = await window.api.createTaskIncidence({
      taskId: state.taskId,
      title,
      details: els.details.value,
      code: els.code.value,
      codeType: state.codeType,
      links: state.links,
      images: state.images.map((image) => ({ type: image.type, bytes: image.bytes })),
    });
    if (!result || !result.ok) {
      setStatus((result && result.error) || 'No se pudo guardar la incidencia.', true);
      return;
    }

    const savedTaskId = state.taskId;
    resetForm();
    await loadIncidences(savedTaskId);
    const failedImages = Number(result.failed || 0);
    setStatus(
      failedImages
        ? `Incidencia guardada; no se pudieron guardar ${failedImages} imágenes.`
        : 'Incidencia guardada.'
    );
    els.title.focus();
  } catch (error) {
    setStatus(error.message || 'No se pudo guardar la incidencia.', true);
  } finally {
    state.saving = false;
    els.saveBtn.disabled = false;
  }
}

async function closeWindow() {
  try {
    const result = await window.api.closeTaskCapture();
    if (!result || !result.ok) {
      setStatus((result && result.error) || 'No se pudo cerrar la ventana.', true);
    }
  } catch (error) {
    setStatus(error.message || 'No se pudo cerrar la ventana.', true);
  }
}

els.taskSelect.addEventListener('change', () => {
  const taskId = els.taskSelect.value;
  if (taskId === CREATE_TASK_VALUE) {
    state.taskId = '';
    els.capturePanel.classList.add('hidden');
    els.incidencesPanel.classList.add('hidden');
    els.newTaskPanel.classList.remove('hidden');
    els.newTaskTitle.focus();
    return;
  }

  els.newTaskPanel.classList.add('hidden');
  const task = Array.from(els.taskSelect.options)
    .filter((option) => option.value === taskId)
    .map((option) => ({ id: option.value, title: option.textContent }))[0];
  if (task && task.id) {
    bindTask(task);
  } else {
    state.taskId = '';
    els.capturePanel.classList.add('hidden');
    els.incidencesPanel.classList.add('hidden');
  }
});

els.createTaskBtn.addEventListener('click', () => createTask());
els.newTaskTitle.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    createTask();
  }
});
els.title.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    save();
  }
});
els.link.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    if (pushLink(els.link.value)) els.link.value = '';
  }
});
els.addLinkBtn.addEventListener('click', () => {
  if (pushLink(els.link.value)) {
    els.link.value = '';
    els.link.focus();
  }
});
els.saveBtn.addEventListener('click', () => save());
els.codeTypeInput.addEventListener('change', () => {
  state.codeType = els.codeTypeInput.value;
  updateCodePreview();
});
els.code.addEventListener('input', () => updateCodePreview());
els.closeBtn.addEventListener('click', () => closeWindow());
els.footerCloseBtn.addEventListener('click', () => closeWindow());
els.dropZone.addEventListener('click', (event) => {
  if (event.target.closest('.thumb')) return;
  els.imageInput.click();
});
els.imageInput.addEventListener('change', async () => {
  try {
    await addFiles(els.imageInput.files);
  } catch (error) {
    showError(els.imageError, error.message || 'No se pudieron cargar las imágenes.');
  }
  els.imageInput.value = '';
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeWindow();
  } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    save();
  }
});
document.addEventListener('paste', async (event) => {
  const files = Array.from((event.clipboardData && event.clipboardData.items) || [])
    .filter((item) => item.kind === 'file')
    .map((item) => item.getAsFile())
    .filter(Boolean);
  if (files.length) {
    event.preventDefault();
    try {
      await addFiles(files);
    } catch (error) {
      showError(els.imageError, error.message || 'No se pudieron cargar las imágenes.');
    }
  }
});
for (const type of ['dragenter', 'dragover']) {
  document.addEventListener(type, (event) => {
    event.preventDefault();
    els.dropZone.classList.add('dragging');
  });
}
document.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) els.dropZone.classList.remove('dragging');
});
document.addEventListener('drop', async (event) => {
  event.preventDefault();
  els.dropZone.classList.remove('dragging');
  if (event.dataTransfer && event.dataTransfer.files) {
    try {
      await addFiles(event.dataTransfer.files);
    } catch (error) {
      showError(els.imageError, error.message || 'No se pudieron cargar las imágenes.');
    }
  }
});

function setupSelect2(wrapper) {
  // initSelect2() runs both at startup and on every task-capture:shown push.
  // Without this guard each wrapper would bind its listeners twice, and the
  // click handler would toggle open then immediately closed.
  if (wrapper.dataset.select2Ready === 'true') return;

  const nativeSelect = wrapper.querySelector('.ds-select-native');
  const select2 = wrapper.querySelector('.ds-select2');
  const input = wrapper.querySelector('.ds-select2-input');
  const options = wrapper.querySelector('.ds-select2-options');
  if (!nativeSelect || !select2 || !input || !options) return;

  wrapper.dataset.select2Ready = 'true';

  function renderOptions() {
    options.textContent = '';
    const filter = input.value.toLowerCase();
    let hasVisible = false;
    for (const option of nativeSelect.options) {
      const text = option.text.toLowerCase();
      if (filter && !text.includes(filter)) continue;
      const div = document.createElement('div');
      div.className = 'ds-select2-option' + (option.selected ? ' selected' : '');
      div.textContent = option.text;
      div.dataset.value = option.value;
      div.addEventListener('click', (e) => {
        // Detener la propagación evita que el click llegue al handler de
        // .ds-select2, que al verlo ya cerrado lo reabriría (el dropdown no
        // se plegaba al elegir una opción).
        e.stopPropagation();
        nativeSelect.value = option.value;
        nativeSelect.dispatchEvent(new Event('change'));
        input.value = option.text;
        closeSelect2();
      });
      options.appendChild(div);
      hasVisible = true;
    }
    if (!hasVisible) {
      const div = document.createElement('div');
      div.className = 'ds-select2-option no-results';
      div.textContent = 'Sin resultados';
      options.appendChild(div);
    }
  }

  function openSelect2() {
    select2.classList.add('open');
    input.readOnly = false;
    input.value = '';
    input.focus();
    renderOptions();
  }

  function closeSelect2() {
    select2.classList.remove('open');
    input.readOnly = true;
  }

  select2.addEventListener('click', (e) => {
    e.stopPropagation();
    if (select2.classList.contains('open')) closeSelect2(); else openSelect2();
  });

  input.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!select2.classList.contains('open')) openSelect2();
  });

  input.addEventListener('input', () => {
    renderOptions();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSelect2();
    if (e.key === 'Enter') {
      e.preventDefault();
      const active = options.querySelector('.ds-select2-option:hover, .ds-select2-option.selected');
      if (active) active.click();
    }
  });

  nativeSelect.addEventListener('change', () => {
    input.value = nativeSelect.options[nativeSelect.selectedIndex]?.text || '';
    renderOptions();
  });

  input.value = nativeSelect.options[nativeSelect.selectedIndex]?.text || '';
}

let select2GlobalListenerAdded = false;

function ensureSelect2GlobalListener() {
  if (select2GlobalListenerAdded) return;
  select2GlobalListenerAdded = true;
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.ds-select2.open').forEach((el) => {
      if (!el.contains(e.target)) el.classList.remove('open');
    });
    document.querySelectorAll('.ds-select2-input').forEach((el) => {
      el.readOnly = true;
    });
  });
}

function initSelect2() {
  ensureSelect2GlobalListener();
  document.querySelectorAll('.ds-select2-wrapper').forEach(setupSelect2);
}

window.api.onShown(async () => {
  await applyStoredTheme();
  initSelect2();
  loadTasks(state.taskId);
});
(async () => {
  await applyStoredTheme();
  initSelect2();
  loadTasks();
})();
