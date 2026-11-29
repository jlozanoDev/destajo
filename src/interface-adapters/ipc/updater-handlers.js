/**
 * Registers the updater check channel.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {import('../../application/ports/desktop-services').UpdaterPort} dependencies.updater
 * @returns {void}
 */
function registerUpdaterHandlers({ ipcMain, updater }) {
  ipcMain.handle('updater:check', async () => {
    try {
      return await updater.check();
    } catch (err) {
      return { updateInfo: null, error: errorMessage(err) };
    }
  });
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  try {
    return error instanceof Error ? error.message : String(error);
  } catch (err) {
    return 'Error desconocido';
  }
}

module.exports = { registerUpdaterHandlers };
