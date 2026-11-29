/**
 * @typedef {import('../../application/ports/desktop-services').ShellPort} ShellPort
 */

/**
 * External links opened by the Electron main process.
 */
class ElectronShellPort {
  /**
   * @param {{ shell: import('electron').Shell }} dependencies
   */
  constructor({ shell }) {
    this.shell = shell;
  }

  /**
   * @param {string} url
   * @returns {Promise<void>}
   */
  openExternal(url) {
    return this.shell.openExternal(url);
  }
}

module.exports = { ElectronShellPort };
