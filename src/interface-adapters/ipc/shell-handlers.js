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
      // The port owns the rule that decides which URLs may be opened.
      return await shell.openExternal(url);
    } catch (err) {
      return false;
    }
  });
}

module.exports = { registerShellHandlers };
