/**
 * @typedef {import('../../application/use-cases/copy-issue-use-cases').CopyIssue} CopyIssue
 */

/**
 * Registers the copy channel. The handler answers with the shared result
 * shape and never rejects across IPC.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {CopyIssue} dependencies.copyIssue
 * @returns {void}
 */
function registerCopyHandlers({ ipcMain, copyIssue }) {
  ipcMain.handle('copy:issue', async (_event, payload) => {
    try {
      const result = await copyIssue.execute(
        payload && payload.config,
        payload && payload.issueKey,
        payload || {}
      );
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

module.exports = { registerCopyHandlers };
