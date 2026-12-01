/**
 * Registers the task and task-incidence channels. The handler answers with the
 * shared result shape and never rejects across IPC.
 *
 * @param {Object} dependencies
 * @param {import('electron').IpcMain} dependencies.ipcMain
 * @param {import('../../application/use-cases/task-use-cases').ListTasks} dependencies.listTasks
 * @param {import('../../application/use-cases/task-use-cases').CreateTask} dependencies.createTask
 * @param {import('../../application/use-cases/task-use-cases').UpdateTask} dependencies.updateTask
 * @param {import('../../application/use-cases/task-use-cases').DeleteTask} dependencies.deleteTask
 * @param {import('../../application/use-cases/task-use-cases').ListTaskIncidences} dependencies.listTaskIncidences
 * @param {import('../../application/use-cases/task-use-cases').CreateTaskIncidence} dependencies.createTaskIncidence
 * @param {import('../../application/use-cases/task-use-cases').UpdateTaskIncidence} dependencies.updateTaskIncidence
 * @param {import('../../application/use-cases/task-use-cases').DeleteTaskIncidence} dependencies.deleteTaskIncidence
 * @param {import('../../application/use-cases/task-use-cases').AddTaskIncidenceImage} dependencies.addTaskIncidenceImage
 * @param {import('../../application/use-cases/task-use-cases').ReadTaskIncidenceImage} dependencies.readTaskIncidenceImage
 * @param {import('../../application/use-cases/task-use-cases').RemoveTaskIncidenceImage} dependencies.removeTaskIncidenceImage
 * @param {import('../../application/use-cases/task-use-cases').BuildTaskIncidenceMarkdown} dependencies.buildTaskIncidenceMarkdown
 * @param {import('../../application/use-cases/task-use-cases').CopyTaskIncidenceMarkdown} dependencies.copyTaskIncidenceMarkdown
 * @param {() => void} dependencies.closeCaptureWindow
 * @returns {void}
 */
function registerTaskHandlers(dependencies) {
  const {
    ipcMain,
    listTasks,
    createTask,
    updateTask,
    deleteTask,
    listTaskIncidences,
    createTaskIncidence,
    updateTaskIncidence,
    deleteTaskIncidence,
    addTaskIncidenceImage,
    readTaskIncidenceImage,
    removeTaskIncidenceImage,
    buildTaskIncidenceMarkdown,
    copyTaskIncidenceMarkdown,
    closeCaptureWindow,
  } = dependencies;

  ipcMain.handle('tasks:list', () => {
    try {
      return { ok: true, items: listTasks.execute() };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:create', (_event, payload) => {
    try {
      const { item } = createTask.execute(payload);
      return { ok: true, item };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:update', (_event, payload) => {
    try {
      const item = updateTask.execute(
        payload && payload.id,
        payload && payload.changes
      );
      return { ok: true, item };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:delete', (_event, payload) => {
    try {
      deleteTask.execute(payload && payload.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:list', (_event, payload) => {
    try {
      const items = listTaskIncidences.execute(
        payload && payload.taskId
      );
      return { ok: true, items };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:create', (_event, payload) => {
    try {
      const { item, failed } = createTaskIncidence.execute(payload);
      return { ok: true, item, failed };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:update', (_event, payload) => {
    try {
      const item = updateTaskIncidence.execute(
        payload && payload.id,
        payload && payload.changes
      );
      return { ok: true, item };
    } catch ( err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:delete', (_event, payload) => {
    try {
      deleteTaskIncidence.execute(payload && payload.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:image:add', (_event, payload) => {
    try {
      const { item } = addTaskIncidenceImage.execute(
        payload && payload.id,
        payload && payload.image
      );
      return { ok: true, item };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:image:read', (_event, payload) => {
    try {
      const dataUrl = readTaskIncidenceImage.execute(
        payload && payload.id,
        payload && payload.filename
      );
      return { ok: true, dataUrl };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:image:delete', (_event, payload) => {
    try {
      const item = removeTaskIncidenceImage.execute(
        payload && payload.id,
        payload && payload.filename
      );
      return { ok: true, item };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:markdown', (_event, payload) => {
    try {
      return { ok: true, markdown: buildTaskIncidenceMarkdown.execute(
        payload && payload.id
      ) };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:incidences:copyMarkdown', (_event, payload) => {
    try {
      const result = copyTaskIncidenceMarkdown.execute(payload && payload.id);
      return { ok: true, chars: result.chars };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:openCapture', () => {
    try {
      closeCaptureWindow();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });

  ipcMain.handle('tasks:close', () => {
    try {
      closeCaptureWindow();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err) };
    }
  });
}

/** @param {unknown} error @returns {string} */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

module.exports = { registerTaskHandlers };
