const { highlightCode } = require('./code-highlight.js');

const els = {
  userInfo: document.getElementById('userInfo'),
  refreshBtn: document.getElementById('refreshBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  statusBar: document.getElementById('statusBar'),
  filterBar: document.getElementById('filterBar'),
  markAllReadBtn: document.getElementById('markAllReadBtn'),
  emptyState: document.getElementById('emptyState'),
  // Dashboard
  dashboard: document.getElementById('dashboard'),
  mentionsList: document.getElementById('mentionsList'),
  mentionsEmpty: document.getElementById('mentionsEmpty'),
  mentionCountAll: document.getElementById('mentionCountAll'),
  mentionCountUnread: document.getElementById('mentionCountUnread'),
  mentionCountRead: document.getElementById('mentionCountRead'),
  dashboardTasks: document.getElementById('dashboardTasks'),
  dashboardBugs: document.getElementById('dashboardBugs'),
  tasksEmpty: document.getElementById('tasksEmpty'),
  bugsEmpty: document.getElementById('bugsEmpty'),
  dashboardCreateBugBtn: document.getElementById('dashboardCreateBugBtn'),
  dashboardCreateTaskBtn: document.getElementById('dashboardCreateTaskBtn'),
  dashboardRefreshBugsBtn: document.getElementById('dashboardRefreshBugsBtn'),
  dashboardRefreshTasksBtn: document.getElementById('dashboardRefreshTasksBtn'),
  topNewTaskBtn: document.getElementById('topNewTaskBtn'),

  modal: document.getElementById('modal'),
  configForm: document.getElementById('configForm'),
  baseUrl: document.getElementById('baseUrl'),
  email: document.getElementById('email'),
  apiToken: document.getElementById('apiToken'),
  updateUrl: document.getElementById('updateUrl'),
  checkUpdatesBtn: document.getElementById('checkUpdatesBtn'),
  updateCheckStatus: document.getElementById('updateCheckStatus'),
  updateProgress: document.getElementById('updateProgress'),
  aboutVersion: document.getElementById('aboutVersion'),
  gitlabUrl: document.getElementById('gitlabUrl'),
  gitlabToken: document.getElementById('gitlabToken'),
  saveGitlabCredentialsBtn: document.getElementById('saveGitlabCredentialsBtn'),
  removeGitlabCredentialsBtn: document.getElementById('removeGitlabCredentialsBtn'),
  githubUrl: document.getElementById('githubUrl'),
  githubToken: document.getElementById('githubToken'),
  saveGithubCredentialsBtn: document.getElementById('saveGithubCredentialsBtn'),
  removeGithubCredentialsBtn: document.getElementById('removeGithubCredentialsBtn'),
  settingsBackBtn: document.getElementById('settingsBackBtn'),
  formMessage: document.getElementById('formMessage'),
  testBtn: document.getElementById('testBtn'),
  jiraTestStatus: document.getElementById('jiraTestStatus'),
  testGitlabConnectionBtn: document.getElementById('testGitlabConnectionBtn'),
  gitlabTestStatus: document.getElementById('gitlabTestStatus'),
  testGithubConnectionBtn: document.getElementById('testGithubConnectionBtn'),
  githubTestStatus: document.getElementById('githubTestStatus'),
  cancelBtn: document.getElementById('cancelBtn'),
  searchBtn: document.getElementById('searchBtn'),
  searchModal: document.getElementById('searchModal'),
  searchInput: document.getElementById('searchInput'),
  searchList: document.getElementById('searchList'),
  searchMessage: document.getElementById('searchMessage'),
  searchCancelBtn: document.getElementById('searchCancelBtn'),
  copyModal: document.getElementById('copyModal'),
  copyTitle: document.getElementById('copyTitle'),
  copySubtitle: document.getElementById('copySubtitle'),
  selectAllBtn: document.getElementById('selectAllBtn'),
  selectNoneBtn: document.getElementById('selectNoneBtn'),
  copySections: document.getElementById('copySections'),
  copyComments: document.getElementById('copyComments'),
  copyAttachmentsNote: document.getElementById('copyAttachmentsNote'),
  includeMrCheckbox: document.getElementById('includeMrCheckbox'),
  gitProviderTabs: document.getElementById('gitProviderTabs'),
  gitlabSelection: document.getElementById('gitlabSelection'),
  gitlabProjectInput: document.getElementById('gitlabProjectInput'),
  gitlabProjectList: document.getElementById('gitlabProjectList'),
  gitlabSourceBranchInput: document.getElementById('gitlabSourceBranchInput'),
  gitlabSourceBranchList: document.getElementById('gitlabSourceBranchList'),
  gitlabTargetBranchInput: document.getElementById('gitlabTargetBranchInput'),
  gitlabTargetBranchList: document.getElementById('gitlabTargetBranchList'),
  githubSelection: document.getElementById('githubSelection'),
  githubRepoInput: document.getElementById('githubRepoInput'),
  githubRepoList: document.getElementById('githubRepoList'),
  githubSourceBranchInput: document.getElementById('githubSourceBranchInput'),
  githubSourceBranchList: document.getElementById('githubSourceBranchList'),
  githubTargetBranchInput: document.getElementById('githubTargetBranchInput'),
  githubTargetBranchList: document.getElementById('githubTargetBranchList'),
  gitlabMessage: document.getElementById('gitlabMessage'),
  githubMessage: document.getElementById('githubMessage'),
  copyMessage: document.getElementById('copyMessage'),
  copyCancelBtn: document.getElementById('copyCancelBtn'),
  copyDoBtn: document.getElementById('copyDoBtn'),

  // Bandeja de incidencias
  bugsBtn: document.getElementById('bugsBtn'),
  bugsCount: document.getElementById('bugsCount'),
  bugsModal: document.getElementById('bugsModal'),
  bugNewBtn: document.getElementById('bugNewBtn'),
  bugsCloseBtn: document.getElementById('bugsCloseBtn'),
  bugSearch: document.getElementById('bugSearch'),
  bugList: document.getElementById('bugList'),
  bugEmpty: document.getElementById('bugEmpty'),
  bugDetailBody: document.getElementById('bugDetailBody'),
  bugTitleInput: document.getElementById('bugTitleInput'),
  bugDetailsInput: document.getElementById('bugDetailsInput'),
  bugLinkInput: document.getElementById('bugLinkInput'),
  bugAddLinkBtn: document.getElementById('bugAddLinkBtn'),
  bugLinkChips: document.getElementById('bugLinkChips'),
  bugIssueInput: document.getElementById('bugIssueInput'),
  bugAddImageBtn: document.getElementById('bugAddImageBtn'),
  bugImageInput: document.getElementById('bugImageInput'),
  bugImages: document.getElementById('bugImages'),
  bugImagesEmpty: document.getElementById('bugImagesEmpty'),
  bugCreatedRow: document.getElementById('bugCreatedRow'),
  bugJiraKeyInput: document.getElementById('bugJiraKeyInput'),
  bugMarkCreatedBtn: document.getElementById('bugMarkCreatedBtn'),
  bugCreatedInfo: document.getElementById('bugCreatedInfo'),
  bugMeta: document.getElementById('bugMeta'),
  bugSaveBtn: document.getElementById('bugSaveBtn'),
  bugCopyMdBtn: document.getElementById('bugCopyMdBtn'),
  bugCopyPathsBtn: document.getElementById('bugCopyPathsBtn'),
  bugOpenFolderBtn: document.getElementById('bugOpenFolderBtn'),
  bugArchiveBtn: document.getElementById('bugArchiveBtn'),
  bugDeleteBtn: document.getElementById('bugDeleteBtn'),
  bugMessage: document.getElementById('bugMessage'),
  bugTabPending: document.getElementById('bugTabPending'),
  bugTabCreated: document.getElementById('bugTabCreated'),
  bugTabAll: document.getElementById('bugTabAll'),
  bugCountPending: document.getElementById('bugCountPending'),
  bugCountCreated: document.getElementById('bugCountCreated'),
  bugCountAll: document.getElementById('bugCountAll'),
  bugHotkey: document.getElementById('bugHotkey'),
  bugStartAtLogin: document.getElementById('bugStartAtLogin'),
  themeToggle: document.getElementById('themeToggle'),

  // Tareas
  taskHotkey: document.getElementById('taskHotkey'),
  tasksBtn: document.getElementById('tasksBtn'),
  tasksCount: document.getElementById('tasksCount'),
  tasksModal: document.getElementById('tasksModal'),
  tasksCloseBtn: document.getElementById('tasksCloseBtn'),
  taskNewBtn: document.getElementById('taskNewBtn'),
  taskNewForm: document.getElementById('taskNewForm'),
  taskNewTitleInput: document.getElementById('taskNewTitleInput'),
  taskNewConfirmBtn: document.getElementById('taskNewConfirmBtn'),
  taskNewCancelBtn: document.getElementById('taskNewCancelBtn'),
  taskTabActive: document.getElementById('taskTabActive'),
  taskTabArchived: document.getElementById('taskTabArchived'),
  taskTabAll: document.getElementById('taskTabAll'),
  taskCountActive: document.getElementById('taskCountActive'),
  taskCountArchived: document.getElementById('taskCountArchived'),
  taskCountAll: document.getElementById('taskCountAll'),
  taskSearch: document.getElementById('taskSearch'),
  taskList: document.getElementById('taskList'),
  taskListMessage: document.getElementById('taskListMessage'),
  taskDetailModal: document.getElementById('taskDetailModal'),
  taskDetailTitle: document.getElementById('taskDetailTitle'),
  taskDetailBadges: document.getElementById('taskDetailBadges'),
  taskDetailCloseBtn: document.getElementById('taskDetailCloseBtn'),
  taskDetailCloseFooterBtn: document.getElementById('taskDetailCloseFooterBtn'),
  taskTitleInput: document.getElementById('taskTitleInput'),
  taskDescriptionInput: document.getElementById('taskDescriptionInput'),
  taskPrioritySelect: document.getElementById('taskPrioritySelect'),
  taskDueDateInput: document.getElementById('taskDueDateInput'),
  taskAssigneeInput: document.getElementById('taskAssigneeInput'),
  taskLabelsInput: document.getElementById('taskLabelsInput'),
  taskNotesInput: document.getElementById('taskNotesInput'),
  taskIncidenceNewBtn: document.getElementById('taskIncidenceNewBtn'),
  taskIncidenceTitleInput: document.getElementById('taskIncidenceTitleInput'),
  taskIncidenceDetailsInput: document.getElementById('taskIncidenceDetailsInput'),
  taskIncidenceCodeInput: document.getElementById('taskIncidenceCodeInput'),
  taskIncidenceCodeTypeInput: document.getElementById('taskIncidenceCodeTypeInput'),
  taskIncidenceCodePreview: document.getElementById('taskIncidenceCodePreview'),
  taskIncidenceImageInput: document.getElementById('taskIncidenceImageInput'),
  taskIncidenceImageStrip: document.getElementById('taskIncidenceImageStrip'),
  taskIncidenceDropZone: document.getElementById('taskIncidenceDropZone'),
  taskIncidenceDropHint: document.getElementById('taskIncidenceDropHint'),
  taskIncidenceImageError: document.getElementById('taskIncidenceImageError'),
  taskIncidenceList: document.getElementById('taskIncidenceList'),
  taskIncidenceEmpty: document.getElementById('taskIncidenceEmpty'),
  taskSaveBtn: document.getElementById('taskSaveBtn'),
  taskCopyIncidencesBtn: document.getElementById('taskCopyIncidencesBtn'),
  taskArchiveBtn: document.getElementById('taskArchiveBtn'),
  taskDeleteBtn: document.getElementById('taskDeleteBtn'),
  taskMessage: document.getElementById('taskMessage'),
  taskNewIncidenceForm: document.getElementById('taskNewIncidenceForm'),
  taskToggleNewIncidenceBtn: document.getElementById('taskToggleNewIncidenceBtn'),
  taskNewIncidenceModal: document.getElementById('taskNewIncidenceModal'),
  taskNewIncidenceCloseBtn: document.getElementById('taskNewIncidenceCloseBtn'),
  taskNewIncidenceCancelBtn: document.getElementById('taskNewIncidenceCancelBtn'),
  taskNewIncidenceSaveBtn: document.getElementById('taskNewIncidenceSaveBtn'),
  taskNewIncidenceParentId: document.getElementById('taskNewIncidenceParentId'),
  taskNewIncidenceParentTitle: document.getElementById('taskNewIncidenceParentTitle'),
  taskNewIncidenceTitleInput: document.getElementById('taskNewIncidenceTitleInput'),
  taskNewIncidenceDetailsInput: document.getElementById('taskNewIncidenceDetailsInput'),
  taskNewIncidenceCodeInput: document.getElementById('taskNewIncidenceCodeInput'),
  taskNewIncidenceCodeTypeInput: document.getElementById('taskNewIncidenceCodeTypeInput'),
  taskNewIncidenceCodePreview: document.getElementById('taskNewIncidenceCodePreview'),
  taskNewIncidenceDropZone: document.getElementById('taskNewIncidenceDropZone'),
  taskNewIncidenceImageInput: document.getElementById('taskNewIncidenceImageInput'),
  taskNewIncidenceImageStrip: document.getElementById('taskNewIncidenceImageStrip'),
  taskNewIncidenceDropHint: document.getElementById('taskNewIncidenceDropHint'),
  taskNewIncidenceImageError: document.getElementById('taskNewIncidenceImageError'),
  taskNewIncidenceMessage: document.getElementById('taskNewIncidenceMessage'),
  taskIncidencesCount: document.getElementById('taskIncidencesCount'),
  imageViewer: document.getElementById('taskImageViewer'),
  imageViewerClose: document.getElementById('imageViewerClose'),
  imageViewerImg: document.getElementById('imageViewerImg'),
  imageViewerName: document.getElementById('imageViewerName'),
  imageViewerDownload: document.getElementById('imageViewerDownload'),
};

const POLL_INTERVAL_MS = 5 * 60 * 1000;
const READ_IDS_KEY = 'destajo:readIds';
const LEGACY_READ_IDS_KEY = 'notijira:readIds';
const SEARCH_MIN_CHARS = 2;
// Los avisos son transitorios: se retiran solos para no dejar la pantalla sucia.
const MESSAGE_TIMEOUT_MS = 10 * 1000;

function loadReadIds() {
  try {
    const stored = localStorage.getItem(READ_IDS_KEY);
    const raw =
      stored === null ? localStorage.getItem(LEGACY_READ_IDS_KEY) : stored;
    const parsed = raw ? JSON.parse(raw) : [];
    // La clave cambio con el renombrado: se copia una sola vez para no perder
    // que menciones ya estaban leidas.
    if (stored === null && raw) localStorage.setItem(READ_IDS_KEY, raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (err) {
    return new Set();
  }
}

const state = {
  config: null,
  notifications: [],
  loading: false,
  seenIds: null,
  autoTimer: null,
  audioContext: null,
  readIds: loadReadIds(),
  filter: 'all',
  mentionFilter: 'unread',
  copyData: null,
  selectedSections: new Set(),
  selectedComments: new Set(),
  returnToCopyModal: false,
  gitlabSession: 0,
  githubSession: 0,
  gitProvider: 'gitlab',
  bugs: [],
  bugFilter: 'pending',
  bugSearch: '',
  bugSelectedId: null,
  bugLinks: [],
  bugDeleteArmed: false,
  bugSettingsLoaded: false,
  tasks: [],
  taskFilter: 'active',
  taskSearch: '',
  taskSelectedId: null,
  taskLinks: [],
  taskDeleteArmed: false,
  newTaskIncidenceImages: [],
  newIncidenceModalImages: [],
  currentIncidenceForImage: null,
  updater: {
    phase: 'idle',
    version: '',
    percent: 0,
    transferred: 0,
    total: 0,
    error: '',
  },
};

function normalizeBaseUrl(url) {
  if (!url) return '';
  let base = url.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
  return base;
}

// El atajo se muestra con etiquetas cortas y se envia en la forma que espera
// globalShortcut; main.js aplica las mismas reglas de normalizacion.
const DEFAULT_BUG_HOTKEY = 'Control+Alt+J';
const DEFAULT_TASK_CAPTURE_HOTKEY = 'Control+Alt+T';
const DEFAULT_SEARCH_HOTKEY = 'Control+Alt+F';
const HOTKEY_KEY_PATTERN = /^[A-Za-z0-9]{1,10}$/;

function normalizeAccelerator(value) {
  const parts = String(value || '')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length < 2) return '';
  const key = parts.pop();
  if (!HOTKEY_KEY_PATTERN.test(key)) return '';
  const modifiers = [];
  for (const part of parts) {
    const modifier =
      {
        ctrl: 'Control',
        control: 'Control',
        alt: 'Alt',
        shift: 'Shift',
        super: 'Super',
        meta: 'Super',
        cmd: 'Super',
        command: 'Super',
        win: 'Super',
        windows: 'Super',
      }[part.toLowerCase()] || '';
    if (!modifier || modifiers.includes(modifier)) return '';
    modifiers.push(modifier);
  }
  if (!modifiers.length) return '';
  const normalizedKey = /^[A-Za-z]$/.test(key) ? key.toUpperCase() : key;
  return [...modifiers, normalizedKey].join('+');
}

function hotkeyLabel(accelerator) {
  return String(accelerator || '')
    .split('+')
    .map((part) => (part === 'Control' ? 'Ctrl' : part === 'Super' ? 'Win' : part))
    .join('+');
}

function acceleratorFromEvent(event) {
  const modifiers = [];
  if (event.ctrlKey || event.metaKey) modifiers.push('Control');
  if (event.altKey) modifiers.push('Alt');
  if (event.shiftKey) modifiers.push('Shift');
  const code = String(event.code || '');
  let key = '';
  if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
  else if (/^Digit\d$/.test(code)) key = code.slice(5);
  else if (/^F([1-9]|1\d|2[0-4])$/.test(code)) key = code;
  return { modifiers, key };
}

function currentFormConfig() {
  const config = {
    baseUrl: normalizeBaseUrl(els.baseUrl.value),
    email: els.email.value.trim(),
    apiToken: els.apiToken.value.trim(),
    // updateUrl ya no se guarda; se usa GitHub Releases por defecto
    updateUrl: '',
    gitlabUrl: els.gitlabUrl.value.trim(),
    gitlabToken: els.gitlabToken.value.trim(),
    githubUrl: (els.githubUrl && els.githubUrl.value.trim()) || '',
    githubToken: (els.githubToken && els.githubToken.value.trim()) || '',
  };
  // Sin el formulario cargado no se sabe si los campos reflejan lo guardado:
  // se omite la clave y main.js conserva la almacenada.
  if (state.bugSettingsLoaded) {
    config.bugHotkey = normalizeAccelerator(els.bugHotkey.value) || DEFAULT_BUG_HOTKEY;
    config.bugStartAtLogin = els.bugStartAtLogin.checked;
    config.taskHotkey = normalizeAccelerator(els.taskHotkey.value) || DEFAULT_TASK_CAPTURE_HOTKEY;
  }
  return config;
}

function setStatus(message, type) {
  els.statusBar.textContent = message;
  els.statusBar.className = 'status-bar ' + (type || '');
  els.statusBar.classList.remove('hidden');
}

function clearStatus() {
  els.statusBar.classList.add('hidden');
}

let formMessageTimer = null;

function setFormMessage(message, type) {
  els.formMessage.textContent = message || '';
  els.formMessage.className = 'form-message ' + (type || '');
  if (formMessageTimer) {
    clearTimeout(formMessageTimer);
    formMessageTimer = null;
  }
  // El pie es para avisos transitorios: el mensaje se retira solo a los 10 s.
  if (message) {
    formMessageTimer = setTimeout(() => {
      formMessageTimer = null;
      setFormMessage('', '');
    }, MESSAGE_TIMEOUT_MS);
  }
}

// El resultado de una prueba de conexion se muestra junto a su boton (no en el
// pie) y desaparece solo a los 10 s.
const transientTimers = new WeakMap();

function showTransientMessage(el, message, type) {
  if (!el) return;
  const previous = transientTimers.get(el);
  if (previous) clearTimeout(previous);
  el.textContent = message || '';
  el.className = 'connection-test-status ' + (type || '');
  if (!message) {
    transientTimers.delete(el);
    return;
  }
  transientTimers.set(
    el,
    setTimeout(() => {
      el.textContent = '';
      el.className = 'connection-test-status';
      transientTimers.delete(el);
    }, MESSAGE_TIMEOUT_MS)
  );
}

// Los botones de probar conexion de los proveedores Git solo se habilitan con
// credenciales: sin token no hay nada que probar.
function updateGitTestButtons() {
  if (els.testGitlabConnectionBtn) {
    const url = (els.gitlabUrl && els.gitlabUrl.value.trim()) || '';
    const token = (els.gitlabToken && els.gitlabToken.value.trim()) || '';
    els.testGitlabConnectionBtn.disabled = !(url && token);
  }
  if (els.testGithubConnectionBtn) {
    const token = (els.githubToken && els.githubToken.value.trim()) || '';
    els.testGithubConnectionBtn.disabled = !token;
  }
}

function decodeHtml(input) {
  if (!input) return '';
  const textarea = document.createElement('textarea');
  textarea.innerHTML = input;
  return textarea.value;
}

function stripHtml(input) {
  if (!input) return '';
  const div = document.createElement('div');
  div.innerHTML = input;
  return div.textContent || div.innerText || '';
}

function extractIssueKey(notification) {
  const candidates = [
    notification.subject,
    notification.title,
    notification.textBody,
    notification.htmlBody,
    notification.webUrl,
    notification.url,
    notification.issueKey,
  ];
  const context = notification.context || {};
  candidates.push(context.key, context.issueKey, context.id);

  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    const match = candidate.match(/\b([A-Z][A-Z0-9_]+-\d+)\b/);
    if (match) return match[1];
  }
  return null;
}

function getIssueUrl(notification) {
  const base = normalizeBaseUrl(state.config?.baseUrl || '');
  const direct = notification.webUrl || notification.url;
  if (typeof direct === 'string' && /^https?:\/\//i.test(direct)) {
    return direct;
  }
  const key = extractIssueKey(notification);
  if (key && base) return `${base}/browse/${key}`;
  if (base) return `${base}/secure/MyJiraHome.jspa`;
  return null;
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function persistReadIds() {
  try {
    localStorage.setItem(READ_IDS_KEY, JSON.stringify([...state.readIds]));
  } catch (err) {
    /* almacenamiento no disponible */
  }
}

function setRead(id, read) {
  if (read) state.readIds.add(id);
  else state.readIds.delete(id);
  persistReadIds();
  renderDashboard();
}

function updateFilterCounts() {
  const total = state.notifications.length;
  const read = state.notifications.filter((item) =>
    state.readIds.has(item.id)
  ).length;
  const counts = { all: total, read, unread: total - read };

  document.querySelectorAll('.filter-count').forEach((el) => {
    el.textContent = counts[el.dataset.count] ?? 0;
  });

  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.filter === state.filter);
  });

  if (els.markAllReadBtn) els.markAllReadBtn.disabled = counts.unread === 0;
}

