/**
 * Registers the clipboard channel.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {import('../../application/ports/bug-repository').ClipboardPort} dependencies.clipboard
 * @returns {void}
 */
function registerClipboardHandlers({ ipcMain, clipboard }) {
  ipcMain.handle('clipboard:writeText', (_event, text) => {
    try {
      if (typeof text !== 'string') return false;
      clipboard.writeText(text);
      return true;
    } catch (err) {
      return false;
    }
  });

  ipcMain.handle('clipboard:readText', () => {
    try {
      return clipboard.readText();
    } catch (err) {
      return '';
    }
  });
}

module.exports = { registerClipboardHandlers };
