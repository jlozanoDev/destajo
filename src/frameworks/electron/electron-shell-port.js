const { isSafeExternalUrl } = require('../../domain/entities/external-link');

/**
 * @typedef {import('../../application/ports/desktop-services').ShellPort} ShellPort
 */

/**
 * External links opened by the Electron main process.
 *
 * This is the only place in the application that calls `shell.openExternal`,
 * and it only opens `http` and `https` URLs: every caller, the IPC channel
 * and the desktop notification alike, shares this one rule.
 */
class ElectronShellPort {
  /**
   * @param {{ shell: import('electron').Shell }} dependencies
   */
  constructor({ shell }) {
    this.shell = shell;
  }

  /**
   * Opens an external URL when the URL is safe to open.
   *
   * @param {string} url
   * @returns {Promise<boolean>} true when the URL was handed to the system
   */
  async openExternal(url) {
    if (!isSafeExternalUrl(url)) return false;
    await this.shell.openExternal(url);
    return true;
  }
}

module.exports = { ElectronShellPort };