function renderDashboard() {
  renderMentions();
  renderDashboardTasks();
  renderDashboardBugs();
}

function renderMentions() {
  const list = els.mentionsList;
  list.textContent = '';

  const filter = state.mentionFilter;
  const visible = state.notifications.filter((notification) => {
    const isRead = state.readIds.has(notification.id);
    if (filter === 'read') return isRead;
    if (filter === 'unread') return !isRead;
    return true;
  });

  const total = state.notifications.length;
  const unread = state.notifications.filter((n) => !state.readIds.has(n.id)).length;
  const read = total - unread;
  els.mentionCountAll.textContent = String(total);
  els.mentionCountUnread.textContent = String(unread);
  els.mentionCountRead.textContent = String(read);

  const tabs = list.parentElement.querySelectorAll('.filter-tab[data-mention-filter]');
  for (const tab of tabs) {
    const active = tab.dataset.mentionFilter === filter;
    tab.classList.toggle('active', active);
  }

  if (!state.notifications.length) {
    els.mentionsEmpty.classList.remove('hidden');
    els.mentionsEmpty.querySelector('h2').textContent = 'Sin menciones';
    els.mentionsEmpty.querySelector('p').textContent =
      'Configura tu cuenta de Jira en "Configuracion" para empezar a ver tus notificaciones.';
    return;
  }

  if (!visible.length) {
    els.mentionsEmpty.classList.remove('hidden');
    els.mentionsEmpty.querySelector('h2').textContent =
      filter === 'unread' ? 'No hay menciones no leidas' : 'No hay menciones leidas';
    els.mentionsEmpty.querySelector('p').textContent =
      'Cambia el filtro para ver el resto de menciones.';
    return;
  }

  els.mentionsEmpty.classList.add('hidden');

  for (const notification of visible) {
    const isRead = state.readIds.has(notification.id);
    const item = document.createElement('div');
    item.className = 'mention-item card' + (isRead ? '' : ' unread');

    const subject =
      notification.subject ||
      notification.title ||
      stripHtml(notification.htmlBody) ||
      'Notificacion';

    const bodyRaw = notification.textBody
      ? decodeHtml(stripHtml(notification.textBody))
      : stripHtml(notification.htmlBody) ||
        notification.text ||
        notification.message ||
        '';
    const body = bodyRaw.trim().slice(0, 400);

    const author =
      notification.author?.displayName ||
      notification.actor?.displayName ||
      notification.author?.name ||
      '';

    const reason =
      notification.reason || notification.type || notification.event || '';
    const created =
      formatDate(notification.created || notification.updated || notification.timestamp);
    const issueKey = extractIssueKey(notification);
    const url = getIssueUrl(notification);

    const header = document.createElement('div');
    header.className = 'card-header';

    const h3 = document.createElement('h3');
    h3.className = 'card-subject';
    h3.textContent = subject;
    header.appendChild(h3);

    if (reason) {
      const badge = document.createElement('span');
      badge.className = 'badge' + (isRead ? '' : ' unread');
      badge.textContent = reason;
      header.appendChild(badge);
    }

    item.appendChild(header);

    if (body) {
      const p = document.createElement('p');
      p.className = 'card-body';
      p.textContent = body;
      item.appendChild(p);
    }

    const footer = document.createElement('div');
    footer.className = 'card-footer';
    const left = document.createElement('span');
    left.textContent = author ? `De: ${author}` : created;
    if (author && created) left.textContent = `${author} · ${created}`;
    footer.appendChild(left);
    if (issueKey) {
      const key = document.createElement('span');
      key.className = 'issue-key';
      key.textContent = issueKey;
      footer.appendChild(key);

      const createTaskBtn = document.createElement('button');
      createTaskBtn.type = 'button';
      createTaskBtn.className = 'mention-action-btn';
      createTaskBtn.title = 'Crear tarea desde esta incidencia de Jira';
      createTaskBtn.setAttribute('aria-label', 'Crear tarea desde esta incidencia de Jira');
      createTaskBtn.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
      createTaskBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        event.preventDefault();
        createTaskFromJira(issueKey, subject);
      });
      footer.appendChild(createTaskBtn);
    }
    item.appendChild(footer);

    if (url) {
      item.title = 'Abrir en Jira';
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        if (!state.readIds.has(notification.id)) {
          setRead(notification.id, true);
        }
        window.api.openExternal(url);
      });
    }

    list.appendChild(item);
  }
}

function renderDashboardTasks() {
  const list = els.dashboardTasks;
  list.textContent = '';

  const items = state.tasks.filter((task) => {
    if (state.taskFilter !== 'all' && task.state !== state.taskFilter) return false;
    const total = Number(task.incidenceCount || 0);
    const done = Number(task.doneIncidenceCount || 0);
    return total > 0 && done < total;
  });

  if (!state.tasks.length) {
    els.tasksEmpty.classList.remove('hidden');
    els.tasksEmpty.querySelector('p').textContent = 'No hay tareas.';
    return;
  }

  if (!items.length) {
    els.tasksEmpty.classList.remove('hidden');
    els.tasksEmpty.querySelector('p').textContent =
      'Sin tareas activas con arreglos pendientes.';
    return;
  }

  els.tasksEmpty.classList.add('hidden');

  for (const task of items) {
    const card = document.createElement('div');
    card.className = 'task-card';

    const title = document.createElement('div');
    title.className = 'task-card-title';
    title.textContent = task.title;

    const total = Number(task.incidenceCount || 0);
    const done = Number(task.doneIncidenceCount || 0);
    const percent = total ? Math.round((done / total) * 100) : 0;

    const progress = document.createElement('div');
    progress.className = 'task-card-progress';

    const track = document.createElement('span');
    track.className = 'task-progress-track';
    const fill = document.createElement('span');
    fill.className = 'task-progress-fill';
    fill.style.width = percent + '%';
    track.appendChild(fill);

    const progressLabel = document.createElement('span');
    progressLabel.className = 'task-progress-label';
    progressLabel.textContent = total
      ? done + '/' + total + ' completadas'
      : 'Sin arreglos';
    progress.append(track, progressLabel);

    card.append(title, progress);

    card.addEventListener('click', () => {
      selectTask(task.id);
      openTaskModal();
    });

    list.appendChild(card);
  }
}

function renderDashboardBugs() {
  const list = els.dashboardBugs;
  list.textContent = '';

  const pendingBugs = state.bugs.filter((item) => item.state === 'new');

  if (!state.bugs.length) {
    els.bugsEmpty.classList.remove('hidden');
    els.bugsEmpty.querySelector('p').textContent =
      'Sin incidencias. Pulsa "Crear incidencia" o usa el atajo de captura.';
    return;
  }

  if (!pendingBugs.length) {
    els.bugsEmpty.classList.remove('hidden');
    els.bugsEmpty.querySelector('p').textContent = 'Sin bugs pendientes.';
    return;
  }

  els.bugsEmpty.classList.add('hidden');

  for (const item of pendingBugs) {
    const row = document.createElement('div');
    row.className = 'bug-item';

    const title = document.createElement('div');
    title.className = 'bug-item-title';
    title.textContent = item.title;
    row.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'bug-item-meta';

    const badge = document.createElement('span');
    badge.className = 'bug-state bug-state-' + item.state;
    badge.textContent = bugStatusLabel(item.state);
    meta.appendChild(badge);

    if (item.jiraKey) {
      const key = document.createElement('span');
      key.textContent = item.jiraKey;
      meta.appendChild(key);
    }

    const when = document.createElement('span');
    when.textContent = formatDate(item.createdAt);
    meta.appendChild(when);

    row.appendChild(meta);

    row.addEventListener('click', () => {
      selectBug(item.id);
      openBugsModal();
    });

    list.appendChild(row);
  }
}

function renderCards() {
  els.cards.innerHTML = '';

  const filter = state.filter;
  const visible = state.notifications.filter((notification) => {
    const isRead = state.readIds.has(notification.id);
    if (filter === 'read') return isRead;
    if (filter === 'unread') return !isRead;
    return true;
  });

  updateFilterCounts();
  els.filterBar.classList.toggle('hidden', state.notifications.length === 0);

  if (!state.notifications.length) {
    els.emptyState.classList.remove('hidden');
    els.emptyState.querySelector('h2').textContent = 'No hay menciones';
    els.emptyState.querySelector('p').textContent =
      'No se han encontrado comentarios donde te mencionen en los ultimos 90 dias. Pulsa en "Actualizar" para volver a comprobar.';
    return;
  }

  if (!visible.length) {
    els.emptyState.classList.remove('hidden');
    els.emptyState.querySelector('h2').textContent =
      filter === 'unread' ? 'No hay menciones no leidas' : 'No hay menciones leidas';
    els.emptyState.querySelector('p').textContent =
      'Cambia el filtro para ver el resto de menciones.';
    return;
  }

  els.emptyState.classList.add('hidden');

  for (const notification of visible) {
    const isRead = state.readIds.has(notification.id);
    const card = document.createElement('article');
    card.className = 'card' + (isRead ? '' : ' unread');

    const subject =
      notification.subject ||
      notification.title ||
      stripHtml(notification.htmlBody) ||
      'Notificacion';

    const bodyRaw = notification.textBody
      ? decodeHtml(stripHtml(notification.textBody))
      : stripHtml(notification.htmlBody) ||
        notification.text ||
        notification.message ||
        '';
    const body = bodyRaw.trim().slice(0, 400);

    const author =
      notification.author?.displayName ||
      notification.actor?.displayName ||
      notification.author?.name ||
      '';

    const reason =
      notification.reason || notification.type || notification.event || '';
    const created =
      formatDate(notification.created || notification.updated || notification.timestamp);
    const issueKey = extractIssueKey(notification);
    const url = getIssueUrl(notification);

    const header = document.createElement('div');
    header.className = 'card-header';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'read-check';
    check.checked = isRead;
    check.title = isRead ? 'Marcar como no leida' : 'Marcar como leida';
    check.addEventListener('click', (e) => e.stopPropagation());
    check.addEventListener('change', () => setRead(notification.id, check.checked));
    header.appendChild(check);

    const h3 = document.createElement('h3');
    h3.className = 'card-subject';
    h3.textContent = subject;
    header.appendChild(h3);
    if (reason) {
      const badge = document.createElement('span');
      badge.className = 'badge' + (isRead ? '' : ' unread');
      badge.textContent = reason;
      header.appendChild(badge);
    }

    card.appendChild(header);

    if (body) {
      const p = document.createElement('p');
      p.className = 'card-body';
      p.textContent = body;
      card.appendChild(p);
    }

    const footer = document.createElement('div');
    footer.className = 'card-footer';
    const left = document.createElement('span');
    left.textContent = author ? `De: ${author}` : created;
    if (author && created) left.textContent = `${author} · ${created}`;
    footer.appendChild(left);
    if (issueKey) {
      const key = document.createElement('span');
      key.className = 'issue-key';
      key.textContent = issueKey;
      footer.appendChild(key);
    }
    card.appendChild(footer);

    if (url) {
      card.title = 'Abrir en Jira';
      card.addEventListener('click', () => {
        if (!state.readIds.has(notification.id)) {
          setRead(notification.id, true);
        }
        window.api.openExternal(url);
      });
    }

    els.cards.appendChild(card);
  }
}

function playNotificationSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!state.audioContext) state.audioContext = new Ctx();
    const ctx = state.audioContext;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, index) => {
      const start = now + index * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch (err) {
    /* el audio no esta disponible */
  }
}

function notifyNewMentions(items) {
  if (!items.length) return;
  playNotificationSound();

  if (items.length === 1) {
    window.api.notify({
      title: 'Nueva mencion en Jira',
      body: items[0].subject,
      url: items[0].webUrl,
    });
    return;
  }

  const keys = items
    .slice(0, 4)
    .map((item) => item.issueKey)
    .filter(Boolean);

  window.api.notify({
    title: `${items.length} nuevas menciones en Jira`,
    body: keys.length ? keys.join(', ') : 'Pulsa para abrir la lista.',
    url: items[0].webUrl,
  });
}

function startAutoRefresh() {
  if (state.autoTimer) clearInterval(state.autoTimer);
  state.autoTimer = setInterval(
    () => loadNotifications({ auto: true }),
    POLL_INTERVAL_MS
  );
}

async function loadNotifications(options = {}) {
  if (!state.config) return;
  if (state.loading) return;

  state.loading = true;
  els.refreshBtn.disabled = true;
  els.refreshBtn.classList.add('loading');
  setStatus(
    'Buscando menciones en los comentarios recientes. Puede tardar unos segundos...',
    ''
  );

  const result = await window.api.getNotifications(state.config);

  state.loading = false;
  els.refreshBtn.disabled = false;
  els.refreshBtn.classList.remove('loading');

  if (!result.ok) {
    setStatus('Error al cargar notificaciones: ' + result.error, 'error');
    return;
  }

  state.notifications = result.notifications || [];
  const ids = state.notifications.map((item) => item.id);

  if (state.seenIds === null) {
    state.seenIds = new Set(ids);
  } else {
    const newItems = state.notifications.filter(
      (item) => !state.seenIds.has(item.id)
    );
    ids.forEach((id) => state.seenIds.add(id));
    if (newItems.length && !options.silent) notifyNewMentions(newItems);
  }

  renderDashboard();

  if (state.notifications.length) {
    const unread = state.notifications.filter(
      (item) => !state.readIds.has(item.id)
    ).length;
    setStatus(
      `Se han encontrado ${state.notifications.length} menciones (${unread} no leidas). Se actualiza cada 5 min.`,
      'ok'
    );
  } else if (options.auto) {
    setStatus('No hay menciones nuevas. Se actualiza cada 5 min.', 'ok');
  } else {
    setStatus('No se han encontrado menciones en los ultimos 90 dias.', 'ok');
  }
}

async function connectAndLoad() {
  els.userInfo.textContent = 'Conectando...';
  const test = await window.api.testConnection(state.config);
  if (test.ok) {
    els.userInfo.textContent = `Conectado como ${test.displayName || 'usuario'}`;
  } else {
    els.userInfo.textContent = 'Error de conexion';
    setStatus('No se pudo conectar: ' + test.error, 'error');
    els.refreshBtn.disabled = false;
    return;
  }
  els.refreshBtn.disabled = false;
  els.searchBtn.disabled = false;
  await loadNotifications({ silent: true });
  startAutoRefresh();
}

