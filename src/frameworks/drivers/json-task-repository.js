const fs = require('fs');
const path = require('path');

const {
  TASK_ID_PATTERN,
  TASK_INCIDENCE_ID_PATTERN,
  TASK_INCIDENCE_IMAGE_PATTERN,
  normalizeTask,
  normalizeTaskIncidence,
} = require('../../domain/entities/task');
const { bugImageExtension, bugImageMime } = require('../../domain/entities/bug');

/**
 * Stores tasks and their task-incidences on disk using the same folder layout
 * as the bug inbox: one folder per task, and one subfolder per task-incidence
 * inside it.
 *
 * A later SQLite adapter can implement the same port without touching the use
 * cases.
 *
 * @typedef {import('../../shared/contracts/ipc').Task} Task
 * @typedef {import('../../shared/contracts/ipc').TaskIncidence} TaskIncidence
 * @typedef {import('../../shared/contracts/ipc').BugImageInput} BugImageInput
 */

class JsonTaskRepository {
  /** @param {string} rootPath absolute path of the `tasks` folder */
  constructor(rootPath) {
    this.rootPath = rootPath;
  }

  /** @param {string} taskId */
  taskFolder(taskId) {
    return path.join(this.rootPath, taskId);
  }

  /** @param {string} taskId */
  taskNotePath(taskId) {
    return path.join(this.taskFolder(taskId), 'nota.json');
  }

  /** @param {string} taskId @param {string} incidenceId */
  incidenceFolder(taskId, incidenceId) {
    return path.join(this.taskFolder(taskId), 'incidences', incidenceId);
  }

  /** @param {string} taskId @param {string} incidenceId */
  incidenceNotePath(taskId, incidenceId) {
    return path.join(this.incidenceFolder(taskId, incidenceId), 'nota.json');
  }

  /** @param {string} taskId @param {string} incidenceId @param {string} filename */
  incidenceImagePath(taskId, incidenceId, filename) {
    return path.join(this.incidenceFolder(taskId, incidenceId), filename);
  }

