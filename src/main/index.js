const {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  Notification,
  clipboard,
  globalShortcut,
  Tray,
  Menu,
  screen,
  nativeImage,
} = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');
const {
  DEFAULT_BUG_HOTKEY,
  DEFAULT_TASK_CAPTURE_HOTKEY,
  DEFAULT_SEARCH_HOTKEY,
} = require('../domain/entities/config');
const { GetConfig, SaveConfig } = require('../application/use-cases/config-use-cases');
const { IssueContext } = require('../application/services/issue-context');
const { IssueCopyCache } = require('../application/services/issue-copy-cache');
const {
  GetCachedIssueCopyRaw,
  GetIssueCopyData,
  GetJiraUser,
  GetNotifications,
  SearchIssues,
} = require('../application/use-cases/jira-use-cases');
const { CopyIssue } = require('../application/use-cases/copy-issue-use-cases');
const {
  AddBugImage,
  BuildBugMarkdown,
  ClearBugDraft,
  CopyBugImagePaths,
  CopyBugMarkdown,
  CreateBug,
  DeleteBug,
  GetBugContext,
  GetBugDraft,
  ListBugs,
  OpenBugFolder,
  ReadBugImage,
  RemoveBugImage,
  SaveBugDraft,
  UpdateBug,
} = require('../application/use-cases/bug-use-cases');
const { JsonConfigRepository } = require('../frameworks/drivers/json-config-repository');
const { JsonBugRepository } = require('../frameworks/drivers/json-bug-repository');
const { JsonTaskRepository } = require('../frameworks/drivers/json-task-repository');
const {
  ListTasks,
  CreateTask,
  UpdateTask,
  DeleteTask,
  ListTaskIncidences,
  CreateTaskIncidence,
  UpdateTaskIncidence,
  DeleteTaskIncidence,
  AddTaskIncidenceImage,
  ReadTaskIncidenceImage,
  RemoveTaskIncidenceImage,
  BuildTaskIncidenceMarkdown,
  CopyTaskIncidenceMarkdown,
} = require('../application/use-cases/task-use-cases');
const { registerTaskHandlers } = require('../interface-adapters/ipc/task-handlers');
const { GitLabApiClient } = require('../frameworks/drivers/gitlab-client');
const { GitHubApiClient } = require('../frameworks/drivers/github-client');
const { JiraApiClient } = require('../frameworks/drivers/jira-client');
const { NodeFileSystemPort } = require('../frameworks/drivers/node-file-system-port');
const { ElectronShortcutPort } = require('../frameworks/electron/electron-shortcut-port');
const { ElectronAppEnvironment } = require('../frameworks/electron/electron-app-environment');
const { ElectronClipboardPort } = require('../frameworks/electron/electron-clipboard-port');
const { ElectronNotifierPort } = require('../frameworks/electron/electron-notifier-port');
const { ElectronShellPort } = require('../frameworks/electron/electron-shell-port');
const { ElectronUpdaterPort } = require('../frameworks/electron/electron-updater-port');
const {
  CompareGitHubBranches,
  CompareGitLabBranches,
  ListGitHubBranches,
  ListGitHubRepos,
  ListGitLabBranches,
  ListGitLabProjects,
  TestGitHubConnection,
  TestGitLabConnection,
} = require('../application/use-cases/provider-use-cases');
const { registerConfigHandlers } = require('../interface-adapters/ipc/config-handlers');
const { registerBugHandlers } = require('../interface-adapters/ipc/bug-handlers');
const { registerProviderHandlers } = require('../interface-adapters/ipc/provider-handlers');
const { registerJiraHandlers } = require('../interface-adapters/ipc/jira-handlers');
const { registerCopyHandlers } = require('../interface-adapters/ipc/copy-handlers');
const { registerClipboardHandlers } = require('../interface-adapters/ipc/clipboard-handlers');
const { registerNotificationHandlers } = require('../interface-adapters/ipc/notification-handlers');
const { registerShellHandlers } = require('../interface-adapters/ipc/shell-handlers');
const { registerUpdaterHandlers } = require('../interface-adapters/ipc/updater-handlers');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// El renombrado de NotiJira a desTajo cambia la carpeta de datos de usuario,
// porque Electron la deriva del nombre de la app. Se copia una sola vez lo que
// el usuario ya tenia (configuracion, incidencias y copias) para no perderlo.
// Nunca se mueve ni se sobrescribe: si la carpeta nueva ya tiene configuracion,
// la migracion no hace nada.
function migrateLegacyUserData() {
  const target = app.getPath('userData');
  const marker = path.join(target, '.renamed-from-notijira');
  try {
    if (fs.existsSync(path.join(target, 'config.json')) || fs.existsSync(marker)) {
      return;
    }

    const appData = app.getPath('appData');
    const entries = ['config.json', 'bugs', 'copied'];

    for (const legacyName of ['NotiJira', 'notijira']) {
      const source = path.join(appData, legacyName);
      if (source === target || !fs.existsSync(source)) continue;

      let copied = false;
      fs.mkdirSync(target, { recursive: true });
      for (const entry of entries) {
        const from = path.join(source, entry);
        if (!fs.existsSync(from)) continue;
        fs.cpSync(from, path.join(target, entry), {
          recursive: true,
          force: false,
          errorOnExist: false,
        });
        copied = true;
      }
      if (!copied) continue;

      fs.writeFileSync(marker, legacyName, 'utf-8');
      return;
    }
  } catch (err) {
    // Un fallo aqui no debe impedir el arranque: la app empieza sin datos previos.
    console.error('No se pudo migrar la configuracion anterior:', err.message);
  }
}