function switchSettingsTab(tabName) {
  const target = tabName || 'jira';
  document.querySelectorAll('.settings-nav-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.tab === target);
  });
  document.querySelectorAll('.settings-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.dataset.panel !== target);
  });
}

function openModal(defaultTab) {
  els.formMessage.textContent = '';
  els.formMessage.className = 'form-message';
  if (state.config) {
    els.baseUrl.value = state.config.baseUrl || '';
    els.email.value = state.config.email || '';
    els.apiToken.value = state.config.apiToken || '';
    // updateUrl es fijo: GitHub Releases
    els.updateUrl.value = 'https://github.com/jlozanoDev/destajo/releases';
    els.updateUrl.readOnly = true;
    els.gitlabUrl.value = state.config.gitlabUrl || '';
    els.gitlabToken.value = state.config.gitlabToken || '';
    if (els.githubUrl) els.githubUrl.value = state.config.githubUrl || '';
    if (els.githubToken) els.githubToken.value = state.config.githubToken || '';
    applyBugConfigToForm(state.config);
  }
  // El formulario se muestra completo desde la primera vez: si no hay config
  // almacenada se pintan los valores por defecto y el atajo capturado se envia
  // (sin esto, en una instalacion nueva se perdia lo que el usuario eligio).
  if (!state.config) applyBugConfigToForm(null);
  state.bugSettingsLoaded = true;
  updateGitTestButtons();
  switchSettingsTab(typeof defaultTab === 'string' ? defaultTab : 'jira');
  els.modal.classList.remove('hidden');
  els.baseUrl.focus();
}

function closeModal() {
  els.modal.classList.add('hidden');
  if (state.returnToCopyModal) {
    state.returnToCopyModal = false;
    els.includeMrCheckbox.checked = false;
    if (els.gitProviderTabs) els.gitProviderTabs.classList.add('hidden');
    setGitlabSelectionVisible(false);
    setGithubSelectionVisible(false);
    els.copyModal.classList.remove('hidden');
  }
}

// Vuelve a la modal de copia tras configurar GitLab o GitHub dejando el check activo y
// los selectores visibles; no hace nada si la configuracion se abrio sola.
function restoreCopyModalAfterGitSetup(savedConfig) {
  if (!state.returnToCopyModal) return false;
  state.returnToCopyModal = false;
  els.modal.classList.add('hidden');
  els.copyModal.classList.remove('hidden');
  els.includeMrCheckbox.checked = true;

  // El payload recien guardado manda sobre la config releida: el proceso principal
  // normaliza las URLs y la relectura puede no reflejar todavia lo que se acaba de
  // guardar. Aqui solo se decide que proveedor hay activo; las peticiones usan
  // state.config.
  const cfg = { ...(state.config || {}), ...(savedConfig || {}) };
  const hasGitlab = !!(cfg.gitlabUrl && cfg.gitlabToken);
  const hasGithub = !!(cfg.githubToken);

  if (hasGitlab || hasGithub) {
    if (els.gitProviderTabs) {
      els.gitProviderTabs.classList.toggle('hidden', !(hasGitlab && hasGithub));
    }
    document.querySelectorAll('.provider-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.provider === state.gitProvider);
    });
    if (state.gitProvider === 'github' && hasGithub) {
      setGithubSelectionVisible(true);
      loadGitHubRepos();
    } else {
      state.gitProvider = 'gitlab';
      setGitlabSelectionVisible(true);
      loadGitlabProjects();
    }
  }

  return true;
}

function showNotConfigured() {
  els.mentionsEmpty.classList.remove('hidden');
  els.mentionsEmpty.querySelector('h2').textContent = 'Configura tu cuenta de Jira';
  els.mentionsEmpty.querySelector('p').textContent =
    'Pulsa en "Configuracion" e introduce la URL de tu Jira, tu email y tu API token para empezar a ver tus notificaciones.';
  els.mentionsList.innerHTML = '';
  els.userInfo.textContent = 'Sin conectar';
  els.refreshBtn.disabled = true;
  els.searchBtn.disabled = true;
}

// Las pestanas de la modal de incidencias reutilizan la clase filter-tab: se
// descarta cualquier ficha sin data-filter para no pisar state.filter.
document.querySelectorAll('.filter-tab').forEach((tab) => {
  if (!tab.dataset.filter) return;
  tab.addEventListener('click', () => {
    state.filter = tab.dataset.filter;
    renderDashboard();
  });
});

if (els.markAllReadBtn) {
  els.markAllReadBtn.addEventListener('click', () => {
    state.notifications.forEach((item) => state.readIds.add(item.id));
    persistReadIds();
    renderDashboard();
  });
}

els.settingsBtn.addEventListener('click', openModal);
els.cancelBtn.addEventListener('click', closeModal);
els.modal.addEventListener('click', (e) => {
  if (e.target === els.modal) closeModal();
});

// Ejecuta una prueba de conexion y muestra el resultado junto a su boton.
async function runConnectionTest(button, statusEl, request, isComplete, missingText, restore) {
  if (!button || !statusEl) return;
  const config = currentFormConfig();
  if (!isComplete(config)) {
    showTransientMessage(statusEl, missingText, 'error');
    return;
  }
  showTransientMessage(statusEl, 'Probando conexion...', '');
  button.disabled = true;
  try {
    const result = await request(config);
    if (result && result.ok) {
      showTransientMessage(statusEl, `Conexion correcta: ${result.displayName || 'usuario'}`, 'ok');
    } else {
      showTransientMessage(statusEl, 'Error: ' + ((result && result.error) || 'desconocido'), 'error');
    }
  } catch (err) {
    showTransientMessage(statusEl, 'Error: ' + err.message, 'error');
  } finally {
    if (restore) restore();
  }
}

els.testBtn.addEventListener('click', async () => {
  await runConnectionTest(
    els.testBtn,
    els.jiraTestStatus,
    (config) => window.api.testConnection(config),
    (config) => !!(config.baseUrl && config.apiToken),
    'Introduce la URL y el API token.',
    () => {
      els.testBtn.disabled = false;
    }
  );
});

if (els.testGitlabConnectionBtn) {
  els.testGitlabConnectionBtn.addEventListener('click', async () => {
    await runConnectionTest(
      els.testGitlabConnectionBtn,
      els.gitlabTestStatus,
      (config) => window.api.testGitlabConnection(config),
      (config) => !!(config.gitlabUrl && config.gitlabToken),
      'Introduce la URL y el token de GitLab.',
      updateGitTestButtons
    );
  });
}

if (els.testGithubConnectionBtn) {
  els.testGithubConnectionBtn.addEventListener('click', async () => {
    await runConnectionTest(
      els.testGithubConnectionBtn,
      els.githubTestStatus,
      (config) => window.api.testGithubConnection(config),
      (config) => !!config.githubToken,
      'Introduce el token de GitHub.',
      updateGitTestButtons
    );
  });
}

// Al escribir credenciales los botones se habilitan solos.
[els.gitlabUrl, els.gitlabToken, els.githubUrl, els.githubToken].forEach((input) => {
  if (input) input.addEventListener('input', updateGitTestButtons);
});

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return value + ' B';
  const mb = value / (1024 * 1024);
  return (mb >= 100 ? mb.toFixed(0) : mb.toFixed(1)) + ' MB';
}

// El progreso de la descarga lo manda el proceso principal por el canal
// 'updater:status'. El panel de Ajustes y la barra de estado de la ventana
// muestran lo mismo, para que se vea aunque el panel este cerrado.
function setUpdaterStatus(phase, info = {}) {
  state.updater = Object.assign({}, state.updater, { phase }, info);
  renderUpdaterStatus();
}

function renderUpdaterStatus() {
  const updater = state.updater;
  let text = '';
  let tone = '';
  if (updater.phase === 'checking') {
    text = 'Buscando actualizaciones...';
  } else if (updater.phase === 'available') {
    text = `Nueva version: ${updater.version}. Descargando...`;
  } else if (updater.phase === 'progress') {
    text =
      `Descargando... ${updater.percent}% ` +
      `(${formatBytes(updater.transferred)} de ${formatBytes(updater.total)})`;
  } else if (updater.phase === 'downloaded') {
    text = `Version ${updater.version} descargada. Se instalara ahora.`;
    tone = 'ok';
  } else if (updater.phase === 'error') {
    text = 'Error: ' + (updater.error || 'no se pudo actualizar');
    tone = 'error';
  } else if (updater.phase === 'latest') {
    text = 'Ya tienes la ultima version';
    tone = 'ok';
  }
  els.updateCheckStatus.textContent = text;
  els.updateCheckStatus.className = 'update-check-status' + (tone ? ' ' + tone : '');
  if (els.updateProgress) {
    const active = updater.phase === 'available' || updater.phase === 'progress';
    els.updateProgress.classList.toggle('hidden', !active);
    els.updateProgress.value = active ? updater.percent : 0;
  }
}

function handleUpdaterStatus(payload) {
  const data = payload || {};
  const phase = data.phase || 'idle';
  if (phase === 'available') {
    setUpdaterStatus('available', { version: data.version || '' });
    return;
  }
  if (phase === 'progress') {
    setUpdaterStatus('progress', {
      percent: Math.max(0, Math.min(100, Math.round(Number(data.percent) || 0))),
      transferred: Number(data.transferred) || 0,
      total: Number(data.total) || 0,
    });
    setStatus('Descargando actualizacion... ' + state.updater.percent + '%', 'ok');
    return;
  }
  if (phase === 'downloaded') {
    setUpdaterStatus('downloaded', { version: data.version || '' });
    setStatus('Actualizacion lista. Se instalara ahora.', 'ok');
    return;
  }
  if (phase === 'error') {
    setUpdaterStatus('error', { error: data.error || '' });
  }
}

els.checkUpdatesBtn.addEventListener('click', async () => {
  els.checkUpdatesBtn.disabled = true;
  setUpdaterStatus('checking');
  try {
    const result = await window.api.checkForUpdates();
    if (result.error) {
      setUpdaterStatus('error', { error: result.error });
    } else if (result.updateInfo) {
      // El proceso principal ya aviso de la version y del progreso: solo se
      // rellena el panel si aun no ha llegado ese aviso.
      if (state.updater.phase !== 'downloaded') {
        setUpdaterStatus('available', { version: result.updateInfo.version });
      }
    } else {
      setUpdaterStatus('latest');
    }
    els.checkUpdatesBtn.disabled = false;
  } catch (err) {
    setUpdaterStatus('error', { error: err.message });
    els.checkUpdatesBtn.disabled = false;
  }
});

els.configForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const config = currentFormConfig();
  if (!config.baseUrl || !config.apiToken) {
    setFormMessage('Introduce la URL y el API token.', 'error');
    return;
  }

  const result = await window.api.saveConfig(config);
  if (!result || !result.ok) {
    setFormMessage('Error al guardar: ' + ((result && result.error) || 'desconocido'), 'error');
    return;
  }
  state.config = (await window.api.getConfig()) || config;
  state.seenIds = null;
  if (result.hotkeyError) {
    // El resto de ajustes si se guardo: se muestra el atajo que sigue activo y
    // la modal queda abierta para probar otra combinacion.
    applyBugConfigToForm(state.config);
    setFormMessage(result.hotkeyError, 'error');
  } else {
    const resumed = restoreCopyModalAfterGitSetup(config);
    if (!resumed) closeModal();
  }
  els.refreshBtn.disabled = false;
  await connectAndLoad();
});

els.saveGitlabCredentialsBtn.addEventListener('click', async () => {
  const config = currentFormConfig();
  if (!config.gitlabUrl || !config.gitlabToken) {
    setFormMessage('Introduce la URL y el token de GitLab.', 'error');
    return;
  }
  const result = await window.api.saveConfig(config);
  if (!result || !result.ok) {
    setFormMessage(
      'Error al guardar las credenciales: ' + ((result && result.error) || 'desconocido'),
      'error'
    );
    return;
  }
  state.config = (await window.api.getConfig()) || config;
  setFormMessage('Credenciales de GitLab guardadas.', 'ok');
  updateGitTestButtons();
  restoreCopyModalAfterGitSetup(config);
});

els.removeGitlabCredentialsBtn.addEventListener('click', async () => {
  const config = currentFormConfig();
  config.gitlabUrl = '';
  config.gitlabToken = '';
  const result = await window.api.saveConfig(config);
  if (!result || !result.ok) {
    setFormMessage(
      'Error al eliminar las credenciales: ' + ((result && result.error) || 'desconocido'),
      'error'
    );
    return;
  }
  state.config = (await window.api.getConfig()) || config;
  els.gitlabUrl.value = '';
  els.gitlabToken.value = '';
  setFormMessage('Credenciales de GitLab eliminadas.', 'ok');
  updateGitTestButtons();
});

if (els.saveGithubCredentialsBtn) {
  els.saveGithubCredentialsBtn.addEventListener('click', async () => {
    const config = currentFormConfig();
    if (!config.githubToken) {
      setFormMessage('Introduce el token de GitHub.', 'error');
      return;
    }
    const result = await window.api.saveConfig(config);
    if (!result || !result.ok) {
      setFormMessage(
        'Error al guardar las credenciales: ' + ((result && result.error) || 'desconocido'),
        'error'
      );
      return;
    }
    state.config = (await window.api.getConfig()) || config;
    setFormMessage('Credenciales de GitHub guardadas.', 'ok');
    updateGitTestButtons();
    restoreCopyModalAfterGitSetup(config);
  });
}

if (els.removeGithubCredentialsBtn) {
  els.removeGithubCredentialsBtn.addEventListener('click', async () => {
    const config = currentFormConfig();
    config.githubUrl = '';
    config.githubToken = '';
    const result = await window.api.saveConfig(config);
    if (!result || !result.ok) {
      setFormMessage(
        'Error al eliminar las credenciales: ' + ((result && result.error) || 'desconocido'),
        'error'
      );
      return;
    }
    state.config = (await window.api.getConfig()) || config;
    if (els.githubUrl) els.githubUrl.value = '';
    if (els.githubToken) els.githubToken.value = '';
    setFormMessage('Credenciales de GitHub eliminadas.', 'ok');
    updateGitTestButtons();
  });
}

if (els.settingsBackBtn) {
  els.settingsBackBtn.addEventListener('click', closeModal);
}

document.querySelectorAll('.settings-nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    if (item.dataset.tab) switchSettingsTab(item.dataset.tab);
  });
});

els.refreshBtn.addEventListener('click', () => loadNotifications());

// ---------------------------------------------------------------------------
// Buscador de tareas y modal de copia para OpenCode
// ---------------------------------------------------------------------------

function setSearchMessage(message, type) {
  els.searchMessage.textContent = message || '';
  els.searchMessage.className = 'form-message ' + (type || '');
}

function setCopyMessage(message, type) {
  els.copyMessage.textContent = message || '';
  els.copyMessage.className = 'form-message ' + (type || '');
}

function setGitlabMessage(message, type) {
  els.gitlabMessage.textContent = message || '';
  els.gitlabMessage.className = 'form-message ' + (type || '');
}

function setGithubMessage(message, type) {
  els.githubMessage.textContent = message || '';
  els.githubMessage.className = 'form-message ' + (type || '');
}

function openSearchModal() {
  searchCombo.reset();
  setSearchMessage(
    state.config ? '' : 'Configura Jira primero.',
    state.config ? '' : 'error'
  );
  els.searchModal.classList.remove('hidden');
  els.searchInput.focus();
}

function closeSearchModal() {
  searchCombo.reset();
  els.searchModal.classList.add('hidden');
}

function closeCopyModal() {
  els.copyModal.classList.add('hidden');
  state.copyData = null;
}

// Contenido de cada opcion del combo del buscador: clave, resumen, estado y
// fecha en una sola fila, con el resumen truncado.
function renderSearchOption(item, option) {
  option.classList.add('result-option');

  const key = document.createElement('span');
  key.className = 'issue-key';
  key.textContent = item.key;
  option.appendChild(key);

  const summary = document.createElement('span');
  summary.className = 'search-result-summary';
  summary.textContent = item.summary;
  option.appendChild(summary);

  if (item.status) {
    const status = document.createElement('span');
    status.className = 'badge';
    status.textContent = item.status;
    option.appendChild(status);
  }

  const updated = document.createElement('span');
  updated.className = 'search-result-date';
  updated.textContent = formatDate(item.updated);
  option.appendChild(updated);
}

function copyRow(label, preview, checked, disabled, onChange) {
  const row = document.createElement('label');
  row.className = 'copy-row' + (disabled ? ' disabled' : '');

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.className = 'read-check';
  check.checked = checked;
  check.disabled = disabled;
  check.addEventListener('change', () => onChange(check.checked));
  row.appendChild(check);

  const text = document.createElement('span');
  text.className = 'copy-row-text';

  const name = document.createElement('span');
  name.className = 'copy-row-label';
  name.textContent = label;
  text.appendChild(name);

  if (preview) {
    const previewEl = document.createElement('span');
    previewEl.className = 'copy-row-preview';
    previewEl.textContent = preview;
    text.appendChild(previewEl);
  }

  row.appendChild(text);
  return row;
}

function renderCopyLists() {
  const data = state.copyData;
  if (!data) return;

  els.copySections.innerHTML = '';
  els.copyComments.innerHTML = '';

  for (const section of data.sections || []) {
    const disabled = !!section.empty;
    const row = copyRow(
      section.label,
      disabled ? 'sin contenido' : section.preview,
      !disabled && state.selectedSections.has(section.id),
      disabled,
      (checked) => {
        if (checked) state.selectedSections.add(section.id);
        else state.selectedSections.delete(section.id);
      }
    );
    els.copySections.appendChild(row);
  }

  const comments = data.comments || [];
  if (!comments.length) {
    const empty = document.createElement('p');
    empty.className = 'copy-note';
    empty.textContent = 'Esta tarea no tiene comentarios.';
    els.copyComments.appendChild(empty);
  } else {
    for (const comment of comments) {
      const author = comment.author || 'Sin autor';
      const when = formatDate(comment.created);
      const row = copyRow(
        when ? `${author} · ${when}` : author,
        comment.preview,
        state.selectedComments.has(comment.id),
        false,
        (checked) => {
          if (checked) state.selectedComments.add(comment.id);
          else state.selectedComments.delete(comment.id);
        }
      );
      els.copyComments.appendChild(row);
    }
  }

  const attachments = data.attachments || [];
  if (attachments.length) {
    els.copyAttachmentsNote.textContent = `Se descargaran ${attachments.length} archivo(s) adjunto(s) a la carpeta de la aplicacion para enlazarlos en la copia.`;
    els.copyAttachmentsNote.classList.remove('hidden');
  } else {
    els.copyAttachmentsNote.classList.add('hidden');
  }
}