  /** @returns {Task[]} */
  listTasks() {
    let entries;
    try {
      entries = fs.readdirSync(this.rootPath, { withFileTypes: true });
    } catch (err) {
      return [];
    }
    const items = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !TASK_ID_PATTERN.test(entry.name)) continue;
      try {
        const task = this.readTask(entry.name);
        const incidences = this.listTaskIncidences(entry.name);
        task.incidenceCount = incidences.length;
        task.doneIncidenceCount = incidences.filter((item) => item.done).length;
        items.push(task);
      } catch (err) {
        // A corrupted folder does not invalidate the rest of the task list.
      }
    }
    items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return items;
  }

  /** @param {string} taskId @returns {Task} */
  readTask(taskId) {
    if (!TASK_ID_PATTERN.test(String(taskId || ''))) {
      throw new Error('Tarea no valida');
    }
    const raw = fs.readFileSync(this.taskNotePath(taskId), 'utf-8');
    return normalizeTask(JSON.parse(raw), taskId);
  }

  /** @param {Task} task */
  writeTask(task) {
    if (!TASK_ID_PATTERN.test(String((task && task.id) || ''))) {
      throw new Error('Tarea no valida');
    }
    fs.mkdirSync(this.taskFolder(task.id), { recursive: true });
    fs.writeFileSync(
      this.taskNotePath(task.id),
      JSON.stringify(task, null, 2),
      'utf-8'
    );
  }

  /** @param {string} taskId */
  removeTask(taskId) {
    if (!TASK_ID_PATTERN.test(String(taskId || ''))) {
      throw new Error('Tarea no valida');
    }
    fs.rmSync(this.taskFolder(taskId), { recursive: true, force: true });
  }

  /**
   * @param {string} taskId
   * @returns {TaskIncidence[]}
   */
  listTaskIncidences(taskId) {
    if (!TASK_ID_PATTERN.test(String(taskId || ''))) {
      throw new Error('Tarea no valida');
    }
    const incidencesRoot = path.join(this.taskFolder(taskId), 'incidences');
    let entries;
    try {
      entries = fs.readdirSync(incidencesRoot, { withFileTypes: true });
    } catch (err) {
      return [];
    }
    const items = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !TASK_INCIDENCE_ID_PATTERN.test(entry.name)) {
        continue;
      }
      try {
        items.push(this.readTaskIncidence(taskId, entry.name));
      } catch (err) {
        // A corrupted folder does not invalidate the rest of the incidences.
      }
    }
    items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return items;
  }

  /**
   * @param {string} taskId
   * @param {string} incidenceId
   * @returns {TaskIncidence}
   */
  readTaskIncidence(taskId, incidenceId) {
    if (!TASK_ID_PATTERN.test(String(taskId || ''))) {
      throw new Error('Tarea no valida');
    }
    if (!TASK_INCIDENCE_ID_PATTERN.test(String(incidenceId || ''))) {
      throw new Error('Incidencia de tarea no valida');
    }
    const raw = fs.readFileSync(
      this.incidenceNotePath(taskId, incidenceId),
      'utf-8'
    );
    return normalizeTaskIncidence(JSON.parse(raw), incidenceId);
  }

  /**
   * @param {TaskIncidence} incidence
   */
  writeTaskIncidence(incidence) {
    if (!TASK_ID_PATTERN.test(String((incidence && incidence.taskId) || ''))) {
      throw new Error('Tarea no valida');
    }
    if (
      !TASK_INCIDENCE_ID_PATTERN.test(String((incidence && incidence.id) || ''))
    ) {
      throw new Error('Incidencia de tarea no valida');
    }
    fs.mkdirSync(this.incidenceFolder(incidence.taskId, incidence.id), {
      recursive: true,
    });
    fs.writeFileSync(
      this.incidenceNotePath(incidence.taskId, incidence.id),
      JSON.stringify(incidence, null, 2),
      'utf-8'
    );
  }

  /** @param {string} taskId @param {string} incidenceId */
  removeTaskIncidence(taskId, incidenceId) {
    if (!TASK_ID_PATTERN.test(String(taskId || ''))) {
      throw new Error('Tarea no valida');
    }
    if (!TASK_INCIDENCE_ID_PATTERN.test(String(incidenceId || ''))) {
      throw new Error('Incidencia de tarea no valida');
    }
    fs.rmSync(this.incidenceFolder(taskId, incidenceId), {
      recursive: true,
      force: true,
    });
  }

  /**
   * @param {string} taskId
   * @param {string} incidenceId
   * @param {BugImageInput} image
   * @param {number} index
   * @returns {string} the stored filename, or an empty string when invalid
   */
  saveTaskIncidenceImage(taskId, incidenceId, image, index) {
    const ext = bugImageExtension(image && image.type) || '';
    if (!ext) return '';
    /** @type {ArrayBuffer | Uint8Array | undefined} */
    let bytes = image && image.bytes;
    if (bytes && !(bytes instanceof Uint8Array)) {
      try {
        bytes = new Uint8Array(bytes);
      } catch (err) {
        return '';
      }
    }
    if (!bytes || !bytes.length) return '';
    const filename = `img-${index}.${ext}`;
    fs.mkdirSync(this.incidenceFolder(taskId, incidenceId), { recursive: true });
    fs.writeFileSync(
      path.join(this.incidenceFolder(taskId, incidenceId), filename),
      Buffer.from(bytes)
    );
    return filename;
  }

  /** @param {string} taskId @param {string} incidenceId @param {string} filename */
  removeTaskIncidenceImage(taskId, incidenceId, filename) {
    if (!TASK_INCIDENCE_IMAGE_PATTERN.test(String(filename || ''))) {
      throw new Error('Imagen no valida');
    }
    try {
      fs.unlinkSync(this.incidenceImagePath(taskId, incidenceId, filename));
    } catch (err) {
      // The file was already gone.
    }
  }

  /**
   * @param {string} taskId
   * @param {string} incidenceId
   * @param {string} filename
   * @returns {string}
   */
  readTaskIncidenceImageDataUrl(taskId, incidenceId, filename) {
    if (
      !TASK_ID_PATTERN.test(String(taskId || '')) ||
      !TASK_INCIDENCE_ID_PATTERN.test(String(incidenceId || '')) ||
      !TASK_INCIDENCE_IMAGE_PATTERN.test(String(filename || ''))
    ) {
      throw new Error('Imagen no valida');
    }
    const extension = String(filename).split('.').pop();
    const mime = bugImageMime(extension);
    if (!mime) throw new Error('Formato de imagen no soportado');
    const bytes = fs.readFileSync(
      this.incidenceImagePath(taskId, incidenceId, filename)
    );
    return `data:${mime};base64,${bytes.toString('base64')}`;
  }
}

module.exports = { JsonTaskRepository };