migrateLegacyUserData();

let mainWindow;

const configRepository = new JsonConfigRepository(
  path.join(app.getPath('userData'), 'config.json')
);

const gitLabClient = new GitLabApiClient();
const gitHubClient = new GitHubApiClient();
const testGitLab = new TestGitLabConnection(gitLabClient);
const testGitHub = new TestGitHubConnection(gitHubClient);
const listGitLabProjects = new ListGitLabProjects(gitLabClient);
const listGitLabBranches = new ListGitLabBranches(gitLabClient);
const listGitHubRepos = new ListGitHubRepos(gitHubClient);
const listGitHubBranches = new ListGitHubBranches(gitHubClient);
const compareGitLabBranches = new CompareGitLabBranches(gitLabClient);
const compareGitHubBranches = new CompareGitHubBranches(gitHubClient);

const jiraClient = new JiraApiClient();
const issueContext = new IssueContext();
const issueCopyCache = new IssueCopyCache(jiraClient);
const getJiraUser = new GetJiraUser(jiraClient);
const getJiraNotifications = new GetNotifications(jiraClient);
const searchIssuesForCopy = new SearchIssues(jiraClient);
const getCachedIssueCopyRaw = new GetCachedIssueCopyRaw({
  cache: issueCopyCache,
  issueContext,
});
const getIssueCopyData = new GetIssueCopyData(getCachedIssueCopyRaw);

// ---------------------------------------------------------------------------
// Bandeja de incidencias (captura rapida)
// ---------------------------------------------------------------------------

let captureWindow = null;
let taskCaptureWindow = null;
let tray = null;
let isQuitting = false;

const bugsRoot = path.join(app.getPath('userData'), 'bugs');
const bugRepository = new JsonBugRepository(bugsRoot);
const clipboardPort = new ElectronClipboardPort(clipboard);

const copyFileSystem = new NodeFileSystemPort();

const copyIssue = new CopyIssue({
  getCachedIssueCopyRaw,
  compareGitLabBranches,
  compareGitHubBranches,
  jiraClient,
  fileSystem: copyFileSystem,
  clipboard: clipboardPort,
  copiedRoot: path.join(app.getPath('userData'), 'copied'),
});