// ---------------------------------------------------------------------------
// Buscadores de proyecto y ramas de GitLab. El texto se envia a GitLab con el
// parametro `search` (con retardo) y se muestra lo que devuelve, en lugar de
// descargar todas las paginas y filtrar aqui.
// ---------------------------------------------------------------------------

const COMBO_VISIBLE = 12;
const COMBO_NO_MATCH = 'Sin coincidencias';
const COMBO_PAGE_SIZE = 100;
const COMBO_SEARCH_DEBOUNCE_MS = 250;

function createCombo(input, list, options) {
  const combo = {
    input,
    list,
    label: options.label,
    fetchItems: options.fetchItems,
    onChange: options.onChange || null,
    prerequisite: options.prerequisite || null,
    renderOption: options.renderOption || null,
    onResults: options.onResults || null,
    setMessage: options.setMessage || (() => {}),
    isActive: options.isActive || (() => true),
    session: options.session || (() => 0),
    minChars: options.minChars || 0,
    visible: options.visible || COMBO_VISIBLE,
    commitOnBlur: options.commitOnBlur !== false,
    keepTypedOnEscape: options.keepTypedOnEscape === true,
    disableWhenInactive: options.disableWhenInactive === true,
    closeOnError: options.closeOnError === true,
    items: [],
    shown: [],
    selected: null,
    active: -1,
    open: false,
    seq: 0,
    timer: null,
  };

  // Las sugerencias ya vienen filtradas por el servidor.
  combo.matches = () => combo.items.slice(0, combo.visible);

  combo.render = () => {
    combo.list.innerHTML = '';
    if (!combo.open) {
      combo.shown = [];
      combo.active = -1;
      return;
    }
    combo.shown = combo.matches();
    if (!combo.shown.length) {
      const empty = document.createElement('li');
      empty.className = 'combo-empty';
      empty.textContent = COMBO_NO_MATCH;
      combo.list.appendChild(empty);
      combo.active = -1;
      return;
    }
    if (combo.active >= combo.shown.length) combo.active = combo.shown.length - 1;
    combo.shown.forEach((item, index) => {
      const option = document.createElement('li');
      option.className = 'combo-option';
      if (index === combo.active) option.classList.add('active');
      if (combo.selected && combo.selected.value === item.value) {
        option.classList.add('selected');
      }
      option.setAttribute('role', 'option');
      option.setAttribute(
        'aria-selected',
        String(!!(combo.selected && combo.selected.value === item.value))
      );
      if (combo.renderOption) combo.renderOption(item, option);
      else option.textContent = item.label;
      option.addEventListener('mousedown', (event) => {
        if (event && event.preventDefault) event.preventDefault();
        combo.choose(item);
      });
      combo.list.appendChild(option);
    });
  };

  combo.setOpen = (open) => {
    combo.open = open;
    combo.list.classList.toggle('hidden', !open);
    combo.input.setAttribute('aria-expanded', open ? 'true' : 'false');
    combo.render();
  };

  combo.apply = (item) => {
    combo.selected = item || null;
    combo.input.value = item ? item.label : '';
    combo.active = -1;
  };

  combo.choose = (item) => {
    if (!item) return;
    combo.apply(item);
    combo.setOpen(false);
    if (combo.onChange) combo.onChange(item);
  };

  // El campo se puede editar mientras el panel esté abierto y tenga algo que
  // buscar: sin proyecto no hay ramas que listar, pero un fallo de red no debe
  // bloquear el reintento.
  combo.ready = () => (combo.prerequisite ? !!combo.prerequisite() : true);
  combo.refreshDisabled = () => {
    if (!combo.disableWhenInactive) return;
    if (!combo.isActive()) {
      combo.input.disabled = true;
      return;
    }
    combo.input.disabled = !(combo.items.length > 0 || combo.ready());
  };

  // Lista fijada por el codigo (primera pagina o reset): manda sobre el campo.
  combo.applyItems = (items) => {
    combo.items = Array.isArray(items) ? items : [];
    combo.apply(null);
    combo.setOpen(false);
    combo.refreshDisabled();
  };

  // Respuesta de una busqueda: respeta lo escrito y la eleccion si sigue viable.
  combo.applySearchItems = (items, truncated) => {
    combo.items = Array.isArray(items) ? items : [];
    combo.refreshDisabled();
    if (truncated) {
      combo.setMessage(
        `Se muestran solo los primeros ${COMBO_PAGE_SIZE} resultados; escribe un texto mas concreto.`,
        'error'
      );
    }
    if (combo.selected && !combo.items.some((item) => item.value === combo.selected.value)) {
      combo.selected = null;
    }
    combo.shown = [];
    combo.active = -1;
    if (combo.open) combo.render();
  };

  // Deja el campo como nuevo: sin texto, sin eleccion y sin respuestas en vuelo.
  combo.applyQuery = () => {
    combo.seq += 1;
    if (combo.timer) {
      clearTimeout(combo.timer);
      combo.timer = null;
    }
    combo.items = [];
    combo.apply(null);
    combo.setOpen(false);
    combo.refreshDisabled();
  };

  combo.reset = combo.applyQuery;

  // Busca en GitLab. `immediate` salta el retardo (carga inicial y al copiar).
  combo.request = (query, immediate) => {
    const seq = ++combo.seq;
    const session = combo.session();
    if (combo.timer) {
      clearTimeout(combo.timer);
      combo.timer = null;
    }
    const run = async () => {
      combo.timer = null;
      let result;
      try {
        result = await combo.fetchItems(String(query || ''));
      } catch (err) {
        result = { ok: false, error: err.message };
      }
      if (seq !== combo.seq || session !== combo.session()) return;
      if (!combo.isActive()) return;
      if (!result.ok) {
        combo.applySearchItems([], false);
        if (combo.closeOnError) combo.setOpen(false);
        combo.setMessage(`Error al consultar ${combo.label}: ${result.error}`, 'error');
        return result;
      }
      combo.applySearchItems(result.items, result.truncated);
      if (combo.onResults) combo.onResults(result, combo.items);
      return result;
    };
    if (immediate) return run();
    return new Promise((resolve) => {
      combo.timer = setTimeout(() => {
        run().then(resolve, resolve);
      }, COMBO_SEARCH_DEBOUNCE_MS);
    });
  };

  combo.search = async (query, options = {}) => {
    const term = String(query || '').trim();
    combo.selected = null;
    combo.input.value = term;
    combo.active = -1;
    combo.refreshDisabled();
    combo.setOpen(options.open !== false);

    const result = await combo.request(term, options.immediate !== false);
    if (!result || !result.ok || options.selectExact !== true) return result;

    const exact = combo.items.find(
      (item) => item.label.trim().toLowerCase() === term.toLowerCase()
    );
    if (exact) combo.choose(exact);
    return result;
  };

  // Solo texto escrito: vale si es el nombre exacto de una sugerencia. Si la
  // lista esta cerrada se pide a GitLab antes de decidir.
  combo.commitTyped = async () => {
    const text = combo.input.value.trim();
    if (!text) {
      combo.apply(null);
      combo.render();
      return null;
    }
    const exact = (items) =>
      (items || []).find((item) => item.label.toLowerCase() === text.toLowerCase()) || null;

    let match = exact(combo.items);
    if (!match && !combo.open) {
      await combo.request(text, true);
      match = exact(combo.items);
    }
    if (match) {
      if (!combo.selected || combo.selected.value !== match.value) {
        combo.selected = match;
        combo.input.value = match.label;
        combo.render();
        if (combo.onChange) combo.onChange(match);
      }
      return match;
    }
    if (combo.selected) {
      combo.selected = null;
      combo.render();
    }
    return null;
  };

  combo.input.addEventListener('input', () => {
    combo.selected = null;
    combo.active = -1;
    const term = combo.input.value.trim();
    if (term.length < combo.minChars) {
      combo.seq += 1;
      if (combo.timer) {
        clearTimeout(combo.timer);
        combo.timer = null;
      }
      combo.items = [];
      combo.setOpen(false);
      combo.setMessage(
        term ? `Escribe al menos ${combo.minChars} caracteres.` : '',
        term ? 'error' : ''
      );
      return;
    }
    combo.setOpen(true);
    combo.request(term, false);
  });
  combo.input.addEventListener('focus', () => {
    if (combo.input.value.trim().length >= combo.minChars) combo.setOpen(true);
  });
  combo.input.addEventListener('blur', () => {
    combo.setOpen(false);
    if (combo.commitOnBlur) combo.commitTyped();
  });
  combo.input.addEventListener('keydown', (event) => {
    const key = event && event.key;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (event.preventDefault) event.preventDefault();
      if (!combo.open) combo.setOpen(true);
      if (!combo.shown.length) return;
      const last = combo.shown.length - 1;
      if (key === 'ArrowDown') combo.active = combo.active < 0 ? 0 : Math.min(combo.active + 1, last);
      else combo.active = combo.active < 0 ? last : Math.max(combo.active - 1, 0);
      combo.render();
      return;
    }
    if (key === 'Enter') {
      if (event.preventDefault) event.preventDefault();
      if (combo.open && combo.active >= 0 && combo.shown[combo.active]) {
        combo.choose(combo.shown[combo.active]);
        return;
      }
      const onlyMatch = combo.open && combo.matches().length === 1 ? combo.matches()[0] : null;
      if (onlyMatch) {
        combo.choose(onlyMatch);
        return;
      }
      combo.setOpen(false);
      combo.commitTyped();
      return;
    }
    if (key === 'Escape') {
      if (event.preventDefault) event.preventDefault();
      if (combo.keepTypedOnEscape) {
        combo.setOpen(false);
        return;
      }
      combo.apply(combo.selected);
      combo.setOpen(false);
    }
  });

  combo.setOpen(false);
  return combo;
}

// Opciones comunes de los combos de GitLab: solo cuentan cuando el panel de MR
// esta abierto, y cualquier cambio de sesion invalida las respuestas en vuelo.
const gitlabComboBase = (extra) =>
  Object.assign(
    {
      isActive: () =>
        els.includeMrCheckbox.checked && !els.gitlabSelection.classList.contains('hidden'),
      session: () => state.gitlabSession,
      setMessage: setGitlabMessage,
      disableWhenInactive: true,
    },
    extra
  );

const gitlabProjectCombo = createCombo(
  els.gitlabProjectInput,
  els.gitlabProjectList,
  gitlabComboBase({
    // El texto del error de proyectos se mantiene igual que antes de la busqueda.
    label: 'GitLab',
    fetchItems: fetchGitlabProjectItems,
    onChange: (project) => loadGitlabBranches(project.value),
  })
);
const gitlabSourceCombo = createCombo(
  els.gitlabSourceBranchInput,
  els.gitlabSourceBranchList,
  gitlabComboBase({
    label: 'las ramas',
    fetchItems: (term) => fetchGitlabBranchItems(term),
    prerequisite: () => !!gitlabProjectCombo.selected,
  })
);
const gitlabTargetCombo = createCombo(
  els.gitlabTargetBranchInput,
  els.gitlabTargetBranchList,
  gitlabComboBase({
    label: 'las ramas',
    fetchItems: (term) => fetchGitlabBranchItems(term),
    prerequisite: () => !!gitlabProjectCombo.selected,
  })
);
const gitlabCombos = [gitlabProjectCombo, gitlabSourceCombo, gitlabTargetCombo];

// ---------------------------------------------------------------------------
// Buscadores de repositorio y ramas de GitHub. Mismo patron que GitLab.
// ---------------------------------------------------------------------------

async function fetchGitHubRepoItems(term) {
  const result = await window.api.getGithubRepos(state.config, term);
  if (!result || !result.ok) {
    return { ok: false, error: (result && result.error) || 'respuesta no valida' };
  }
  return {
    ok: true,
    truncated: !!result.truncated,
    items: (result.repos || []).map((repo) => ({
      value: repo.fullName || repo.name,
      label: repo.fullName || repo.name,
    })),
  };
}

async function fetchGitHubBranchItems(term) {
  const repo = githubRepoCombo.selected;
  if (!repo) return { ok: true, items: [], truncated: false };
  const result = await window.api.getGithubBranches(state.config, repo.value, term);
  if (!result || !result.ok) {
    return { ok: false, error: (result && result.error) || 'respuesta no valida' };
  }
  return {
    ok: true,
    truncated: !!result.truncated,
    items: (result.branches || []).map((b) => ({ value: b.name, label: b.name })),
  };
}

const githubComboBase = (extra) =>
  Object.assign(
    {
      isActive: () =>
        els.includeMrCheckbox.checked && !els.githubSelection.classList.contains('hidden'),
      session: () => state.githubSession,
      setMessage: setGithubMessage,
      disableWhenInactive: true,
    },
    extra
  );

const githubRepoCombo = createCombo(
  els.githubRepoInput,
  els.githubRepoList,
  githubComboBase({
    label: 'GitHub',
    fetchItems: fetchGitHubRepoItems,
    onChange: (repo) => loadGitHubBranches(repo.value),
  })
);
const githubSourceCombo = createCombo(
  els.githubSourceBranchInput,
  els.githubSourceBranchList,
  githubComboBase({
    label: 'las ramas',
    fetchItems: (term) => fetchGitHubBranchItems(term),
    prerequisite: () => !!githubRepoCombo.selected,
  })
);
const githubTargetCombo = createCombo(
  els.githubTargetBranchInput,
  els.githubTargetBranchList,
  githubComboBase({
    label: 'las ramas',
    fetchItems: (term) => fetchGitHubBranchItems(term),
    prerequisite: () => !!githubRepoCombo.selected,
  })
);
const githubCombos = [githubRepoCombo, githubSourceCombo, githubTargetCombo];

// ---------------------------------------------------------------------------
// Buscador de tareas: el mismo combo que GitLab, alimentado por jira:searchIssues
// ---------------------------------------------------------------------------

const SEARCH_EMPTY_HINT =
  'Sin coincidencias. Prueba con otra descripcion o con la clave completa.';

function issueItem(issue) {
  return Object.assign({}, issue, {
    label: `${issue.key} — ${issue.summary}`,
    value: issue.key,
  });
}

const searchCombo = createCombo(els.searchInput, els.searchList, {
  label: 'Jira',
  minChars: SEARCH_MIN_CHARS,
  visible: 8,
  commitOnBlur: false,
  keepTypedOnEscape: true,
  closeOnError: true,
  setMessage: setSearchMessage,
  fetchItems: async (term) => {
    if (!state.config) return { ok: true, items: [] };
    let result;
    try {
      result = await window.api.searchIssues(state.config, term);
    } catch (err) {
      return { ok: false, error: err.message };
    }
    if (!result.ok) return { ok: false, error: result.error };
    return {
      ok: true,
      items: (result.results || []).map(issueItem),
      notice: result.error || '',
    };
  },
  renderOption: renderSearchOption,
  onResults: (result, items) => {
    if (result.notice && !items.length) {
      setSearchMessage(result.notice, 'error');
      return;
    }
    if (items.length) {
      setSearchMessage(
        `${items.length} coincidencia${items.length === 1 ? '' : 's'}.`,
        'ok'
      );
      return;
    }
    setSearchMessage(SEARCH_EMPTY_HINT, 'error');
  },
  onChange: (item) => {
    closeSearchModal();
    openCopyModal(item.value, item.summary);
  },
});

function projectLabel(project) {
  return project.pathWithNamespace || project.name || String(project.id);
}

function branchItems(branches) {
  return (branches || []).map((branch) => ({ value: branch.name, label: branch.name }));
}

async function fetchGitlabProjectItems(term) {
  const result = await window.api.getGitlabProjects(state.config, term);
  if (!result || !result.ok) {
    return { ok: false, error: (result && result.error) || 'respuesta no valida' };
  }
  return {
    ok: true,
    truncated: !!result.truncated,
    items: (result.projects || []).map((project) => ({
      value: String(project.id),
      label: projectLabel(project),
    })),
  };
}

// Las ramas pertenecen al proyecto elegido; sin proyecto no hay busqueda.
async function fetchGitlabBranchItems(term) {
  const project = gitlabProjectCombo.selected;
  if (!project) return { ok: true, items: [], truncated: false };
  const result = await window.api.getGitlabBranches(state.config, project.value, term);
  if (!result || !result.ok) {
    return { ok: false, error: (result && result.error) || 'respuesta no valida' };
  }
  return { ok: true, truncated: !!result.truncated, items: branchItems(result.branches) };
}

function noteTruncated(truncated) {
  if (!truncated) return false;
  setGitlabMessage(
    `Se muestran solo los primeros ${COMBO_PAGE_SIZE} resultados; escribe un texto mas concreto.`,
    'error'
  );
  return true;
}

function setGitlabSelectionVisible(visible) {
  state.gitlabSession += 1;
  els.gitlabSelection.classList.toggle('hidden', !visible);
  setGitlabMessage('', '');
  gitlabProjectCombo.reset();
  gitlabSourceCombo.reset();
  gitlabTargetCombo.reset();
}

function setGithubSelectionVisible(visible) {
  state.githubSession += 1;
  els.githubSelection.classList.toggle('hidden', !visible);
  setGithubMessage('', '');
  githubRepoCombo.reset();
  githubSourceCombo.reset();
  githubTargetCombo.reset();
}

// Primera pagina de proyectos: al abrir el panel y al volver de la configuracion.
function loadGitlabProjects() {
  setGitlabMessage('Consultando proyectos de GitLab...', '');
  return gitlabProjectCombo.request('', true);
}

// Al elegir proyecto se inicia la busqueda por defecto para cada rama:
// la clave Jira en origen y `develop` en destino.
async function loadGitlabBranches(projectId) {
  gitlabSourceCombo.reset();
  gitlabTargetCombo.reset();
  const session = state.gitlabSession;
  if (!projectId) {
    setGitlabMessage('', '');
    return;
  }

  const issueKey =
    state.copyData && state.copyData.issue
      ? String(state.copyData.issue.key || '').trim()
      : '';
  if (!issueKey) {
    setGitlabMessage('No se pudo obtener la clave Jira para buscar la rama de origen.', 'error');
    return;
  }

  const [sourceResult, targetResult] = await Promise.all([
    gitlabSourceCombo.search(issueKey, { immediate: true, open: true, selectExact: true }),
    gitlabTargetCombo.search('develop', { immediate: true, open: true, selectExact: true }),
  ]);
  if (session !== state.gitlabSession || !els.includeMrCheckbox.checked) return;

  if (
    (sourceResult && sourceResult.truncated) ||
    (targetResult && targetResult.truncated)
  ) {
    noteTruncated(true);
    return;
  }
  if (!sourceResult || !sourceResult.ok || !targetResult || !targetResult.ok) return;
  setGitlabMessage(
    `Búsquedas predeterminadas: origen ${issueKey}, destino develop. Escribe para ajustar cualquiera.`,
    'ok'
  );
}

