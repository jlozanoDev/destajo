/**
 * @typedef {import('../../application/ports/desktop-services').UpdaterPort} UpdaterPort
 * @typedef {import('../../application/ports/desktop-services').NotifierPort} NotifierPort
 */

const UPDATE_INTERVAL_MS = 6 * 60 * 60 * 1000;

/**
 * Update lifecycle backed by an injected electron-updater instance.
 */
class ElectronUpdaterPort {
  /**
   * @param {Object} dependencies
   * @param {any} dependencies.autoUpdater
   * @param {boolean | (() => boolean)} dependencies.isPackaged
   * @param {(payload: Object) => void} dependencies.sendStatus
   * @param {NotifierPort} dependencies.notify
   * @param {string} [dependencies.updateUrl]
   */
  constructor({ autoUpdater, isPackaged, sendStatus, notify, updateUrl = '' }) {
    this.autoUpdater = autoUpdater;
    // El estado de empaquetado se consulta en el momento de usarlo: la app
    // puede cambiar de estado durante su vida y el canal debe reflectarlo.
    this.isPackaged =
      typeof isPackaged === 'function' ? isPackaged : () => Boolean(isPackaged);
    this.sendStatus = sendStatus;
    this.notifier = notify;
    this.updateUrl = updateUrl;
    this.updateTimer = null;
  }

  /**
   * @param {string} updateUrl
   * @returns {void}
   */
  configureFeed(updateUrl) {
    const normalizedUrl = updateUrl.trim();
    if (normalizedUrl) {
      this.autoUpdater.setFeedURL({
        provider: 'generic',
        url: normalizedUrl.replace(/\/+$/, '') + '/',
      });
    } else {
      this.autoUpdater.setFeedURL({ provider: 'github', owner: 'jlozanoDev', repo: 'destajo' });
    }
  }

  /**
   * @returns {void}
   */
  setup() {
    this.autoUpdater.autoDownload = true;
    this.autoUpdater.autoInstallOnAppQuit = true;

    this.autoUpdater.on('update-available', (/** @type {any} */ info) => {
      this.sendStatus({ phase: 'available', version: info.version });
      this.notifier.notify({
        title: 'Actualizacion disponible',
        body: `Descargando desTajo ${info.version}...`,
      });
    });

    this.autoUpdater.on('download-progress', (/** @type {any} */ progress) => {
      this.sendStatus({
        phase: 'progress',
        percent: Math.max(0, Math.min(100, Math.round(Number(progress.percent) || 0))),
        transferred: Number(progress.transferred) || 0,
        total: Number(progress.total) || 0,
        bytesPerSecond: Number(progress.bytesPerSecond) || 0,
      });
    });

    this.autoUpdater.on('update-downloaded', (/** @type {any} */ info) => {
      this.sendStatus({ phase: 'downloaded', version: info.version });
      this.notifier.notify({
        title: 'Actualizacion lista',
        body: `desTajo ${info.version} se instalara ahora.`,
      });
      this.autoUpdater.quitAndInstall(true, true);
    });

    this.autoUpdater.on('error', (/** @type {any} */ err) => {
      this.sendStatus({ phase: 'error', error: err.message });
      console.error('Error del actualizador:', err.message);
    });

    this.configureFeed(this.updateUrl);

    if (!this.isPackaged()) return;

    this.autoUpdater.checkForUpdates().catch(() => {});
    if (this.updateTimer) clearInterval(this.updateTimer);
    this.updateTimer = setInterval(() => {
      this.autoUpdater.checkForUpdates().catch(() => {});
    }, UPDATE_INTERVAL_MS);
  }

  /**
   * @returns {Promise<{ updateInfo: unknown, message: string } | { updateInfo: null, error: string }>}
   */
  async check() {
    if (!this.isPackaged()) {
      return { updateInfo: null, message: 'Solo disponible en app empaquetada' };
    }
    try {
      const result = await this.autoUpdater.checkForUpdates();
      const updateInfo = (result && result.updateInfo) || null;
      const isUpdateAvailable = Boolean(result && result.isUpdateAvailable);
      if (!isUpdateAvailable || !updateInfo) {
        return { updateInfo: null, message: 'Ya tienes la ultima version' };
      }
      return {
        updateInfo,
        message: `Nueva version: ${updateInfo.version}`,
      };
    } catch (err) {
      return { updateInfo: null, error: errorMessage(err) };
    }
  }
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

module.exports = { ElectronUpdaterPort };