const buildBugMarkdown = new BuildBugMarkdown(bugRepository);
const listBugs = new ListBugs(bugRepository);
const createBug = new CreateBug({ repository: bugRepository });
const updateBug = new UpdateBug({ repository: bugRepository });
const deleteBug = new DeleteBug(bugRepository);
const addBugImage = new AddBugImage({ repository: bugRepository });
const readBugImage = new ReadBugImage(bugRepository);
const removeBugImage = new RemoveBugImage({ repository: bugRepository });
const copyBugMarkdown = new CopyBugMarkdown({
  buildMarkdown: buildBugMarkdown,
  clipboard: clipboardPort,
});
const copyBugImagePaths = new CopyBugImagePaths({
  repository: bugRepository,
  clipboard: clipboardPort,
});
const getBugDraft = new GetBugDraft(bugRepository);
const saveBugDraft = new SaveBugDraft(bugRepository);
const clearBugDraft = new ClearBugDraft(bugRepository);
const getBugContext = new GetBugContext({ issueContext, clipboard: clipboardPort });

// ---------------------------------------------------------------------------
// Tareas (captura rapida vinculada a una tarea)
// ---------------------------------------------------------------------------

const tasksRoot = path.join(app.getPath('userData'), 'tasks');
const taskRepository = new JsonTaskRepository(tasksRoot);

const listTasks = new ListTasks({ repository: taskRepository });
const createTask = new CreateTask({ repository: taskRepository });
const updateTask = new UpdateTask({ repository: taskRepository });
const deleteTask = new DeleteTask({ repository: taskRepository });
const listTaskIncidences = new ListTaskIncidences({ repository: taskRepository });
const createTaskIncidence = new CreateTaskIncidence({ repository: taskRepository });
const updateTaskIncidence = new UpdateTaskIncidence({ repository: taskRepository });
const deleteTaskIncidence = new DeleteTaskIncidence({ repository: taskRepository });
const addTaskIncidenceImage = new AddTaskIncidenceImage({ repository: taskRepository });
const readTaskIncidenceImage = new ReadTaskIncidenceImage({ repository: taskRepository });
const removeTaskIncidenceImage = new RemoveTaskIncidenceImage({ repository: taskRepository });
const buildTaskIncidenceMarkdown = new BuildTaskIncidenceMarkdown({ repository: taskRepository });
const copyTaskIncidenceMarkdown = new CopyTaskIncidenceMarkdown({
  repository: taskRepository,
  clipboard: clipboardPort,
});

// ---------------------------------------------------------------------------
// Servicios de escritorio (portapapeles, enlaces, notificaciones y updates)
// ---------------------------------------------------------------------------

const shellPort = new ElectronShellPort({ shell, openPathRoot: bugsRoot });

const notifier = new ElectronNotifierPort({
  Notification,
  shellPort,
  iconPath: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
});

const openBugFolder = new OpenBugFolder({
  repository: bugRepository,
  shell: shellPort,
});

/**
 * Lee la URL del servidor de actualizaciones de la configuracion guardada.
 *
 * @returns {string}
 */
function storedUpdateUrl() {
  const config = configRepository.read();
  return (config && config.updateUrl ? config.updateUrl : '').trim();
}