function openGitlabSettingsForCopy() {
  state.returnToCopyModal = true;
  els.copyModal.classList.add('hidden');
  openModal('git');
  setFormMessage('Configura la URL y el token de GitLab para obtener el MR.', '');
  els.gitlabUrl.focus();
}

function openGithubSettingsForCopy() {
  state.returnToCopyModal = true;
  els.copyModal.classList.add('hidden');
  openModal('git');
  setFormMessage('Configura el token de GitHub para obtener el PR.', '');
  if (els.githubToken) els.githubToken.focus();
}

// Primera pagina de repositorios de GitHub al abrir el panel.
function loadGitHubRepos() {
  setGithubMessage('Consultando repositorios de GitHub...', '');
  return githubRepoCombo.request('', true);
}

// Al elegir repositorio se buscan las ramas: origen por clave Jira y destino main/develop.
async function loadGitHubBranches(repoFullName) {
  githubSourceCombo.reset();
  githubTargetCombo.reset();
  const session = state.githubSession;
  if (!repoFullName) {
    setGithubMessage('', '');
    return;
  }

  const issueKey =
    state.copyData && state.copyData.issue
      ? String(state.copyData.issue.key || '').trim()
      : '';
  if (!issueKey) {
    setGithubMessage('No se pudo obtener la clave Jira para buscar la rama de origen.', 'error');
    return;
  }

  const [sourceResult, targetResult] = await Promise.all([
    githubSourceCombo.search(issueKey, { immediate: true, open: true, selectExact: true }),
    githubTargetCombo.search('main', { immediate: true, open: true, selectExact: true }),
  ]);
  if (session !== state.githubSession || !els.includeMrCheckbox.checked) return;

  if (!sourceResult || !sourceResult.ok || !targetResult || !targetResult.ok) return;
  setGithubMessage(
    `Busquedas predeterminadas: origen ${issueKey}, destino main. Escribe para ajustar.`,
    'ok'
  );
}

async function openCopyModal(issueKey, summary) {
  state.copyData = null;
  state.selectedSections = new Set();
  state.selectedComments = new Set();
  state.gitProvider = 'gitlab';
  els.includeMrCheckbox.checked = false;
  if (els.gitProviderTabs) els.gitProviderTabs.classList.add('hidden');
  // Reset provider tab UI
  document.querySelectorAll('.provider-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.provider === 'gitlab');
  });
  setGitlabSelectionVisible(false);
  setGithubSelectionVisible(false);

  els.copyTitle.textContent = `Copiar ${issueKey}`;
  els.copySubtitle.textContent = summary
    ? `${issueKey} — ${summary} · Cargando...`
    : 'Cargando...';
  els.copySections.innerHTML = '';
  els.copyComments.innerHTML = '';
  els.copyAttachmentsNote.classList.add('hidden');
  setCopyMessage('', '');
  els.copyDoBtn.disabled = true;
  els.copyModal.classList.remove('hidden');

  const result = await window.api.getIssueCopyData(state.config, issueKey);

  if (!result.ok) {
    els.copySubtitle.textContent = summary ? `${issueKey} — ${summary}` : issueKey;
    setCopyMessage('Error al cargar la tarea: ' + result.error, 'error');
    return;
  }

  state.copyData = result;
  for (const section of result.sections || []) {
    if (!section.empty) state.selectedSections.add(section.id);
  }
  for (const comment of result.comments || []) {
    state.selectedComments.add(comment.id);
  }

  els.copySubtitle.textContent = `${result.issue.key} — ${result.issue.summary}`;
  renderCopyLists();
  els.copyDoBtn.disabled = false;
}

// Muestra u oculta la seccion correcta segun el proveedor activo.
function handleDiffCheckboxChange() {
  if (!els.includeMrCheckbox.checked) {
    if (els.gitProviderTabs) els.gitProviderTabs.classList.add('hidden');
    setGitlabSelectionVisible(false);
    setGithubSelectionVisible(false);
    return;
  }

  const hasGitlab = !!(state.config && state.config.gitlabUrl && state.config.gitlabToken);
  const hasGithub = !!(state.config && state.config.githubToken);

  if (!hasGitlab && !hasGithub) {
    // Sin ningun proveedor: abrir ajustes de Git
    setGitlabSelectionVisible(false);
    setGithubSelectionVisible(false);
    openGitlabSettingsForCopy();
    return;
  }

  // Mostrar tabs solo si hay dos proveedores configurados
  if (els.gitProviderTabs) {
    els.gitProviderTabs.classList.toggle('hidden', !(hasGitlab && hasGithub));
  }

  // Seleccionar proveedor: si hay uno solo, se usa ese directamente
  if (!hasGitlab && hasGithub) {
    state.gitProvider = 'github';
  } else {
    state.gitProvider = 'gitlab';
  }

  // Resetear tabs UI al proveedor activo
  document.querySelectorAll('.provider-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.provider === state.gitProvider);
  });

  if (state.gitProvider === 'github') {
    setGitlabSelectionVisible(false);
    setGithubSelectionVisible(true);
    loadGitHubRepos();
  } else {
    setGithubSelectionVisible(false);
    setGitlabSelectionVisible(true);
    loadGitlabProjects();
  }
}

els.includeMrCheckbox.addEventListener('change', handleDiffCheckboxChange);

// Tabs de proveedor dentro del copy modal
document.querySelectorAll('.provider-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const provider = tab.dataset.provider;
    if (!provider || provider === state.gitProvider) return;
    state.gitProvider = provider;
    document.querySelectorAll('.provider-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.provider === provider);
    });
    if (provider === 'github') {
      setGitlabSelectionVisible(false);
      setGithubSelectionVisible(true);
      loadGitHubRepos();
    } else {
      setGithubSelectionVisible(false);
      setGitlabSelectionVisible(true);
      loadGitlabProjects();
    }
  });
});

els.searchBtn.addEventListener('click', openSearchModal);
els.searchCancelBtn.addEventListener('click', closeSearchModal);
els.searchModal.addEventListener('click', (e) => {
  if (e.target === els.searchModal) closeSearchModal();
});

els.selectAllBtn.addEventListener('click', () => {
  const data = state.copyData;
  if (!data) return;
  for (const section of data.sections || []) {
    if (!section.empty) state.selectedSections.add(section.id);
  }
  for (const comment of data.comments || []) {
    state.selectedComments.add(comment.id);
  }
  renderCopyLists();
});

els.selectNoneBtn.addEventListener('click', () => {
  state.selectedSections = new Set();
  state.selectedComments = new Set();
  renderCopyLists();
});

els.copyCancelBtn.addEventListener('click', closeCopyModal);
els.copyModal.addEventListener('click', (e) => {
  if (e.target === els.copyModal) closeCopyModal();
});

els.copyDoBtn.addEventListener('click', async () => {
  const data = state.copyData;
  if (!data) return;

  const sections = [...state.selectedSections];
  const comments = [...state.selectedComments];
  if (!sections.length && !comments.length) {
    setCopyMessage('Selecciona al menos una seccion o un comentario.', 'error');
    return;
  }

  const includeMr = els.includeMrCheckbox.checked;
  const gitlab = { projectId: '', projectName: '', sourceBranch: '', targetBranch: '' };
  const github = { repoFullName: '', sourceBranch: '', targetBranch: '' };
  if (includeMr) {
    if (state.gitProvider === 'github') {
      await Promise.all(githubCombos.map((combo) => combo.commitTyped()));
      const repo = githubRepoCombo.selected;
      const source = githubSourceCombo.selected;
      const target = githubTargetCombo.selected;
      if (!repo) {
        setGithubMessage('Selecciona un repositorio de GitHub en la lista.', 'error');
        return;
      }
      if (!source || !target) {
        setGithubMessage('Selecciona en la lista las ramas de origen y destino.', 'error');
        return;
      }
      github.repoFullName = repo.value;
      github.sourceBranch = source.value;
      github.targetBranch = target.value;
    } else {
      // Un texto escrito solo vale si GitLab lo devuelve como nombre exacto.
      await Promise.all(gitlabCombos.map((combo) => combo.commitTyped()));
      const project = gitlabProjectCombo.selected;
      const source = gitlabSourceCombo.selected;
      const target = gitlabTargetCombo.selected;
      if (!project) {
        setGitlabMessage('Selecciona un proyecto de GitLab en la lista.', 'error');
        return;
      }
      if (!source || !target) {
        setGitlabMessage('Selecciona en la lista las ramas de origen y destino.', 'error');
        return;
      }
      gitlab.projectId = project.value;
      gitlab.projectName = project.label;
      gitlab.sourceBranch = source.value;
      gitlab.targetBranch = target.value;
    }
  }

  els.copyDoBtn.disabled = true;
  setCopyMessage('Copiando y descargando archivos...', '');
  const result = await window.api.copyIssue(state.config, {
    issueKey: data.issue.key,
    sections,
    comments,
    includeMr,
    provider: state.gitProvider,
    gitlab,
    github,
  });
  els.copyDoBtn.disabled = false;

  if (!result.ok) {
    setCopyMessage('Error: ' + result.error, 'error');
    return;
  }

  closeCopyModal();
  const parts = [];
  if (result.sections) parts.push(`${result.sections} seccion(es)`);
  if (result.comments) parts.push(`${result.comments} comentario(s)`);
  if (result.attachments) parts.push(`${result.attachments} archivo(s)`);
  if (includeMr) parts.push('diff de MR');
  let extra = '';
  if (result.failed) extra = ` (${result.failed} archivo(s) sin descargar)`;
  if (result.folder) extra += ` · Archivos en ${result.folder}`;
  setStatus(`Copiado al portapapeles: ${parts.join(', ')}.${extra}`, 'ok');
});

// ---------------------------------------------------------------------------
// Bandeja de incidencias
// ---------------------------------------------------------------------------

const BUG_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const BUG_MAX_IMAGES = 20;
const BUG_MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const BUG_MAX_LINKS = 10;
const BUG_LINK_LABELS = { slack: 'Slack', jira: 'Jira', web: 'Web', otro: 'Enlace' };
const HOTKEY_PROMPT = 'Pulsa una combinacion...';

function setBugMessage(message, type) {
  els.bugMessage.textContent = message || '';
  els.bugMessage.className = 'form-message ' + (type || '');
}

function activeBugHotkeyLabel() {
  return hotkeyLabel((state.config && state.config.bugHotkey) || DEFAULT_BUG_HOTKEY);
}

function applyBugConfigToForm(config) {
  els.bugHotkey.value = hotkeyLabel((config && config.bugHotkey) || DEFAULT_BUG_HOTKEY);
  els.bugStartAtLogin.checked = Boolean(config && config.bugStartAtLogin);
  els.taskHotkey.value = hotkeyLabel((config && config.taskHotkey) || DEFAULT_TASK_CAPTURE_HOTKEY);
}

// El campo es de solo lectura: la combinacion se captura pulsandola, no
// escribiendola, para no guardar texto que globalShortcut no acepta.
els.bugHotkey.addEventListener('focus', () => {
  els.bugHotkey.dataset.previous = els.bugHotkey.value;
  els.bugHotkey.value = HOTKEY_PROMPT;
});

els.bugHotkey.addEventListener('blur', () => {
  if (els.bugHotkey.value !== HOTKEY_PROMPT) return;
  els.bugHotkey.value = els.bugHotkey.dataset.previous || hotkeyLabel(DEFAULT_BUG_HOTKEY);
});

els.bugHotkey.addEventListener('keydown', (event) => {
  event.preventDefault();
  if (event.key === 'Escape') {
    els.bugHotkey.value = hotkeyLabel(DEFAULT_BUG_HOTKEY);
    setFormMessage('', '');
    return;
  }
  if (['Control', 'Alt', 'Shift', 'Meta'].indexOf(event.key) !== -1) return;
  const parsed = acceleratorFromEvent(event);
  const accelerator = normalizeAccelerator(
    parsed.modifiers.concat(parsed.key).join('+')
  );
  if (!accelerator) {
    setFormMessage('Combina Ctrl, Alt o Shift con una letra, un digito o una tecla F.', 'error');
    return;
  }
  els.bugHotkey.value = hotkeyLabel(accelerator);
  setFormMessage('', '');
});

// El atajo de tareas sigue el mismo patron que el de incidencias: se captura
// pulsando la combinacion, no escribiendola.
els.taskHotkey.addEventListener('focus', () => {
  els.taskHotkey.dataset.previous = els.taskHotkey.value;
  els.taskHotkey.value = HOTKEY_PROMPT;
});

els.taskHotkey.addEventListener('blur', () => {
  if (els.taskHotkey.value !== HOTKEY_PROMPT) return;
  els.taskHotkey.value = els.taskHotkey.dataset.previous || hotkeyLabel(DEFAULT_TASK_CAPTURE_HOTKEY);
});

els.taskHotkey.addEventListener('keydown', (event) => {
  event.preventDefault();
  if (event.key === 'Escape') {
    els.taskHotkey.value = hotkeyLabel(DEFAULT_TASK_CAPTURE_HOTKEY);
    setFormMessage('', '');
    return;
  }
  if (['Control', 'Alt', 'Shift', 'Meta'].indexOf(event.key) !== -1) return;
  const parsed = acceleratorFromEvent(event);
  const accelerator = normalizeAccelerator(
    parsed.modifiers.concat(parsed.key).join('+')
  );
  if (!accelerator) {
    setFormMessage('Combina Ctrl, Alt o Shift con una letra, un digito o una tecla F.', 'error');
    return;
  }
  els.taskHotkey.value = hotkeyLabel(accelerator);
  setFormMessage('', '');
});

function findBug(id) {
  for (const item of state.bugs) {
    if (item.id === id) return item;
  }
  return null;
}

function replaceBug(item) {
  if (!item || !item.id) return;
  for (let index = 0; index < state.bugs.length; index++) {
    if (state.bugs[index].id === item.id) {
      state.bugs[index] = item;
      return;
    }
  }
  state.bugs.unshift(item);
}

function bugMatchesFilter(item, filter) {
  if (filter === 'pending') return item.state === 'new';
  if (filter === 'created') return item.state === 'created';
  return true;
}

function visibleBugs() {
  const term = state.bugSearch.trim().toLowerCase();
  return state.bugs.filter((item) => {
    if (!bugMatchesFilter(item, state.bugFilter)) return false;
    if (!term) return true;
    const haystack = [item.title, item.details, item.issueKey, item.jiraKey]
      .concat((item.links || []).map((link) => link.url))
      .join(' ')
      .toLowerCase();
    return haystack.indexOf(term) !== -1;
  });
}

function updateBugBadge() {
  let pending = 0;
  let created = 0;
  for (const item of state.bugs) {
    if (item.state === 'new') pending += 1;
    else if (item.state === 'created') created += 1;
  }
  els.bugCountPending.textContent = String(pending);
  els.bugCountCreated.textContent = String(created);
  els.bugCountAll.textContent = String(state.bugs.length);
  els.bugsCount.textContent = String(pending);
  els.bugsCount.classList.toggle('hidden', pending === 0);
}

function bugStatusLabel(value) {
  if (value === 'created') return 'Creada';
  if (value === 'archived') return 'Archivada';
  return 'Nueva';
}

function bugRow(item) {
  const li = document.createElement('li');
  li.className = 'bug-item' + (item.id === state.bugSelectedId ? ' active' : '');

  const title = document.createElement('span');
  title.className = 'bug-item-title';
  title.textContent = item.title;
  li.appendChild(title);

  const meta = document.createElement('span');
  meta.className = 'bug-item-meta';

  const badge = document.createElement('span');
  badge.className = 'bug-state bug-state-' + item.state;
  badge.textContent = bugStatusLabel(item.state);
  meta.appendChild(badge);

  if (item.jiraKey) {
    const key = document.createElement('span');
    key.textContent = item.jiraKey;
    meta.appendChild(key);
  }

  const when = document.createElement('span');
  when.textContent = formatDate(item.createdAt);
  meta.appendChild(when);

  if ((item.images || []).length) {
    const count = document.createElement('span');
    count.textContent = item.images.length + ' img';
    meta.appendChild(count);
  }

  li.appendChild(meta);
  li.addEventListener('click', () => selectBug(item.id));
  return li;
}

function renderBugList() {
  updateBugBadge();
  els.bugList.textContent = '';
  const items = visibleBugs();
  if (!items.length) {
    const li = document.createElement('li');
    li.className = 'bug-list-empty';
    li.textContent = state.bugs.length
      ? 'Ninguna incidencia coincide con el filtro.'
      : 'Sin incidencias. Pulsa ' + activeBugHotkeyLabel() + ' desde cualquier aplicacion.';
    els.bugList.appendChild(li);
    return;
  }
  for (const item of items) els.bugList.appendChild(bugRow(item));
}

