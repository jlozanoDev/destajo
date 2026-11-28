/**
 * @typedef {import('../../application/ports/config-repository').AppEnvironmentPort} AppEnvironmentPort
 */

/**
 * Environment side effects owned by the Electron main process: the updater
 * feed and the Windows autostart entry.
 */
class ElectronAppEnvironment {
  /**
   * @param {Object} dependencies
   * @param {import('electron').App} dependencies.app
   * @param {() => void} dependencies.configureUpdaterFeed
   */
  constructor({ app, configureUpdaterFeed }) {
    this.app = app;
    this.configureUpdaterFeed = configureUpdaterFeed;
  }

  /**
   * @returns {void}
   */
  configureUpdater() {
    this.configureUpdaterFeed();
  }

  /**
   * @param {boolean} enabled
   * @returns {void}
   */
  setStartAtLogin(enabled) {
    if (!this.app.isPackaged || typeof this.app.setLoginItemSettings !== 'function') return;
    try {
      this.app.setLoginItemSettings({ openAtLogin: !!enabled });
    } catch (err) {
      // Autostart is best effort: the rest of the app keeps working.
    }
  }
}

module.exports = { ElectronAppEnvironment };
