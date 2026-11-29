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
const { adfToMarkdown, collectMedia } = require('../../adf');
const { DEFAULT_BUG_HOTKEY } = require('../domain/entities/config');
const { formatDateTime } = require('../domain/entities/datetime');
const { COPY_TAB_FIELDS } = require('../domain/entities/issue');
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
  ReadBugImage,
  RemoveBugImage,
  SaveBugDraft,
  UpdateBug,
} = require('../application/use-cases/bug-use-cases');
const { JsonConfigRepository } = require('../frameworks/drivers/json-config-repository');
const { JsonBugRepository } = require('../frameworks/drivers/json-bug-repository');
const { GitLabApiClient } = require('../frameworks/drivers/gitlab-client');
const { GitHubApiClient } = require('../frameworks/drivers/github-client');
const { JiraApiClient, mapLimit } = require('../frameworks/drivers/jira-client');
const { ElectronShortcutPort } = require('../frameworks/electron/electron-shortcut-port');
const { ElectronAppEnvironment } = require('../frameworks/electron/electron-app-environment');
const { ElectronClipboardPort } = require('../frameworks/electron/electron-clipboard-port');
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
// Busqueda y copia de tareas (utilidad "copiar para OpenCode")
// ---------------------------------------------------------------------------

function safeFilename(name) {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .trim();
  return cleaned || 'archivo';
}

async function downloadAsset(config, raw, id, dir, usedNames) {
  const attachment = raw.attachments.find((item) => item.id === String(id));
  const hint = attachment ? attachment.filename : '';
  const endpoints = [`/rest/api/3/attachment/content/${id}?redirect=false`];
  if (hint) {
    endpoints.push(`/secure/attachment/${id}/${encodeURIComponent(hint)}`);
  }

  let bytes = null;
  for (const endpoint of endpoints) {
    try {
      bytes = await jiraClient.fetchBytes(config, endpoint);
      break;
    } catch (err) {
      // se prueba el siguiente endpoint
    }
  }
  if (!bytes) return null;

  let name = safeFilename(hint || `adjunto-${id}`);
  if (usedNames.has(name)) name = `${id}-${name}`;
  usedNames.add(name);

  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, name);
  fs.writeFileSync(dest, bytes);
  return dest;
}

async function copyIssueToClipboard(config, issueKey, selection) {
  const raw = await getCachedIssueCopyRaw.execute(config, issueKey);
  const gitlabSelection = selection.gitlab || {};
  const wantedSections = new Set(
    Array.isArray(selection.sections) ? selection.sections : []
  );
  const wantedComments = new Set(
    Array.isArray(selection.comments) ? selection.comments.map(String) : []
  );

  const sections = COPY_TAB_FIELDS.filter((tab) => {
    if (!wantedSections.has(tab.id)) return false;
    const value = raw.values[tab.id];
    return value !== null && value !== undefined && value !== '';
  });
  const comments = raw.comments.filter((comment) =>
    wantedComments.has(String(comment.id))
  );

  if (!sections.length && !comments.length) {
    throw new Error('No has seleccionado nada para copiar');
  }
  const provider =
    selection.provider ||
    (selection.github && (selection.github.repo || selection.github.repoFullName) ? 'github' : 'gitlab');
  let diffBlock = null;
  if (selection.includeMr) {
    if (provider === 'github') {
      diffBlock = await compareGitHubBranches.execute(config, selection.github || {});
    } else {
      diffBlock = await compareGitLabBranches.execute(config, gitlabSelection);
    }
  }

  // Descarga: todos los adjuntos de la tarea (S3) + los medios inline que
  // aparezcan dentro del contenido seleccionado.
  const media = { mediaIds: [], attachmentIds: [] };
  sections.forEach((tab) => {
    if (raw.values[tab.id] && typeof raw.values[tab.id] === 'object') {
      collectMedia(raw.values[tab.id], media);
    }
  });
  comments.forEach((comment) => collectMedia(comment.body, media));

  const wantedIds = new Set([
    ...raw.attachments.map((item) => item.id),
    ...media.mediaIds,
    ...media.attachmentIds,
  ]);

  const dir = path.join(app.getPath('userData'), 'copied', raw.issue.key);
  const localPaths = new Map();
  const usedNames = new Set();
  let failed = 0;

  await mapLimit([...wantedIds], 4, async (id) => {
    try {
      const dest = await downloadAsset(config, raw, id, dir, usedNames);
      if (dest) localPaths.set(String(id), dest);
      else failed += 1;
    } catch (err) {
      failed += 1;
    }
  });

  const resolveMedia = (id) => {
    const local = localPaths.get(String(id));
    if (local) return local.split(path.sep).join('/');
    const attachment = raw.attachments.find((item) => item.id === String(id));
    return attachment && attachment.url ? attachment.url : '';
  };

  const blocks = [];
  blocks.push(`# ${raw.issue.key} — ${raw.issue.summary}`);
  blocks.push(raw.issue.url);

  for (const tab of sections) {
    const value = raw.values[tab.id];
    let body = '';
    if (tab.kind === 'datetime') body = formatDateTime(value);
    else if (typeof value === 'string') body = value.trim();
    else body = adfToMarkdown(value, { resolveMedia });
    if (body) blocks.push(`## ${tab.label}`, body);
  }

  if (comments.length) {
    blocks.push('## Comentarios');
    for (const comment of comments) {
      const author = (comment.author && comment.author.displayName) || 'Sin autor';
      blocks.push(`### ${author} · ${formatDateTime(comment.created)}`);
      blocks.push(adfToMarkdown(comment.body, { resolveMedia }));
    }
  }

  if (raw.attachments.length) {
    blocks.push('## Adjuntos');
    for (const item of raw.attachments) {
      const target = resolveMedia(item.id);
      blocks.push(target ? `- [${item.filename}](<${target}>)` : `- ${item.filename}`);
    }
  }
  if (diffBlock) {
    blocks.push(diffBlock);
  }

  const markdown = blocks.filter((block) => block !== '').join('\n\n');
  clipboard.writeText(markdown);

  return {
    sections: sections.length,
    comments: comments.length,
    attachments: raw.attachments.length,
    downloaded: localPaths.size,
    failed,
    chars: markdown.length,
    folder: wantedIds.size ? dir : '',
  };
}