function bugLinkKind(url) {
  const text = String(url || '').trim();
  if (!/^https?:\/\//i.test(text)) return 'otro';
  if (/\.slack\.com\/archives\//i.test(text)) return 'slack';
  if (/\/browse\/[A-Za-z][A-Za-z0-9_]*-\d+/i.test(text)) return 'jira';
  return 'web';
}

function renderBugLinks() {
  els.bugLinkChips.textContent = '';
  for (const link of state.bugLinks) {
    const chip = document.createElement('span');
    chip.className = 'chip';

    const kind = document.createElement('span');
    kind.className = 'chip-kind';
    kind.textContent = BUG_LINK_LABELS[link.kind] || 'Enlace';
    chip.appendChild(kind);

    const url = document.createElement('button');
    url.type = 'button';
    url.className = 'chip-url';
    url.textContent = link.url;
    if (/^https?:\/\//i.test(link.url)) {
      url.title = 'Abrir en el navegador';
      url.addEventListener('click', () => window.api.openExternal(link.url));
    }
    chip.appendChild(url);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-remove';
    remove.textContent = '✕';
    remove.title = 'Quitar enlace';
    remove.addEventListener('click', () => {
      state.bugLinks = state.bugLinks.filter((entry) => entry.url !== link.url);
      renderBugLinks();
    });
    chip.appendChild(remove);

    els.bugLinkChips.appendChild(chip);
  }
}

async function renderBugImages(item) {
  const images = item.images || [];
  els.bugImages.textContent = '';
  els.bugImagesEmpty.textContent = images.length ? '' : 'Sin imagenes.';
  els.bugImagesEmpty.classList.toggle('hidden', images.length > 0);
  els.bugAddImageBtn.disabled = images.length >= BUG_MAX_IMAGES;

  for (const filename of images) {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.title = filename;

    const img = document.createElement('img');
    img.alt = filename;
    const loaded = await window.api.readBugImage(item.id, filename);
    if (loaded && loaded.ok) img.src = loaded.dataUrl;
    thumb.appendChild(img);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'thumb-remove';
    remove.textContent = '✕';
    remove.title = 'Quitar imagen';
    remove.addEventListener('click', async () => {
      const result = await window.api.deleteBugImage(item.id, filename);
      if (!result || !result.ok) {
        setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
        return;
      }
      replaceBug(result.item);
      renderBugList();
      await renderBugImages(result.item);
      setBugMessage('Imagen eliminada.', 'ok');
    });
    thumb.appendChild(remove);

    els.bugImages.appendChild(thumb);
  }
}

function bugWebUrl(key) {
  if (!key || !state.config || !state.config.baseUrl) return '';
  return normalizeBaseUrl(state.config.baseUrl) + '/browse/' + key;
}

function renderBugFooter(item) {
  const created = item.state === 'created';
  const archived = item.state === 'archived';

  els.bugCreatedRow.classList.toggle('hidden', created || archived);
  els.bugMeta.textContent =
    'Capturada ' +
    (formatDate(item.createdAt) || 'sin fecha') +
    (item.issueKey ? ' · Issue ' + item.issueKey : '') +
    ' · ' +
    item.id;
  els.bugArchiveBtn.textContent = archived ? 'Restaurar' : 'Archivar';
  els.bugDeleteBtn.textContent = state.bugDeleteArmed ? 'Confirmar eliminacion' : 'Eliminar';

  els.bugCreatedInfo.textContent = '';
  els.bugCreatedInfo.classList.toggle('hidden', !created);
  if (!created) return;

  const label = document.createElement('span');
  label.textContent =
    'Creada' + (item.createdJiraAt ? ' el ' + formatDate(item.createdJiraAt) : '') + ':';
  els.bugCreatedInfo.appendChild(label);

  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'chip-url';
  link.textContent = item.jiraKey;
  const url = bugWebUrl(item.jiraKey);
  if (url) {
    link.title = 'Abrir en Jira';
    link.addEventListener('click', () => window.api.openExternal(url));
  }
  els.bugCreatedInfo.appendChild(link);

  const reopen = document.createElement('button');
  reopen.type = 'button';
  reopen.className = 'btn btn-ghost';
  reopen.textContent = 'Reabrir';
  reopen.addEventListener('click', () =>
    patchBug(item.id, { state: 'new' }, 'Incidencia reabierta.')
  );
  els.bugCreatedInfo.appendChild(reopen);
}

async function selectBug(id) {
  state.bugSelectedId = id;
  state.bugDeleteArmed = false;
  const item = findBug(id);
  renderBugList();
  if (!item) return;

  els.bugEmpty.classList.add('hidden');
  els.bugDetailBody.classList.remove('hidden');
  els.bugTitleInput.value = item.title || '';
  els.bugDetailsInput.value = item.details || '';
  els.bugIssueInput.value = item.issueKey || '';
  els.bugJiraKeyInput.value = item.jiraKey || '';
  state.bugLinks = (item.links || []).map((link) => ({ url: link.url, kind: link.kind }));
  renderBugLinks();
  renderBugFooter(item);
  setBugMessage('');
  await renderBugImages(item);
}

function showNoBugSelected(message) {
  state.bugSelectedId = null;
  state.bugDeleteArmed = false;
  els.bugDetailBody.classList.add('hidden');
  els.bugEmpty.classList.remove('hidden');
  els.bugEmpty.textContent = message || 'Selecciona una incidencia.';
}

async function patchBug(id, changes, successMessage) {
  if (!id) return null;
  const result = await window.api.updateBug(id, changes);
  if (!result || !result.ok) {
    setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
    return null;
  }
  replaceBug(result.item);
  renderBugList();
  if (result.item.id === state.bugSelectedId) renderBugFooter(result.item);
  if (successMessage) setBugMessage(successMessage, 'ok');
  return result.item;
}

async function loadBugs() {
  const result = await window.api.listBugs();
  if (!result || !result.ok) {
    updateBugBadge();
    if (result && result.error) setBugMessage('Error: ' + result.error, 'error');
    return;
  }
  state.bugs = result.items || [];
  renderBugList();
  if (state.bugSelectedId && !findBug(state.bugSelectedId)) showNoBugSelected();
}

function openBugsModal() {
  els.bugsModal.classList.remove('hidden');
  loadBugs();
  if (!state.bugSelectedId) showNoBugSelected();
}

function closeBugsModal() {
  els.bugsModal.classList.add('hidden');
}

function addBugLinkFromInput() {
  const text = els.bugLinkInput.value.trim();
  if (!text) return;
  els.bugLinkInput.value = '';
  if (state.bugLinks.some((link) => link.url === text)) return;
  if (state.bugLinks.length >= BUG_MAX_LINKS) {
    setBugMessage('Cada incidencia admite como maximo ' + BUG_MAX_LINKS + ' enlaces.', 'error');
    return;
  }
  state.bugLinks.push({ url: text, kind: bugLinkKind(text) });
  renderBugLinks();
  setBugMessage('Pulsa "Guardar cambios" para conservar el enlace.', '');
}

els.bugsBtn.addEventListener('click', openBugsModal);
els.bugsCloseBtn.addEventListener('click', closeBugsModal);
els.bugsModal.addEventListener('click', (event) => {
  if (event.target === els.bugsModal) closeBugsModal();
});
els.dashboardCreateBugBtn.addEventListener('click', openBugsModal);
els.dashboardCreateTaskBtn.addEventListener('click', () => {
  openTaskModal();
});
els.dashboardRefreshTasksBtn.addEventListener('click', async () => {
  const btn = els.dashboardRefreshTasksBtn;
  btn.classList.add('loading');
  btn.disabled = true;
  try {
    await Promise.all([
      loadTasks(),
      new Promise((resolve) => setTimeout(resolve, 800)),
    ]);
    renderDashboard();
    setTaskMessage('Tareas actualizadas.', 'list');
  } finally {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
});
els.dashboardRefreshBugsBtn.addEventListener('click', async () => {
  const btn = els.dashboardRefreshBugsBtn;
  btn.classList.add('loading');
  btn.disabled = true;
  try {
    await Promise.all([
      loadBugs(),
      new Promise((resolve) => setTimeout(resolve, 800)),
    ]);
    renderDashboard();
    setBugMessage('Bugs actualizados.', 'ok');
  } finally {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
});
els.topNewTaskBtn.addEventListener('click', () => {
  openTaskModal();
});

els.mentionsList.parentElement.addEventListener('click', (event) => {
  const tab = event.target.closest('.filter-tab[data-mention-filter]');
  if (!tab) return;
  state.mentionFilter = tab.dataset.mentionFilter;
  renderDashboard();
});
els.bugNewBtn.addEventListener('click', () => window.api.openBugCapture());
els.bugSearch.addEventListener('input', () => {
  state.bugSearch = els.bugSearch.value;
  renderBugList();
});
els.bugAddLinkBtn.addEventListener('click', addBugLinkFromInput);
els.bugLinkInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addBugLinkFromInput();
  }
});
els.bugSaveBtn.addEventListener('click', async () => {
  const item = await patchBug(
    state.bugSelectedId,
    {
      title: els.bugTitleInput.value,
      details: els.bugDetailsInput.value,
      links: state.bugLinks,
      issueKey: els.bugIssueInput.value,
    },
    'Cambios guardados.'
  );
  if (!item) return;
  els.bugTitleInput.value = item.title;
  els.bugIssueInput.value = item.issueKey;
});
els.bugMarkCreatedBtn.addEventListener('click', () => {
  patchBug(
    state.bugSelectedId,
    { state: 'created', jiraKey: els.bugJiraKeyInput.value },
    'Marcada como creada.'
  );
});
els.bugAddImageBtn.addEventListener('click', () => {
  if (typeof els.bugImageInput.click === 'function') els.bugImageInput.click();
});
els.bugImageInput.addEventListener('change', async () => {
  const files = Array.from(els.bugImageInput.files || []);
  const selected = state.bugSelectedId;
  if (!files.length || !selected) return;
  let added = 0;
  let rejected = 0;
  for (const file of files) {
    const current = findBug(selected);
    if (!current) break;
    if (
      BUG_IMAGE_TYPES.indexOf(file.type) === -1 ||
      file.size > BUG_MAX_IMAGE_BYTES ||
      (current.images || []).length >= BUG_MAX_IMAGES
    ) {
      rejected += 1;
      continue;
    }
    const bytes = await file.arrayBuffer();
    const result = await window.api.addBugImage(selected, { type: file.type, bytes });
    if (!result || !result.ok) {
      rejected += 1;
      continue;
    }
    replaceBug(result.item);
    added += 1;
  }
  const item = findBug(selected);
  renderBugList();
  if (item) await renderBugImages(item);
  const parts = [];
  if (added) parts.push(added + ' imagen(es) anadidas');
  if (rejected) parts.push(rejected + ' archivo(s) descartados');
  setBugMessage(
    parts.join(' · ') || 'Ningun archivo es una imagen valida.',
    parts.length ? 'ok' : 'error'
  );
});
els.bugCopyMdBtn.addEventListener('click', async () => {
  if (!state.bugSelectedId) return;
  const result = await window.api.copyBugMarkdown(state.bugSelectedId);
  if (!result || !result.ok) {
    setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
    return;
  }
  setBugMessage('Markdown copiado (' + result.chars + ' caracteres).', 'ok');
});
els.bugCopyPathsBtn.addEventListener('click', async () => {
  if (!state.bugSelectedId) return;
  const result = await window.api.copyBugImagePaths(state.bugSelectedId);
  if (!result || !result.ok) {
    setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
    return;
  }
  setBugMessage('Rutas de ' + result.count + ' imagen(es) copiadas.', 'ok');
});
els.bugOpenFolderBtn.addEventListener('click', async () => {
  if (!state.bugSelectedId) return;
  const result = await window.api.openBugFolder(state.bugSelectedId);
  if (!result || !result.ok) {
    setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
  }
});
els.bugArchiveBtn.addEventListener('click', async () => {
  const item = findBug(state.bugSelectedId);
  if (!item) return;
  if (item.state === 'archived') {
    await patchBug(item.id, { state: item.jiraKey ? 'created' : 'new' }, 'Incidencia restaurada.');
    return;
  }
  await patchBug(item.id, { state: 'archived' }, 'Incidencia archivada.');
});
els.bugDeleteBtn.addEventListener('click', async () => {
  const id = state.bugSelectedId;
  if (!id) return;
  if (!state.bugDeleteArmed) {
    state.bugDeleteArmed = true;
    els.bugDeleteBtn.textContent = 'Confirmar eliminacion';
    setBugMessage('Se borra tambien la carpeta con las imagenes. Pulsa otra vez para confirmar.', 'error');
    return;
  }
  const result = await window.api.deleteBug(id);
  state.bugDeleteArmed = false;
  if (!result || !result.ok) {
    els.bugDeleteBtn.textContent = 'Eliminar';
    setBugMessage('Error: ' + ((result && result.error) || 'desconocido'), 'error');
    return;
  }
  state.bugs = state.bugs.filter((item) => item.id !== id);
  showNoBugSelected();
  renderBugList();
  setBugMessage('Incidencia eliminada.', 'ok');
});

const bugFilterTabs = [
  { node: els.bugTabPending, filter: 'pending' },
  { node: els.bugTabCreated, filter: 'created' },
  { node: els.bugTabAll, filter: 'all' },
];
for (const entry of bugFilterTabs) {
  entry.node.addEventListener('click', () => {
    state.bugFilter = entry.filter;
    for (const other of bugFilterTabs) {
      other.node.classList.toggle('active', other === entry);
    }
    renderBugList();
  });
}

// Las capturas hechas mientras la ventana estaba oculta se ven al volver: el
// contador tiene que reflejarlas aunque la modal este cerrada.
if (typeof window.addEventListener === 'function') {
  window.addEventListener('focus', () => {
    loadBugs();
    loadTasks();
  });
}

async function loadAppVersion() {
  if (!els.aboutVersion) return;
  try {
    const version = await window.api.getVersion();
    if (version) els.aboutVersion.textContent = 'Version ' + version;
  } catch (err) {
    // La version es informativa: si no se puede leer, se deja el texto por defecto.
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme || 'light';
  if (els.themeToggle) {
    els.themeToggle.checked = theme === 'light';
  }
}

function setupSelect2(wrapper) {
  const nativeSelect = wrapper.querySelector('.ds-select-native');
  const select2 = wrapper.querySelector('.ds-select2');
  const input = wrapper.querySelector('.ds-select2-input');
  const options = wrapper.querySelector('.ds-select2-options');
  if (!nativeSelect || !select2 || !input || !options) return;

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

async function init() {
  setupTaskView();
  if (window.api && typeof window.api.onUpdaterStatus === 'function') {
    window.api.onUpdaterStatus(handleUpdaterStatus);
  }
  if (window.api && typeof window.api.onSearchToggle === 'function') {
    window.api.onSearchToggle(openSearchModal);
  }
  if (window.api && typeof window.api.onTaskCapture === 'function') {
    window.api.onTaskCapture(openTaskModal);
  }
  loadAppVersion();
  const config = await window.api.getConfig();
  applyTheme((config && config.theme) || 'light');
  loadBugs();
  loadTasks();
  ensureSelect2GlobalListener();
  document.querySelectorAll('.ds-select2-wrapper').forEach(setupSelect2);
  if (!config || !config.baseUrl || !config.apiToken) {
    showNotConfigured();
    openModal();
    renderDashboard();
    return;
  }
  state.config = config;
  els.refreshBtn.disabled = false;
  await connectAndLoad();
}

const TASK_PRIORITY_LABELS = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
};

function updateTaskIncidenceCodePreview() {
  const text = String(els.taskIncidenceCodeInput.value || '');
  const type = String(els.taskIncidenceCodeTypeInput.value || 'plain');
  els.taskIncidenceCodePreview.innerHTML = highlightCode(text, type);
  els.taskIncidenceCodePreview.hidden = !text;
}

function openNewIncidenceModal() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  const task = state.tasks.find((item) => item.id === taskId);
  if (task) {
    els.taskNewIncidenceParentId.textContent = task.id;
    els.taskNewIncidenceParentTitle.textContent = task.title || '';
  }
  els.taskNewIncidenceTitleInput.value = '';
  els.taskNewIncidenceDetailsInput.value = '';
  els.taskNewIncidenceCodeInput.value = '';
  els.taskNewIncidenceCodeTypeInput.value = 'plain';
  els.taskNewIncidenceCodePreview.innerHTML = '';
  els.taskNewIncidenceCodePreview.hidden = true;
  els.taskNewIncidenceImageStrip.textContent = '';
  els.taskNewIncidenceDropHint.textContent = 'Suelta imágenes o haz clic para elegir';
  els.taskNewIncidenceDropZone.classList.remove('has-images');
  els.taskNewIncidenceImageInput.value = '';
  els.taskNewIncidenceImageError.textContent = '';
  els.taskNewIncidenceImageError.classList.add('hidden');
  els.taskNewIncidenceMessage.textContent = '';
  state.newIncidenceModalImages = [];
  els.taskNewIncidenceModal.classList.remove('hidden');
  els.taskNewIncidenceTitleInput.focus();
}

function closeNewIncidenceModal() {
  els.taskNewIncidenceModal.classList.add('hidden');
  state.newIncidenceModalImages = [];
  els.taskNewIncidenceImageStrip.textContent = '';
}

async function saveNewIncidenceFromModal() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  const title = String(els.taskNewIncidenceTitleInput.value || '').trim();
  if (!title) {
    els.taskNewIncidenceMessage.textContent = 'Escribe el título del arreglo.';
    els.taskNewIncidenceTitleInput.focus();
    return;
  }
  const details = String(els.taskNewIncidenceDetailsInput.value || '').trim();
  const code = String(els.taskNewIncidenceCodeInput.value || '').trim();
  const codeType = String(els.taskNewIncidenceCodeTypeInput.value || 'plain');
  const images = state.newIncidenceModalImages.map((image) => ({
    type: image.type,
    bytes: image.bytes,
  }));
  els.taskNewIncidenceSaveBtn.disabled = true;
  try {
    const result = await window.api.createTaskIncidence({
      taskId,
      title,
      details,
      code,
      codeType,
      images,
    });
    if (!result || !result.ok) {
      els.taskNewIncidenceMessage.textContent = (result && result.error) || 'No se pudo crear el arreglo.';
      return;
    }
    closeNewIncidenceModal();
    await loadTaskIncidences(taskId);
    const task = state.tasks.find((item) => item.id === taskId);
    if (task) {
      task.incidenceCount = (task.incidenceCount || 0) + 1;
    }
    renderTaskList();
  } catch (error) {
    els.taskNewIncidenceMessage.textContent = error.message || 'No se pudo crear el arreglo.';
  } finally {
    els.taskNewIncidenceSaveBtn.disabled = false;
  }
}

function updateNewIncidenceCodePreview() {
  const text = String(els.taskNewIncidenceCodeInput.value || '');
  const type = String(els.taskNewIncidenceCodeTypeInput.value || 'plain');
  els.taskNewIncidenceCodePreview.innerHTML = highlightCode(text, type);
  els.taskNewIncidenceCodePreview.hidden = !text;
}

async function addModalIncidenceImages(files) {
  const MAX_IMAGES = 20;
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  const list = Array.from(files || []);
  let rejected = 0;
  for (const file of list) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
      rejected += 1;
      continue;
    }
    if (state.newIncidenceModalImages.length >= MAX_IMAGES) {
      break;
    }
    const bytes = await file.arrayBuffer();
    state.newIncidenceModalImages.push({
      name: file.name || '',
      type: file.type,
      bytes,
    });
  }
  renderModalIncidenceImages();
  if (rejected) {
    els.taskNewIncidenceImageError.textContent = `Se rechazó ${rejected} archivo(s): usa PNG, JPG, GIF o WebP de hasta 10 MB.`;
    els.taskNewIncidenceImageError.classList.remove('hidden');
  }
}

