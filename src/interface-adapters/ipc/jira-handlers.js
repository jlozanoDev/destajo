/**
 * @typedef {import('../../application/use-cases/jira-use-cases').GetIssueCopyData} GetIssueCopyData
 * @typedef {import('../../application/use-cases/jira-use-cases').GetJiraUser} GetJiraUser
 * @typedef {import('../../application/use-cases/jira-use-cases').GetNotifications} GetNotifications
 * @typedef {import('../../application/use-cases/jira-use-cases').SearchIssues} SearchIssues
 */

/**
 * Registers the Jira channels. Every handler answers with the shared result
 * shape and never rejects across IPC.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {GetJiraUser} dependencies.getJiraUser
 * @param {GetNotifications} dependencies.getNotifications
 * @param {SearchIssues} dependencies.searchIssues
 * @param {GetIssueCopyData} dependencies.getIssueCopyData
 * @returns {void}
 */
function registerJiraHandlers({
  ipcMain,
  getJiraUser,
  getNotifications,
  searchIssues,
  getIssueCopyData,
}) {
  ipcMain.handle('jira:test', async (_event, config) => {
    try {
      const result = await getJiraUser.execute(config);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('jira:notifications', async (_event, config) => {
    try {
      const result = await getNotifications.execute(config);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('jira:searchIssues', async (_event, payload) => {
    try {
      const found = await searchIssues.execute(
        payload && payload.config,
        payload && payload.query
      );
      return {
        ok: true,
        results: found.results,
        ...(found.error ? { error: found.error } : {}),
      };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('jira:issueCopyData', async (_event, payload) => {
    try {
      const result = await getIssueCopyData.execute(
        payload && payload.config,
        payload && payload.issueKey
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

module.exports = { registerJiraHandlers };
