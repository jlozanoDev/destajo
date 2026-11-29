const path = require('path');
const { isSafeExternalUrl } = require('../../domain/entities/external-link');

/**
 * @typedef {import('../../application/ports/desktop-services').ShellPort} ShellPort
 */

/**
 * External links and folders opened by the Electron main process.
 *
 * This is the only place in the application that calls `shell.openExternal`
 * and `shell.openPath`, and it decides what the operating system is allowed
 * to do: only `http` and `https` URLs, and only folders inside the allowed
 * root of the application. Every caller, the IPC channel and the desktop
 * notification alike, shares these rules.
 */
class ElectronShellPort {
  /**
   * @param {Object} dependencies
   * @param {import('electron').Shell} dependencies.shell
   * @param {string} [dependencies.openPathRoot]
   *   The only folder tree the application is allowed to open.
   */
  constructor({ shell, openPathRoot }) {
    this.shell = shell;
    this.openPathRoot = openPathRoot ? path.resolve(openPathRoot) : '';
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

  /**
   * Opens a folder when it is inside the allowed root.
   *
   * @param {string} folderPath
   * @returns {Promise<boolean>} true when the folder was handed to the system
   */
  async openPath(folderPath) {
    if (typeof folderPath !== 'string' || !folderPath.trim()) return false;
    if (!this.openPathRoot) return false;

    const resolved = path.resolve(folderPath);
    const relative = path.relative(this.openPathRoot, resolved);
    const outside =
      relative === '..' ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative);
    if (!relative || outside) return false;

    // Electron answers with an empty string when it opened the path and with
    // the reason when it did not.
    const failure = await this.shell.openPath(resolved);
    return !failure;
  }
}

module.exports = { ElectronShellPort };