function renderModalIncidenceImages() {
  els.taskNewIncidenceImageStrip.textContent = '';
  els.taskNewIncidenceDropZone.classList.toggle('has-images', state.newIncidenceModalImages.length > 0);
  els.taskNewIncidenceDropHint.textContent = state.newIncidenceModalImages.length
    ? `${state.newIncidenceModalImages.length}/20 imágenes seleccionadas`
    : 'Suelta imágenes o haz clic para elegir';
  for (const image of state.newIncidenceModalImages) {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.title = image.name || 'Imagen';
    const preview = document.createElement('img');
    preview.src = URL.createObjectURL(new Blob([image.bytes], { type: image.type }));
    preview.alt = image.name || 'Vista previa de imagen';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'thumb-remove';
    remove.textContent = '×';
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      state.newIncidenceModalImages = state.newIncidenceModalImages.filter((item) => item !== image);
      renderModalIncidenceImages();
    });
    thumb.append(preview, remove);
    els.taskNewIncidenceImageStrip.appendChild(thumb);
  }
}

function setupTaskView() {
  if (!els.tasksBtn || !els.tasksModal) return;

  els.tasksBtn.addEventListener('click', () => {
    setTaskMessage('', 'list');
    setTaskMessage('', 'detail');
    openTaskModal();
    loadTasks();
  });

  els.tasksCloseBtn.addEventListener('click', closeTaskModal);
  els.tasksModal.addEventListener('click', (event) => {
    if (event.target === els.tasksModal) closeTaskModal();
  });

  els.taskNewBtn.addEventListener('click', () => {
    const hidden = els.taskNewForm.classList.contains('hidden');
    els.taskNewForm.classList.toggle('hidden', !hidden);
    if (hidden) {
      els.taskNewTitleInput.focus();
    } else {
      els.taskNewTitleInput.value = '';
    }
  });
  els.taskNewConfirmBtn.addEventListener('click', createNewTask);
  els.taskNewCancelBtn.addEventListener('click', hideNewTaskForm);
  els.taskNewTitleInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      createNewTask();
    }
  });

  els.taskDetailCloseBtn.addEventListener('click', closeTaskDetail);
  els.taskDetailCloseFooterBtn.addEventListener('click', closeTaskDetail);
  els.taskDetailModal.addEventListener('click', (event) => {
    if (event.target === els.taskDetailModal) closeTaskDetail();
  });

  els.taskIncidenceNewBtn.addEventListener('click', createNewTaskIncidence);
  els.taskSaveBtn.addEventListener('click', saveTask);
  els.taskCopyIncidencesBtn.addEventListener('click', () => copyTaskIncidences());
  els.taskArchiveBtn.addEventListener('click', archiveSelectedTask);
  els.taskDeleteBtn.addEventListener('click', deleteSelectedTask);

  for (const button of [els.taskTabActive, els.taskTabArchived, els.taskTabAll]) {
    button.addEventListener('click', () => {
      state.taskFilter = button.dataset.taskFilter;
      renderTaskList();
    });
  }

  els.taskSearch.addEventListener('input', () => {
    state.taskSearch = els.taskSearch.value;
    renderTaskList();
  });

  els.taskTitleInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveTask();
    }
  });

  // Esc cierra la capa mas reciente: visor, formulario, detalle o listado.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!els.imageViewer.classList.contains('hidden')) {
      event.preventDefault();
      closeImageViewer();
      return;
    }
    if (!els.taskNewIncidenceForm.classList.contains('hidden')) {
      event.preventDefault();
      hideNewIncidenceForm();
      return;
    }
    if (!els.taskNewForm.classList.contains('hidden')) {
      event.preventDefault();
      hideNewTaskForm();
      return;
    }
    if (!els.taskDetailModal.classList.contains('hidden')) {
      event.preventDefault();
      closeTaskDetail();
      return;
    }
    if (!els.tasksModal.classList.contains('hidden')) {
      event.preventDefault();
      closeTaskModal();
    }
  });

  els.taskToggleNewIncidenceBtn.addEventListener('click', () => {
    openNewIncidenceModal();
  });

  els.taskNewIncidenceCloseBtn.addEventListener('click', () => closeNewIncidenceModal());
  els.taskNewIncidenceCancelBtn.addEventListener('click', () => closeNewIncidenceModal());
  els.taskNewIncidenceModal.addEventListener('click', (event) => {
    if (event.target === els.taskNewIncidenceModal) closeNewIncidenceModal();
  });
  els.taskNewIncidenceSaveBtn.addEventListener('click', () => saveNewIncidenceFromModal());

  els.taskNewIncidenceCodeTypeInput.addEventListener('change', () => {
    updateNewIncidenceCodePreview();
  });
  els.taskNewIncidenceCodeInput.addEventListener('input', () => {
    updateNewIncidenceCodePreview();
  });

  els.taskNewIncidenceDropZone.addEventListener('click', () => {
    els.taskNewIncidenceImageInput.click();
  });
  els.taskNewIncidenceImageInput.addEventListener('change', async () => {
    try {
      await addModalIncidenceImages(els.taskNewIncidenceImageInput.files);
    } catch (error) {
      els.taskNewIncidenceImageError.textContent = error.message || 'No se pudieron cargar las imágenes.';
      els.taskNewIncidenceImageError.classList.remove('hidden');
    }
    els.taskNewIncidenceImageInput.value = '';
  });

  els.taskIncidenceCodeTypeInput.addEventListener('change', () => {
    updateTaskIncidenceCodePreview();
  });
  els.taskIncidenceCodeInput.addEventListener('input', () => {
    updateTaskIncidenceCodePreview();
  });

  els.taskIncidenceImageInput.addEventListener('change', async () => {
    const files = els.taskIncidenceImageInput.files;
    if (state.currentIncidenceForImage) {
      await addImageToExistingIncidence(state.currentIncidenceForImage, files);
      state.currentIncidenceForImage = null;
    } else {
      await addNewTaskIncidenceImage(files);
    }
    els.taskIncidenceImageInput.value = '';
  });
  els.taskIncidenceDropZone.addEventListener('click', () => {
    els.taskIncidenceImageInput.click();
  });
  els.taskIncidenceDropZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    els.taskIncidenceDropZone.classList.add('dragging');
  });
  els.taskIncidenceDropZone.addEventListener('dragleave', () => {
    els.taskIncidenceDropZone.classList.remove('dragging');
  });
  els.taskIncidenceDropZone.addEventListener('drop', async (event) => {
    event.preventDefault();
    els.taskIncidenceDropZone.classList.remove('dragging');
    if (event.dataTransfer && event.dataTransfer.files) {
      await addNewTaskIncidenceImage(event.dataTransfer.files);
    }
  });

  els.imageViewerClose.addEventListener('click', closeImageViewer);
  els.imageViewer.addEventListener('click', (event) => {
    if (event.target === els.imageViewer) closeImageViewer();
  });
  els.imageViewerDownload.addEventListener('click', () => {
    const src = els.imageViewerImg.src;
    if (!src) return;
    const link = document.createElement('a');
    link.href = src;
    link.download = els.imageViewerName.textContent || 'imagen.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}

function setTaskMessage(text, scope) {
  const target = scope === 'list' ? els.taskListMessage : els.taskMessage;
  if (target) target.textContent = text || '';
}

function hideNewTaskForm() {
  els.taskNewForm.classList.add('hidden');
  els.taskNewTitleInput.value = '';
}

function hideNewIncidenceForm() {
  els.taskNewIncidenceForm.classList.add('hidden');
  els.taskToggleNewIncidenceBtn.textContent = '+ Nuevo arreglo';
}

function closeTaskModal() {
  els.tasksModal.classList.add('hidden');
  closeTaskDetail();
  state.taskSelectedId = null;
  state.taskDeleteArmed = false;
  setTaskDeleteButton(false);
  state.newTaskIncidenceImages = [];
  state.currentIncidenceForImage = null;
  closeImageViewer();
  els.taskIncidenceImageStrip.textContent = '';
  els.taskIncidenceDropHint.textContent = 'Suelta imágenes o haz clic para elegir';
  els.taskIncidenceDropZone.classList.remove('has-images');
  hideNewTaskForm();
}

function openTaskModal() {
  els.tasksModal.classList.remove('hidden');
  renderTaskList();
}

function closeTaskDetail() {
  if (els.taskDetailModal) els.taskDetailModal.classList.add('hidden');
}

function visibleTasks() {
  const term = state.taskSearch.trim().toLowerCase();
  return state.tasks.filter((task) => {
    if (state.taskFilter !== 'all' && task.state !== state.taskFilter) return false;
    if (!term) return true;
    const haystack = [
      task.title,
      task.description,
      task.assignee,
      task.notes,
      (task.labels || []).join(' '),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.indexOf(term) !== -1;
  });
}

function formatDateOnly(value) {
  if (!value) return '';
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  const date = iso
    ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function taskStatusBadge(task) {
  if (task.state === 'archived') return { key: 'archived', label: 'Archivada' };
  const total = Number(task.incidenceCount || 0);
  const done = Number(task.doneIncidenceCount || 0);
  if (!total) return { key: 'pending', label: 'Pendiente' };
  if (done >= total) return { key: 'done', label: 'Completada' };
  return { key: 'progress', label: 'En progreso' };
}

function isTaskOverdue(task) {
  if (!task.dueDate || task.state === 'archived') return false;
  const total = Number(task.incidenceCount || 0);
  const done = Number(task.doneIncidenceCount || 0);
  if (total && done >= total) return false;
  const now = new Date();
  const today =
    now.getFullYear() +
    '-' +
    String(now.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(now.getDate()).padStart(2, '0');
  return String(task.dueDate) < today;
}

async function createNewTask() {
  const title = String(els.taskNewTitleInput.value || '').trim();
  if (!title) {
    setTaskMessage('Escribe el titulo de la nueva tarea.', 'list');
    return;
  }
  const result = await window.api.createTask({ title });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo crear la tarea.', 'list');
    return;
  }
  hideNewTaskForm();
  state.tasks.unshift(result.item);
  state.taskFilter = 'active';
  state.taskSelectedId = result.item.id;
  renderTaskList();
  await selectTask(result.item.id);
  setTaskMessage('Tarea creada.', 'list');
}

async function createTaskFromJira(issueKey, subject) {
  const title = issueKey
    ? `${issueKey} — ${subject || ''}`
    : subject || 'Tarea de Jira';
  const existing = state.tasks.find(
    (task) => task.title && task.title.includes(issueKey)
  );
  if (existing) {
    state.taskSelectedId = existing.id;
    openTaskModal();
    await selectTask(existing.id);
    setTaskMessage('Tarea ya existente. Abierta para agregar arreglos.', 'list');
    return;
  }
  const result = await window.api.createTask({ title });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo crear la tarea desde Jira.', 'list');
    return;
  }
  hideNewTaskForm();
  state.tasks.unshift(result.item);
  state.taskFilter = 'active';
  state.taskSelectedId = result.item.id;
  renderTaskList();
  await selectTask(result.item.id);
  setTaskMessage('Tarea creada desde Jira.', 'list');
}

async function createNewTaskIncidence() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  const title = String(els.taskIncidenceTitleInput.value || '').trim();
  if (!title) {
    setTaskMessage('Escribe el titulo del arreglo.', 'detail');
    return;
  }
  const details = String(els.taskIncidenceDetailsInput.value || '').trim();
  const code = String(els.taskIncidenceCodeInput.value || '').trim();
  const codeType = String(els.taskIncidenceCodeTypeInput.value || 'plain');
  const images = state.newTaskIncidenceImages;
  const result = await window.api.createTaskIncidence({
    taskId,
    title,
    details,
    code,
    codeType,
    images: images.map((image) => ({ type: image.type, bytes: image.bytes })),
  });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo crear el arreglo.', 'detail');
    return;
  }
  els.taskIncidenceTitleInput.value = '';
  els.taskIncidenceDetailsInput.value = '';
  els.taskIncidenceCodeInput.value = '';
  els.taskIncidenceCodeTypeInput.value = 'plain';
  state.newTaskIncidenceImages = [];
  els.taskIncidenceImageStrip.textContent = '';
  els.taskIncidenceDropHint.textContent = 'Suelta imágenes o haz clic para elegir';
  els.taskIncidenceDropZone.classList.remove('has-images');
  els.taskIncidenceImageError.textContent = '';
  els.taskIncidenceImageError.classList.add('hidden');
  hideNewIncidenceForm();
  await loadTaskIncidences(taskId);
  setTaskMessage('Arreglo creado.', 'detail');
}

async function saveTask() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  const title = String(els.taskTitleInput.value || '').trim();
  if (!title) {
    setTaskMessage('Escribe el titulo de la tarea.', 'detail');
    return;
  }
  const labels = String(els.taskLabelsInput.value || '')
    .split(',')
    .map((label) => label.trim())
    .filter(Boolean);
  const result = await window.api.updateTask(taskId, {
    title,
    description: String(els.taskDescriptionInput.value || '').trim(),
    priority: els.taskPrioritySelect.value || 'medium',
    dueDate: String(els.taskDueDateInput.value || ''),
    assignee: String(els.taskAssigneeInput.value || '').trim(),
    labels,
    notes: String(els.taskNotesInput.value || '').trim(),
  });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo guardar la tarea.', 'detail');
    return;
  }
  replaceTask(result.item);
  renderTaskList();
  fillTaskDetail(result.item);
  setTaskMessage('Tarea guardada.', 'detail');
}

async function archiveSelectedTask() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;
  const nextState = task.state === 'archived' ? 'active' : 'archived';
  const result = await window.api.updateTask(taskId, { state: nextState });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo actualizar la tarea.', 'detail');
    return;
  }
  replaceTask(result.item);
  renderTaskList();
  fillTaskDetail(result.item);
  setTaskMessage(
    nextState === 'archived' ? 'Tarea archivada.' : 'Tarea restaurada.',
    'detail'
  );
}

async function deleteSelectedTask() {
  const taskId = state.taskSelectedId;
  if (!taskId) return;
  if (!state.taskDeleteArmed) {
    state.taskDeleteArmed = true;
    setTaskDeleteButton(true);
    setTaskMessage(
      'Se borran tambien los arreglos. Pulsa otra vez para confirmar.',
      'detail'
    );
    return;
  }
  const result = await window.api.deleteTask(taskId);
  state.taskDeleteArmed = false;
  if (!result || !result.ok) {
    setTaskDeleteButton(false);
    setTaskMessage('No se pudo eliminar la tarea.', 'detail');
    return;
  }
  state.tasks = state.tasks.filter((item) => item.id !== taskId);
  state.taskSelectedId = null;
  closeTaskDetail();
  renderTaskList();
  setTaskMessage('Tarea eliminada.', 'list');
}

function renderNewTaskIncidenceImages() {
  els.taskIncidenceImageStrip.textContent = '';
  els.taskIncidenceDropZone.classList.toggle(
    'has-images',
    state.newTaskIncidenceImages.length > 0
  );
  els.taskIncidenceDropHint.textContent = state.newTaskIncidenceImages.length
    ? `${state.newTaskIncidenceImages.length}/20 imágenes seleccionadas`
    : 'Suelta imágenes o haz clic para elegir';
  for (const image of state.newTaskIncidenceImages) {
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
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      URL.revokeObjectURL(image.objectUrl);
      state.newTaskIncidenceImages = state.newTaskIncidenceImages.filter(
        (item) => item !== image
      );
      renderNewTaskIncidenceImages();
    });
    thumb.append(preview, remove);
    els.taskIncidenceImageStrip.appendChild(thumb);
  }
}

async function addNewTaskIncidenceImage(files) {
  const list = Array.from(files || []);
  const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const MAX_IMAGES = 20;
  let rejected = 0;
  let overflow = 0;
  const messages = [];
  for (const file of list) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) { rejected += 1; continue; }
    if (state.newTaskIncidenceImages.length >= MAX_IMAGES) { overflow += 1; continue; }
    const bytes = await file.arrayBuffer();
    state.newTaskIncidenceImages.push({
      name: file.name,
      type: file.type,
      bytes,
      objectUrl: URL.createObjectURL(file),
    });
  }
  if (rejected) { messages.push((rejected === 1 ? 'Se rechazo 1 archivo' : 'Se rechazaron ' + rejected + ' archivos') + ': usa PNG, JPG, GIF o WebP de hasta 10 MB.'); }
  if (overflow) { messages.push('Cada incidencia admite un maximo de ' + MAX_IMAGES + ' imagenes.'); }
  if (messages.length) { els.taskIncidenceImageError.textContent = messages.join(' '); els.taskIncidenceImageError.classList.remove('hidden'); } else { els.taskIncidenceImageError.textContent = ''; els.taskIncidenceImageError.classList.add('hidden'); }
  renderNewTaskIncidenceImages();
}

function renderTaskList() {
  els.taskList.textContent = '';
  for (const button of [els.taskTabActive, els.taskTabArchived, els.taskTabAll]) {
    const active = button.dataset.taskFilter === state.taskFilter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  const items = visibleTasks();
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'task-list-empty';
    empty.setAttribute('role', 'note');
    empty.textContent = state.taskSearch.trim()
      ? 'Ninguna tarea coincide con la busqueda.'
      : state.taskFilter === 'active'
        ? 'No hay tareas activas.'
        : state.taskFilter === 'archived'
          ? 'No hay tareas archivadas.'
          : 'No hay tareas.';
    els.taskList.appendChild(empty);
    return;
  }
  for (const task of items) {
    els.taskList.appendChild(renderTaskCard(task));
  }
}

function renderTaskCard(task) {
  const status = taskStatusBadge(task);
  const total = Number(task.incidenceCount || 0);
  const done = Number(task.doneIncidenceCount || 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  const card = document.createElement('div');
  card.className = 'task-card';
  card.setAttribute('role', 'listitem');

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'task-card-open';
  open.dataset.taskId = task.id;
  open.setAttribute('aria-label', 'Abrir la tarea ' + task.title);

  const top = document.createElement('span');
  top.className = 'task-card-top';

  const title = document.createElement('span');
  title.className = 'task-card-title';
  title.textContent = task.title;

  const statusBadge = document.createElement('span');
  statusBadge.className = 'task-status task-status-' + status.key;
  statusBadge.textContent = status.label;

  top.append(title, statusBadge);

  const progress = document.createElement('span');
  progress.className = 'task-card-progress';

  const track = document.createElement('span');
  track.className = 'task-progress-track';
  const fill = document.createElement('span');
  fill.className = 'task-progress-fill';
  fill.style.width = percent + '%';
  track.appendChild(fill);

  const progressLabel = document.createElement('span');
  progressLabel.className = 'task-progress-label';
  progressLabel.textContent = total
    ? done + '/' + total + ' completadas'
    : 'Sin arreglos';

  progress.append(track, progressLabel);

  const meta = document.createElement('span');
  meta.className = 'task-card-meta';

  const priority = document.createElement('span');
  priority.className =
    'task-priority task-priority-' + (task.priority || 'medium');
  priority.textContent =
    'Prioridad ' + (TASK_PRIORITY_LABELS[task.priority] || 'Media');
  meta.appendChild(priority);

  if (task.dueDate) {
    const due = document.createElement('span');
    const overdue = isTaskOverdue(task);
    due.className = 'task-due' + (overdue ? ' task-due-overdue' : '');
    due.textContent =
      (overdue ? 'Vencio ' : 'Vence ') + formatDateOnly(task.dueDate);
    meta.appendChild(due);
  }

  if (task.assignee) {
    const assignee = document.createElement('span');
    assignee.className = 'task-assignee';
    assignee.textContent = task.assignee;
    meta.appendChild(assignee);
  }

  for (const labelText of task.labels || []) {
    const chip = document.createElement('span');
    chip.className = 'task-label-chip';
    chip.textContent = labelText;
    meta.appendChild(chip);
  }

  open.append(top, progress, meta);
  open.addEventListener('click', () => selectTask(task.id));

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-ghost task-card-copy';
  copyBtn.textContent = 'Copiar';
  copyBtn.title = 'Copiar los arreglos de esta tarea al portapapeles';
  copyBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    copyTaskIncidences(task.id);
  });

  card.append(open, copyBtn);
  return card;
}

