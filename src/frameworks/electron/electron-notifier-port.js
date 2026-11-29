/**
 * @typedef {import('../../application/ports/desktop-services').NotifierPort} NotifierPort
 * @typedef {import('../../application/ports/desktop-services').ShellPort} ShellPort
 */

/**
 * Desktop notifications backed by injected Electron services.
 */
class ElectronNotifierPort {
  /**
   * @param {Object} dependencies
   * @param {typeof import('electron').Notification} dependencies.Notification
   * @param {ShellPort} dependencies.shellPort
   *   The port that opens external links, so a notification click follows the
   *   same rule as the IPC channel: only `http` and `https` URLs are opened.
   * @param {string} dependencies.iconPath
   */
  constructor({ Notification, shellPort, iconPath }) {
    this.Notification = Notification;
    this.shellPort = shellPort;
    this.iconPath = iconPath;
  }

  /**
   * @param {{ title?: string, body?: string, url?: string }} payload
   * @returns {boolean}
   */
  notify({ title, body, url }) {
    if (!this.Notification.isSupported()) return false;

    const notification = new this.Notification({
      title: title || 'desTajo',
      body: body || '',
      icon: this.iconPath,
    });

    if (url) {
      notification.on('click', () => {
        this.shellPort.openExternal(url);
      });
    }

    notification.show();
    return true;
  }
}

module.exports = { ElectronNotifierPort };
