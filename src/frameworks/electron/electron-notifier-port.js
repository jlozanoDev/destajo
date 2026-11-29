/**
 * @typedef {import('../../application/ports/desktop-services').NotifierPort} NotifierPort
 */

/**
 * Desktop notifications backed by injected Electron services.
 */
class ElectronNotifierPort {
  /**
   * @param {Object} dependencies
   * @param {typeof import('electron').Notification} dependencies.Notification
   * @param {import('electron').Shell} dependencies.shell
   * @param {string} dependencies.iconPath
   */
  constructor({ Notification, shell, iconPath }) {
    this.Notification = Notification;
    this.shell = shell;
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
        this.shell.openExternal(url);
      });
    }

    notification.show();
    return true;
  }
}

module.exports = { ElectronNotifierPort };