function replaceTask(item) {
  if (!item || !item.id) return;
  for (let index = 0; index < state.tasks.length; index++) {
    if (state.tasks[index].id !== item.id) continue;
    const previous = state.tasks[index];
    state.tasks[index] = Object.assign({}, item, {
      incidenceCount:
        item.incidenceCount === undefined
          ? previous.incidenceCount
          : item.incidenceCount,
      doneIncidenceCount:
        item.doneIncidenceCount === undefined
          ? previous.doneIncidenceCount
          : item.doneIncidenceCount,
    });
    return;
  }
}

async function patchTask(id, changes, successMessage) {
  if (!id) return null;
  const result = await window.api.updateTask(id, changes);
  if (!result || !result.ok) {
    setTaskMessage('Error: ' + ((result && result.error) || 'desconocido'), 'detail');
    return null;
  }
  replaceTask(result.item);
  renderTaskList();
  if (result.item.id === state.taskSelectedId) {
    fillTaskDetail(result.item);
  }
  if (successMessage) setTaskMessage(successMessage, 'detail');
  return result.item;
}

async function loadTasks() {
  if (typeof window.api.listTasks !== 'function') return;
  const result = await window.api.listTasks();
  if (!result || !result.ok) {
    setTaskMessage('No se pudieron cargar las tareas.', 'list');
    return;
  }
  state.tasks = result.items || [];
  const selectedExists = state.tasks.some(
    (task) => task.id === state.taskSelectedId
  );
  if (!selectedExists) {
    state.taskSelectedId = null;
  }
  renderTaskList();
  const detailOpen =
    state.taskSelectedId &&
    !els.taskDetailModal.classList.contains('hidden');
  if (detailOpen) {
    await selectTask(state.taskSelectedId);
  }
}

// Los botones de accion del detalle de tarea son solo icono: el texto nunca
// debe sustituir al icono, solo la etiqueta accesible y el tooltip.
function setIconButton(button, iconClass, label) {
  if (!button) return;
  button.textContent = '';
  const icon = document.createElement('i');
  icon.className = 'fa-solid ' + iconClass;
  icon.setAttribute('aria-hidden', 'true');
  button.appendChild(icon);
  button.title = label;
  button.setAttribute('aria-label', label);
}

function fillTaskDetail(task) {
  els.taskDetailTitle.textContent = task.title || '';
  els.taskDetailBadges.textContent = '';

  const status = taskStatusBadge(task);
  const statusBadge = document.createElement('span');
  statusBadge.className = 'task-status task-status-' + status.key;
  statusBadge.textContent = status.label;
  els.taskDetailBadges.appendChild(statusBadge);

  const priority = document.createElement('span');
  priority.className =
    'task-priority task-priority-' + (task.priority || 'medium');
  priority.textContent =
    'Prioridad ' + (TASK_PRIORITY_LABELS[task.priority] || 'Media');
  els.taskDetailBadges.appendChild(priority);

  if (task.dueDate) {
    const due = document.createElement('span');
    const overdue = isTaskOverdue(task);
    due.className = 'task-due' + (overdue ? ' task-due-overdue' : '');
    due.textContent =
      (overdue ? 'Vencio ' : 'Vence ') + formatDateOnly(task.dueDate);
    els.taskDetailBadges.appendChild(due);
  }

  const created = document.createElement('span');
  created.className = 'task-detail-created';
  created.textContent =
    'Creada ' + (formatDateOnly(task.createdAt) || 'sin fecha');
  els.taskDetailBadges.appendChild(created);

  els.taskTitleInput.value = task.title || '';
  els.taskDescriptionInput.value = task.description || '';
  els.taskPrioritySelect.value = task.priority || 'medium';
  els.taskDueDateInput.value = task.dueDate || '';
  els.taskAssigneeInput.value = task.assignee || '';
  els.taskLabelsInput.value = (task.labels || []).join(', ');
  els.taskNotesInput.value = task.notes || '';
  const archived = task.state === 'archived';
  setIconButton(
    els.taskArchiveBtn,
    archived ? 'fa-rotate-left' : 'fa-archive',
    archived ? 'Restaurar' : 'Archivar'
  );
  setTaskDeleteButton(state.taskDeleteArmed);
}

// El boton de eliminar pasa por un estado armado: el icono se mantiene y el
// color lo distingue para que el segundo clic sea consciente.
function setTaskDeleteButton(armed) {
  const label = armed ? 'Confirmar eliminacion' : 'Eliminar tarea';
  setIconButton(els.taskDeleteBtn, 'fa-trash-can', label);
  els.taskDeleteBtn.classList.toggle('btn-armed', armed);
}
async function selectTask(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) {
    closeTaskDetail();
    return;
  }
  state.taskSelectedId = taskId;
  state.taskDeleteArmed = false;
  renderTaskList();
  fillTaskDetail(task);
  els.taskDetailModal.classList.remove('hidden');
  await loadTaskIncidences(taskId);
}

function updateTaskCounts(taskId, total, done) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;
  task.incidenceCount = total;
  task.doneIncidenceCount = done;
  renderTaskList();
}

function renderTaskIncidenceActions(fullId, incidence) {
  const actions = document.createElement('div');
  actions.className = 'task-incidence-actions';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-icon btn-secondary';
  setIconButton(copyBtn, 'fa-copy', 'Copiar este arreglo al portapapeles');
  copyBtn.addEventListener('click', () => copySingleTaskIncidence(fullId, incidence));

  const imageBtn = document.createElement('button');
  imageBtn.type = 'button';
  imageBtn.className = 'btn-icon btn-secondary';
  setIconButton(imageBtn, 'fa-image', 'Añadir imagen al arreglo');
  imageBtn.addEventListener('click', () => {
    state.currentIncidenceForImage = fullId;
    els.taskIncidenceImageInput.click();
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn-icon btn-secondary btn-danger';
  setIconButton(deleteBtn, 'fa-trash-can', 'Eliminar arreglo');
  deleteBtn.addEventListener('click', () => {
    deleteSelectedTaskIncidence(fullId);
  });

  actions.appendChild(copyBtn);
  actions.appendChild(imageBtn);
  actions.appendChild(deleteBtn);
  return actions;
}

async function copySingleTaskIncidence(fullId, incidence) {
  const blocks = [];
  blocks.push('# ' + incidence.title);
  blocks.push('');
  if (incidence.details) {
    blocks.push(incidence.details);
    blocks.push('');
  }
  if (incidence.code) {
    blocks.push('```');
    blocks.push(incidence.code);
    blocks.push('```');
    blocks.push('');
  }
  if (incidence.images && incidence.images.length) {
    blocks.push('Imágenes:');
    blocks.push('');
    const slash = fullId.indexOf('/');
    if (slash !== -1) {
      const taskId = fullId.slice(0, slash);
      const iId = fullId.slice(slash + 1);
      for (const imageName of incidence.images) {
        try {
          const r = await window.api.readTaskIncidenceImage(taskId + '/' + iId, imageName);
          if (r && r.ok && r.dataUrl) {
            blocks.push('![' + imageName + '](' + r.dataUrl + ')');
            blocks.push('');
          } else {
            blocks.push('(No se pudo leer la imagen: ' + imageName + ')');
            blocks.push('');
          }
        } catch (err) {
          blocks.push('(No se pudo leer la imagen: ' + imageName + ')');
          blocks.push('');
        }
      }
    }
  }
  const markdown = blocks.join('\n').trim();
  await window.api.writeClipboard(markdown);
  setTaskMessage('Arreglo copiado al portapapeles.', 'detail');
}

async function loadTaskIncidences(taskId) {
  const result = await window.api.listTaskIncidences(taskId);
  els.taskIncidenceList.textContent = '';
  if (!result || !result.ok) {
    setTaskMessage('No se pudieron cargar los arreglos.', 'detail');
    els.taskIncidenceEmpty.classList.add('hidden');
    return;
  }
  const incidences = result.items || [];
  const doneCount = incidences.filter((item) => item.done).length;
  updateTaskCounts(taskId, incidences.length, doneCount);
  if (!incidences.length) {
    els.taskIncidenceEmpty.classList.remove('hidden');
    els.taskIncidencesCount.textContent = '0';
    return;
  }
  els.taskIncidenceEmpty.classList.add('hidden');

  const pendingCount = incidences.length - doneCount;
  els.taskIncidencesCount.textContent = pendingCount
    ? incidences.length + ' · ' + pendingCount + ' pendientes'
    : incidences.length + ' · todas realizadas';

  for (const incidence of incidences) {
    const fullId = taskId + '/' + incidence.id;

    const card = document.createElement('article');
    card.className = 'task-incidence-card' + (incidence.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(incidence.done);
    checkbox.setAttribute('aria-label', 'Marcar como realizada: ' + incidence.title);
    checkbox.addEventListener('change', async () => {
      const done = checkbox.checked;
      // Feedback inmediato: el tachado no espera al disco.
      card.classList.toggle('done', done);
      const saved = await toggleTaskIncidenceDone(fullId, done);
      if (!saved) card.classList.toggle('done', !done);
    });

    const body = document.createElement('div');
    body.className = 'task-incidence-body';

    const header = document.createElement('div');
    header.className = 'task-incidence-header';

    const title = document.createElement('h3');
    title.className = 'task-incidence-title';
    title.textContent = incidence.title;
    header.appendChild(title);

    const badge = document.createElement('span');
    badge.className = 'task-status' + (incidence.done ? ' task-status-done' : ' task-status-pending');
    badge.textContent = incidence.done ? 'Realizada' : 'Pendiente';
    header.appendChild(badge);

    const meta = document.createElement('div');
    meta.className = 'task-incidence-meta';
    meta.textContent = incidence.done
      ? (formatDate(incidence.updatedAt) || '')
      : (formatDate(incidence.createdAt) || '');
    meta.style.marginLeft = 'auto';
    header.appendChild(meta);

    body.appendChild(header);

    if (incidence.details) {
      const details = document.createElement('p');
      details.className = 'task-incidence-details';
      details.textContent = incidence.details;
      body.appendChild(details);
    }

    if (incidence.code) {
      const codeBlock = document.createElement('div');
      codeBlock.className = 'task-incidence-code';
      const codeLabel = document.createElement('span');
      codeLabel.className = 'task-incidence-code-label';
      codeLabel.textContent = 'Código';
      const codeText = document.createElement('pre');
      codeText.className = 'task-incidence-code-text';
      codeText.textContent = incidence.code;
      codeBlock.appendChild(codeLabel);
      codeBlock.appendChild(codeText);
      body.appendChild(codeBlock);
    }

    if (incidence.images && incidence.images.length) {
      const imageLabel = document.createElement('span');
      imageLabel.className = 'task-incidence-images-label';
      imageLabel.textContent = 'Imágenes';
      body.appendChild(imageLabel);

      const imageStrip = document.createElement('div');
      imageStrip.className = 'task-incidence-image-strip';
      for (const imageName of incidence.images) {
        const thumb = document.createElement('div');
        thumb.className = 'task-incidence-thumb';

        const preview = document.createElement('img');
        preview.src = '';
        preview.alt = imageName;
        preview.title = imageName;
        preview.style.cursor = 'pointer';
        (async () => {
          try {
            const slash = fullId.indexOf('/');
            if (slash !== -1) {
              const tId = fullId.slice(0, slash);
              const iId = fullId.slice(slash + 1);
              const result = await window.api.readTaskIncidenceImage(tId + '/' + iId, imageName);
              if (result && result.ok) preview.src = result.dataUrl;
            }
          } catch (err) { /* ignore */ }
        })();
        preview.addEventListener('click', () => openImageViewer(preview.src, imageName));

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'task-incidence-thumb-remove';
        removeBtn.textContent = '×';
        removeBtn.title = 'Quitar imagen';
        removeBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          deleteIncidenceImage(fullId, imageName);
        });

        thumb.appendChild(preview);
        thumb.appendChild(removeBtn);
        imageStrip.appendChild(thumb);
      }
      body.appendChild(imageStrip);
    }

    card.appendChild(checkbox);
    card.appendChild(body);
    card.appendChild(renderTaskIncidenceActions(fullId, incidence));

    els.taskIncidenceList.appendChild(card);
  }
}

async function deleteIncidenceImage(fullId, fileName) {
  const slash = fullId.indexOf('/');
  if (slash === -1) return;
  const taskId = fullId.slice(0, slash);
  const incidenceId = fullId.slice(slash + 1);
  try {
    const result = await window.api.deleteTaskIncidenceImage(taskId + '/' + incidenceId, fileName);
    if (!result || !result.ok) {
      setTaskMessage('No se pudo quitar la imagen.', 'detail');
      return;
    }
  } catch (err) {
    setTaskMessage('No se pudo quitar la imagen.', 'detail');
    return;
  }
  await loadTaskIncidences(taskId);
}

async function copyTaskIncidences(taskIdOverride) {
  const taskId = taskIdOverride || state.taskSelectedId;
  if (!taskId) return;
  const scope = taskIdOverride ? 'list' : 'detail';
  const result = await window.api.listTaskIncidences(taskId);
  if (!result || !result.ok) {
    setTaskMessage('No se pudieron cargar los arreglos.', scope);
    return;
  }
  const incidences = result.items || [];
  if (!incidences.length) {
    setTaskMessage('No hay arreglos que copiar.', scope);
    return;
  }
  const blocks = [];
  blocks.push('# Arreglos de la tarea');
  blocks.push('');
  for (const incidence of incidences) {
    blocks.push('## ' + incidence.title);
    blocks.push('');
    if (incidence.details) {
      blocks.push(incidence.details);
      blocks.push('');
    }
    if (incidence.code) {
      blocks.push('```');
      blocks.push(incidence.code);
      blocks.push('```');
      blocks.push('');
    }
    if (incidence.images && incidence.images.length) {
      blocks.push('Imágenes:');
      blocks.push('');
      for (const imageName of incidence.images) {
        try {
          const r = await window.api.readTaskIncidenceImage(taskId + '/' + incidence.id, imageName);
          if (r && r.ok && r.dataUrl) {
            blocks.push('![' + imageName + '](' + r.dataUrl + ')');
            blocks.push('');
          } else {
            blocks.push('(No se pudo leer la imagen: ' + imageName + ')');
            blocks.push('');
          }
        } catch (err) {
          blocks.push('(No se pudo leer la imagen: ' + imageName + ')');
          blocks.push('');
        }
      }
    }
    blocks.push('---');
    blocks.push('');
  }
  const markdown = blocks.join('\n').trim();
  await window.api.writeClipboard(markdown);
  const task = state.tasks.find((item) => item.id === taskId);
  setTaskMessage(
    'Arreglos de "' + (task ? task.title : '') + '" copiados al portapapeles.',
    scope
  );
}

async function addImageToExistingIncidence(fullId, files) {
  const list = Array.from(files || []);
  const ACCEPTED_IMAGE_TYPES = ['image/png','image/jpeg','image/jpg','image/gif','image/webp'];
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const MAX_IMAGES = 20;
  let rejected = 0;
  let overflow = 0;
  const messages = [];
  for (const file of list) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) { rejected += 1; continue; }
    if (overflow) continue;
    const bytes = await file.arrayBuffer();
    const result = await window.api.addTaskIncidenceImage(fullId, { type: file.type, bytes });
    if (!result || !result.ok) { rejected += 1; continue; }
  }
  if (rejected) { messages.push((rejected === 1 ? 'Se rechazo 1 archivo' : 'Se rechazaron ' + rejected + ' archivos') + ': usa PNG, JPG, GIF o WebP de hasta 10 MB.'); }
  if (overflow) { messages.push('Cada incidencia admite un maximo de ' + MAX_IMAGES + ' imagenes.'); }
  if (messages.length) { els.taskIncidenceImageError.textContent = messages.join(' '); els.taskIncidenceImageError.classList.remove('hidden'); } else { els.taskIncidenceImageError.textContent = ''; els.taskIncidenceImageError.classList.add('hidden'); }
  const taskId = fullId.split('/')[0];
  await loadTaskIncidences(taskId);
}

function openImageViewer(src, name) {
  if (!src) return;
  els.imageViewerImg.src = src;
  els.imageViewerName.textContent = name || '';
  els.imageViewer.classList.remove('hidden');
}

function closeImageViewer() {
  els.imageViewer.classList.add('hidden');
  els.imageViewerImg.src = '';
  els.imageViewerName.textContent = '';
}

async function toggleTaskIncidenceDone(fullId, done) {
  const result = await window.api.updateTaskIncidence(fullId, { done });
  if (!result || !result.ok) {
    setTaskMessage('No se pudo actualizar el arreglo.', 'detail');
    return false;
  }
  const taskId = fullId.split('/')[0];
  await loadTaskIncidences(taskId);
  return true;
}

async function deleteSelectedTaskIncidence(fullId) {
  const taskId = fullId.split('/')[0];
  const result = await window.api.deleteTaskIncidence(fullId);
  if (!result || !result.ok) {
    setTaskMessage('No se pudo eliminar el arreglo.', 'detail');
    return;
  }
  await loadTaskIncidences(taskId);
}
init();

// Interruptor de modo claro/oscuro: aplica el tema al instante y lo persiste.
if (els.themeToggle) {
  els.themeToggle.addEventListener('change', async () => {
    const theme = els.themeToggle.checked ? 'light' : 'dark';
    applyTheme(theme);
    if (state.config) {
      try {
        await window.api.saveConfig({ ...state.config, theme });
      } catch (err) {
        // El tema ya se aplicó en pantalla; un fallo de persistencia no bloquea la UI.
      }
    }
  });
}
