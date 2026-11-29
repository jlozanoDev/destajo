/**
 * Registers the desktop notification channel.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {import('../../application/ports/desktop-services').NotifierPort} dependencies.notifier
 * @returns {void}
 */
function registerNotificationHandlers({ ipcMain, notifier }) {
  ipcMain.handle('notify', (_event, payload) => {
    try {
      const { title, body, url } = payload || {};
      return notifier.notify({ title, body, url });
    } catch (err) {
      return false;
    }
  });
}

module.exports = { registerNotificationHandlers };
