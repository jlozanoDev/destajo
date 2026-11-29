/**
 * @typedef {import('../../application/use-cases/bug-use-cases').AddBugImage} AddBugImage
 * @typedef {import('../../application/use-cases/bug-use-cases').BuildBugMarkdown} BuildBugMarkdown
 * @typedef {import('../../application/use-cases/bug-use-cases').ClearBugDraft} ClearBugDraft
 * @typedef {import('../../application/use-cases/bug-use-cases').CopyBugImagePaths} CopyBugImagePaths
 * @typedef {import('../../application/use-cases/bug-use-cases').CopyBugMarkdown} CopyBugMarkdown
 * @typedef {import('../../application/use-cases/bug-use-cases').CreateBug} CreateBug
 * @typedef {import('../../application/use-cases/bug-use-cases').DeleteBug} DeleteBug
 * @typedef {import('../../application/use-cases/bug-use-cases').GetBugContext} GetBugContext
 * @typedef {import('../../application/use-cases/bug-use-cases').GetBugDraft} GetBugDraft
 * @typedef {import('../../application/use-cases/bug-use-cases').ListBugs} ListBugs
 * @typedef {import('../../application/use-cases/bug-use-cases').OpenBugFolder} OpenBugFolder
 * @typedef {import('../../application/use-cases/bug-use-cases').ReadBugImage} ReadBugImage
 * @typedef {import('../../application/use-cases/bug-use-cases').RemoveBugImage} RemoveBugImage
 * @typedef {import('../../application/use-cases/bug-use-cases').SaveBugDraft} SaveBugDraft
 * @typedef {import('../../application/use-cases/bug-use-cases').UpdateBug} UpdateBug
 */

/**
 * Registers the bug inbox channels. Every handler answers with the shared
 * result shape and never rejects across IPC.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {ListBugs} dependencies.listBugs
 * @param {CreateBug} dependencies.createBug
 * @param {UpdateBug} dependencies.updateBug
 * @param {DeleteBug} dependencies.deleteBug
 * @param {AddBugImage} dependencies.addBugImage
 * @param {ReadBugImage} dependencies.readBugImage
 * @param {RemoveBugImage} dependencies.removeBugImage
 * @param {BuildBugMarkdown} dependencies.buildBugMarkdown
 * @param {CopyBugMarkdown} dependencies.copyBugMarkdown
 * @param {CopyBugImagePaths} dependencies.copyBugImagePaths
 * @param {GetBugDraft} dependencies.getBugDraft
 * @param {SaveBugDraft} dependencies.saveBugDraft
 * @param {ClearBugDraft} dependencies.clearBugDraft
 * @param {GetBugContext} dependencies.getBugContext
 * @param {OpenBugFolder} dependencies.openBugFolder
 * @param {() => void} dependencies.openCaptureWindow
 * @param {() => void} dependencies.closeCaptureWindow
 * @returns {void}
 */
function registerBugHandlers(dependencies) {
  const {
    ipcMain,
    listBugs,
    createBug,
    updateBug,
    deleteBug,
    addBugImage,
    readBugImage,
    removeBugImage,
    buildBugMarkdown,
    copyBugMarkdown,
    copyBugImagePaths,
    getBugDraft,
    saveBugDraft,
    clearBugDraft,
    getBugContext,
    openBugFolder,
    openCaptureWindow,
    closeCaptureWindow,
  } = dependencies;

  ipcMain.handle('bugs:list', () => {
    try {
      return { ok: true, items: listBugs.execute() };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:create', (_event, payload) => {
    try {
      const { note, failed } = createBug.execute(payload);
      return { ok: true, item: note, failed };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:update', (_event, payload) => {
    try {
      const note = updateBug.execute(payload && payload.id, payload && payload.changes);
      return { ok: true, item: note };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:delete', (_event, payload) => {
    try {
      deleteBug.execute(payload && payload.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:image:add', (_event, payload) => {
    try {
      const { note } = addBugImage.execute(payload && payload.id, payload && payload.image);
      return { ok: true, item: note };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:image:read', (_event, payload) => {
    try {
      const dataUrl = readBugImage.execute(payload && payload.id, payload && payload.filename);
      return { ok: true, dataUrl };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:image:delete', (_event, payload) => {
    try {
      const note = removeBugImage.execute(payload && payload.id, payload && payload.filename);
      return { ok: true, item: note };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:markdown', (_event, payload) => {
    try {
      return { ok: true, markdown: buildBugMarkdown.execute(payload && payload.id) };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:copyMarkdown', (_event, payload) => {
    try {
      const result = copyBugMarkdown.execute(payload && payload.id);
      return { ok: true, chars: result.chars };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:copyImagePaths', (_event, payload) => {
    try {
      const result = copyBugImagePaths.execute(payload && payload.id);
      return { ok: true, count: result.count };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:openFolder', async (_event, payload) => {
    try {
      const opened = await openBugFolder.execute(payload && payload.id);
      if (!opened) return { ok: false, error: 'No se pudo abrir la carpeta' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:openCapture', () => {
    openCaptureWindow();
    return { ok: true };
  });

  ipcMain.handle('bugs:close', () => {
    closeCaptureWindow();
    return { ok: true };
  });

  ipcMain.handle('bugs:context', () => {
    const result = getBugContext.execute();
    return { ok: true, issueKey: result.issueKey, clipboardUrl: result.clipboardUrl };
  });

  ipcMain.handle('bugs:draft:get', () => {
    return { ok: true, draft: getBugDraft.execute() };
  });

  ipcMain.handle('bugs:draft:save', (_event, draft) => {
    try {
      return { ok: true, saved: saveBugDraft.execute(draft) };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('bugs:draft:clear', () => {
    clearBugDraft.execute();
    return { ok: true };
  });
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

module.exports = { registerBugHandlers };