// ---------------------------------------------------------------------------
// Bandeja de incidencias (captura rapida)
// ---------------------------------------------------------------------------

let captureWindow = null;
let tray = null;
let isQuitting = false;

const bugRepository = new JsonBugRepository(
  path.join(app.getPath('userData'), 'bugs')
);
const clipboardPort = new ElectronClipboardPort(clipboard);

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

async function openBugFolder(id) {
  await shell.openPath(bugRepository.ensureFolder(id));
}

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

const appEnvironment = new ElectronAppEnvironment({
  app,
  configureUpdaterFeed: () => configureUpdater(),
});

registerConfigHandlers({
  ipcMain,
  getConfig: new GetConfig(configRepository, shortcutPort),
  saveConfig: new SaveConfig({
    repository: configRepository,
    shortcuts: shortcutPort,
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

ipcMain.handle('copy:issue', async (_event, payload) => {
  try {
    const result = await copyIssueToClipboard(
      payload && payload.config,
      payload && payload.issueKey,
      payload || {}
    );
    return { ok: true, ...result };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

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

ipcMain.handle('clipboard:writeText', (_event, text) => {
  if (typeof text !== 'string') return false;
  clipboard.writeText(text);
  return true;
});

ipcMain.handle('shell:openExternal', async (_event, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});

function showNotification(title, body, url) {
  if (!Notification.isSupported()) return false;

  const notification = new Notification({
    title: title || 'desTajo',
    body: body || '',
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
  });

  if (url) {
    notification.on('click', () => {
      shell.openExternal(url);
    });
  }

  notification.show();
  return true;
}

ipcMain.handle('notify', (_event, payload) => {
  const { title, body, url } = payload || {};
  return showNotification(title, body, url);
});

let updateTimer = null;

function configureUpdater() {
  const config = configRepository.read();
  const updateUrl = (config && config.updateUrl ? config.updateUrl : '').trim();

  if (updateUrl) {
    // URL personalizada: servidor genérico (self-hosted)
    autoUpdater.setFeedURL({
      provider: 'generic',
      url: updateUrl.replace(/\/+$/, '') + '/',
    });
  } else {
    // Sin URL custom: usar provider del package.json (GitHub)
    // Forzamos reset para limpiar cualquier feed URL anterior
    autoUpdater.setFeedURL({ provider: 'github', owner: 'jlozanoDev', repo: 'destajo' });
  }
}

// El progreso de la descarga lo consume el renderer: sin este aviso la app
// solo decia "Buscando..." mientras se descargaba el instalador.
function sendUpdaterStatus(payload) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('updater:status', payload);
}

function setupUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    sendUpdaterStatus({ phase: 'available', version: info.version });
    showNotification(
      'Actualizacion disponible',
      `Descargando desTajo ${info.version}...`
    );
  });

  autoUpdater.on('download-progress', (progress) => {
    sendUpdaterStatus({
      phase: 'progress',
      percent: Math.max(0, Math.min(100, Math.round(Number(progress.percent) || 0))),
      transferred: Number(progress.transferred) || 0,
      total: Number(progress.total) || 0,
      bytesPerSecond: Number(progress.bytesPerSecond) || 0,
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdaterStatus({ phase: 'downloaded', version: info.version });
    showNotification(
      'Actualizacion lista',
      `desTajo ${info.version} se instalara ahora.`
    );
    // La bandeja mantiene viva la aplicacion cuando se cierra la ventana, por
    // lo que autoInstallOnAppQuit nunca llegaria a instalarla. quitAndInstall
    // lanza el instalador, cierra este proceso y vuelve a abrir la app.
    autoUpdater.quitAndInstall(true, true);
  });

  autoUpdater.on('error', (err) => {
    sendUpdaterStatus({ phase: 'error', error: err.message });
    console.error('Error del actualizador:', err.message);
  });

  ipcMain.handle('updater:check', async () => {
    if (!app.isPackaged) {
      return { updateInfo: null, message: 'Solo disponible en app empaquetada' };
    }
    try {
      const result = await autoUpdater.checkForUpdates();
      const updateInfo = (result && result.updateInfo) || null;
      // electron-updater devuelve updateInfo siempre, incluso cuando la version
      // instalada ya es la ultima: la senal de "hay version nueva" es
      // isUpdateAvailable, no la presencia de updateInfo.
      const isUpdateAvailable = Boolean(result && result.isUpdateAvailable);
      if (!isUpdateAvailable || !updateInfo) {
        return { updateInfo: null, message: 'Ya tienes la ultima version' };
      }
      return {
        updateInfo,
        message: `Nueva version: ${updateInfo.version}`
      };
    } catch (err) {
      return { updateInfo: null, error: err.message };
    }
  });

  configureUpdater();

  if (!app.isPackaged) return;

  autoUpdater.checkForUpdates().catch(() => {});
  if (updateTimer) clearInterval(updateTimer);
  updateTimer = setInterval(() => {
    autoUpdater.checkForUpdates().catch(() => {});
  }, 6 * 60 * 60 * 1000);
}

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
  createWindow();
  setupUpdater();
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
