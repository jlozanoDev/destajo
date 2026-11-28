/**
 * @typedef {import('../../application/use-cases/provider-use-cases').ListGitHubBranches} ListGitHubBranches
 * @typedef {import('../../application/use-cases/provider-use-cases').ListGitHubRepos} ListGitHubRepos
 * @typedef {import('../../application/use-cases/provider-use-cases').ListGitLabBranches} ListGitLabBranches
 * @typedef {import('../../application/use-cases/provider-use-cases').ListGitLabProjects} ListGitLabProjects
 * @typedef {import('../../application/use-cases/provider-use-cases').TestGitHubConnection} TestGitHubConnection
 * @typedef {import('../../application/use-cases/provider-use-cases').TestGitLabConnection} TestGitLabConnection
 */

/**
 * Registers the GitLab and GitHub channels. Every handler answers with the
 * shared result shape and never rejects across IPC.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {TestGitLabConnection} dependencies.testGitLab
 * @param {TestGitHubConnection} dependencies.testGitHub
 * @param {ListGitLabProjects} dependencies.listGitLabProjects
 * @param {ListGitLabBranches} dependencies.listGitLabBranches
 * @param {ListGitHubRepos} dependencies.listGitHubRepos
 * @param {ListGitHubBranches} dependencies.listGitHubBranches
 * @returns {void}
 */
function registerProviderHandlers(dependencies) {
  const {
    ipcMain,
    testGitLab,
    testGitHub,
    listGitLabProjects,
    listGitLabBranches,
    listGitHubRepos,
    listGitHubBranches,
  } = dependencies;

  // admiten el payload { config, search } del renderer y devuelven truncated para
  // que la interfaz avise cuando la pagina viene llena.
  ipcMain.handle('gitlab:test', async (_event, payload) => {
    try {
      const config = payload && payload.config ? payload.config : payload;
      const result = await testGitLab.execute(config);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('gitlab:projects', async (_event, payload) => {
    try {
      const config = payload && payload.config ? payload.config : payload;
      const search = (payload && payload.search) || '';
      const result = await listGitLabProjects.execute(config, search);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('gitlab:branches', async (_event, payload) => {
    try {
      const result = await listGitLabBranches.execute(
        payload && payload.config,
        payload && payload.projectId,
        (payload && payload.search) || ''
      );
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('github:test', async (_event, payload) => {
    try {
      const config = payload && payload.config ? payload.config : payload;
      const result = await testGitHub.execute(config);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('github:repos', async (_event, payload) => {
    try {
      const config = payload && payload.config ? payload.config : payload;
      const search = (payload && payload.search) || '';
      const result = await listGitHubRepos.execute(config, search);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('github:branches', async (_event, payload) => {
    try {
      const result = await listGitHubBranches.execute(
        payload && payload.config,
        payload && (payload.repo || payload.repoFullName || payload.projectId),
        (payload && payload.search) || ''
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

module.exports = { registerProviderHandlers };