const updater = new ElectronUpdaterPort({
  autoUpdater,
  isPackaged: () => app.isPackaged,
  sendStatus: (payload) => sendUpdaterStatus(payload),
  notify: notifier,
  updateUrl: storedUpdateUrl(),
});

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function showCaptureWindow() {
  if (!captureWindow || captureWindow.isDestroyed()) {
    captureWindow = new BrowserWindow({
      width: 520,
      height: 620,
      minWidth: 420,
      minHeight: 460,
      frame: false,
      resizable: true,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      autoHideMenuBar: true,
      show: false,
      title: 'Capturar incidencia',
      backgroundColor: '#0b0f0d',
      webPreferences: {
        preload: path.join(__dirname, '..', 'preload', 'capture.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    const captureDevUrl = rendererDevUrl('capture/index.html');
    if (captureDevUrl) {
      captureWindow.loadURL(captureDevUrl);
    } else {
      captureWindow.loadFile(path.join(__dirname, '..', 'renderer', 'capture', 'index.html'));
    }
    captureWindow.on('closed', () => {
      captureWindow = null;
    });
  }

  const wasVisible = captureWindow.isVisible();

  try {
    const point = screen.getCursorScreenPoint();
    const area = screen.getDisplayNearestPoint(point).workArea;
    const [width, height] = captureWindow.getSize();
    captureWindow.setPosition(
      Math.round(area.x + (area.width - width) / 2),
      Math.round(area.y + (area.height - height) / 3)
    );
  } catch (err) {
    /* sin informacion de pantalla, se deja la posicion por defecto */
  }

  captureWindow.show();
  captureWindow.focus();

  // Solo se reinicia el formulario al reabrir: pulsar el atajo con la ventana
  // ya visible no debe borrar lo que el usuario esta escribiendo.
  if (!wasVisible && captureWindow.webContents && !captureWindow.webContents.isLoading()) {
    captureWindow.webContents.send('capture:shown');
  }
}

function showTaskCaptureWindow() {
  if (!taskCaptureWindow || taskCaptureWindow.isDestroyed()) {
    taskCaptureWindow = new BrowserWindow({
      width: 720,
      height: 850,
      minWidth: 560,
      minHeight: 640,
      frame: false,
      resizable: true,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      autoHideMenuBar: true,
      show: false,
      title: 'Capturar tarea',
      backgroundColor: '#0b0f0d',
      webPreferences: {
        preload: path.join(__dirname, '..', 'preload', 'task-capture.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    const taskCaptureDevUrl = rendererDevUrl('task-capture/index.html');
    if (taskCaptureDevUrl) {
      taskCaptureWindow.loadURL(taskCaptureDevUrl);
    } else {
      taskCaptureWindow.loadFile(
        path.join(__dirname, '..', 'renderer', 'task-capture', 'index.html')
      );
    }
    taskCaptureWindow.on('closed', () => {
      taskCaptureWindow = null;
    });
  }

  const wasVisible = taskCaptureWindow.isVisible();

  try {
    const point = screen.getCursorScreenPoint();
    const area = screen.getDisplayNearestPoint(point).workArea;
    const [width, height] = taskCaptureWindow.getSize();
    taskCaptureWindow.setPosition(
      Math.round(area.x + (area.width - width) / 2),
      Math.round(area.y + (area.height - height) / 3)
    );
  } catch (err) {
    /* sin informacion de pantalla, se deja la posicion por defecto */
  }

  taskCaptureWindow.show();
  taskCaptureWindow.focus();

  if (
    !wasVisible &&
    taskCaptureWindow.webContents &&
    !taskCaptureWindow.webContents.isLoading()
  ) {
    taskCaptureWindow.webContents.send('task-capture:shown');
  }
}

function createTray() {
  if (!Tray || !nativeImage) return;
  try {
    const icon = nativeImage.createFromPath(
      path.join(__dirname, '..', '..', 'assets', 'icon.png')
    );
    tray = new Tray(icon);
  } catch (err) {
    tray = null;
    return;
  }
  tray.setToolTip('desTajo');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Capturar incidencia', click: () => showCaptureWindow() },
      { label: 'Abrir desTajo', click: () => showMainWindow() },
      { type: 'separator' },
      {
        label: 'Salir',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ])
  );
  tray.on('click', () => showCaptureWindow());
}

ipcMain.handle('app:version', () => app.getVersion());

const shortcutPort = new ElectronShortcutPort({
  globalShortcut,
  onActivate: () => showCaptureWindow(),
});

const taskShortcutPort = new ElectronShortcutPort({
  globalShortcut,
  onActivate: () => showTaskCaptureWindow(),
});

const appEnvironment = new ElectronAppEnvironment({
  app,
  configureUpdaterFeed: () => updater.configureFeed(storedUpdateUrl()),
});

registerConfigHandlers({
  ipcMain,
  getConfig: new GetConfig(configRepository, shortcutPort, taskShortcutPort),
  saveConfig: new SaveConfig({
    repository: configRepository,
    shortcuts: shortcutPort,
    taskShortcuts: taskShortcutPort,
    environment: appEnvironment,
  }),
});

registerProviderHandlers({
  ipcMain,
  testGitLab,
  testGitHub,
  listGitLabProjects,
  listGitLabBranches,
  listGitHubRepos,
  listGitHubBranches,
});

registerJiraHandlers({
  ipcMain,
  getJiraUser,
  getNotifications: getJiraNotifications,
  searchIssues: searchIssuesForCopy,
  getIssueCopyData,
});

registerCopyHandlers({ ipcMain, copyIssue });

registerBugHandlers({
  ipcMain,
  listBugs,
  createBug,
  updateBug,
  deleteBug,
  addBugImage,
  readBugImage,
  removeBugImage,
  buildBugMarkdown,
  copyBugMarkdown,
  copyBugImagePaths,
  getBugDraft,
  saveBugDraft,
  clearBugDraft,
  getBugContext,
  openBugFolder,
  openCaptureWindow: () => showCaptureWindow(),
  closeCaptureWindow: () => {
    if (captureWindow && !captureWindow.isDestroyed()) captureWindow.hide();
  },
});

registerTaskHandlers({
  ipcMain,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  listTaskIncidences,
  createTaskIncidence,
  updateTaskIncidence,
  deleteTaskIncidence,
  addTaskIncidenceImage,
  readTaskIncidenceImage,
  removeTaskIncidenceImage,
  buildTaskIncidenceMarkdown,
  copyTaskIncidenceMarkdown,
  closeCaptureWindow: () => {
    if (taskCaptureWindow && !taskCaptureWindow.isDestroyed()) {
      taskCaptureWindow.hide();
    }
  },
});

registerClipboardHandlers({ ipcMain, clipboard: clipboardPort });

registerShellHandlers({ ipcMain, shell: shellPort });

registerNotificationHandlers({ ipcMain, notifier });

// El progreso de la descarga lo consume el renderer: sin este aviso la app
// solo decia "Buscando..." mientras se descargaba el instalador.
function sendUpdaterStatus(payload) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('updater:status', payload);
}

registerUpdaterHandlers({ ipcMain, updater });

function rendererDevUrl(page) {
  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (app.isPackaged || !devServerUrl) return '';
  return `${devServerUrl.replace(/\/+$/, '')}/${page}`;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 720,
    minHeight: 520,
    maximized: true,
    title: 'desTajo',
    backgroundColor: '#0b0f0d',
    icon: path.join(
      __dirname,
      '..',
      '..',
      'assets',
      process.platform === 'win32' ? 'icon.ico' : 'icon.png'
    ),
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  const mainDevUrl = rendererDevUrl('index.html');
  if (mainDevUrl) {
    mainWindow.loadURL(mainDevUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  }

  // Con bandeja activa, cerrar la ventana la oculta: el atajo de captura debe
  // seguir disponible aunque no haya ventana principal a la vista.
  mainWindow.on('close', (event) => {
    if (isQuitting || !tray) return;
    event.preventDefault();
    mainWindow.hide();
  });
}

const hasSingleInstanceLock =
  typeof app.requestSingleInstanceLock === 'function'
    ? app.requestSingleInstanceLock()
    : true;

if (!hasSingleInstanceLock) {
  app.quit();
} else if (typeof app.on === 'function') {
  app.on('second-instance', () => showMainWindow());
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.destajo.app');
  }
  const config = configRepository.read();
  shortcutPort.apply((config && config.bugHotkey) || DEFAULT_BUG_HOTKEY);
  if (globalShortcut && typeof globalShortcut.register === 'function') {
    globalShortcut.register(DEFAULT_TASK_CAPTURE_HOTKEY, () => {
      if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
        mainWindow.webContents.send('task:capture');
      }
    });
    globalShortcut.register(DEFAULT_SEARCH_HOTKEY, () => {
      if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
        mainWindow.webContents.send('search:toggle');
      }
    });
  }
  createWindow();
  updater.setup();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  if (globalShortcut && typeof globalShortcut.unregisterAll === 'function') {
    globalShortcut.unregisterAll();
  }
});

app.on('window-all-closed', () => {
  // La bandeja mantiene viva la aplicacion para que el atajo siga funcionando.
  if (process.platform !== 'darwin' && !tray) app.quit();
});
