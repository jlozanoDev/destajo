const { isSafeExternalUrl } = require('../../domain/entities/external-link');

/**
 * Registers the external-link channel.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {import('../../application/ports/desktop-services').ShellPort} dependencies.shell
 * @returns {void}
 */
function registerShellHandlers({ ipcMain, shell }) {
  ipcMain.handle('shell:openExternal', async (_event, url) => {
    try {
      if (!isSafeExternalUrl(url)) return false;
      await shell.openExternal(url);
      return true;
    } catch (err) {
      return false;
    }
  });
}

module.exports = { registerShellHandlers };
