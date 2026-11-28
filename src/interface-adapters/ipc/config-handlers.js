/**
 * @typedef {import('../../application/use-cases/config-use-cases').GetConfig} GetConfig
 * @typedef {import('../../application/use-cases/config-use-cases').SaveConfig} SaveConfig
 */

/**
 * Registers the configuration channels. The adapter only translates between
 * the IPC boundary and the use cases.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {GetConfig} dependencies.getConfig
 * @param {SaveConfig} dependencies.saveConfig
 * @returns {void}
 */
function registerConfigHandlers({ ipcMain, getConfig, saveConfig }) {
  ipcMain.handle('config:get', () => getConfig.execute());

  ipcMain.handle('config:save', (_event, config) => saveConfig.execute(config));
}

module.exports = { registerConfigHandlers };
