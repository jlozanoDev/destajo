const {
  TASK_ID_PATTERN,
  TASK_INCIDENCE_ID_PATTERN,
  newTaskId,
  newTaskIncidenceId,
  normalizeTask,
  normalizeTaskIncidence,
  MAX_TASK_INCIDENCE_CODE,
} = require('../../domain/entities/task');
const { bugToMarkdown } = require('../../domain/entities/bug');

const MAX_TASK_INCIDENCE_IMAGES = 20;

/** @returns {string} the current timestamp */
function defaultClock() {
  return new Date().toISOString();
}

/**
 * Lists every task, newest first by updatedAt.
 */
class ListTasks {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /** @returns {import('../../shared/contracts/ipc').Task[]} */
  execute() {
    return this.repository.listTasks();
  }
}

/**
 * Creates a task.
 */
class CreateTask {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {import('../../shared/contracts/ipc').TaskCreateRequest} payload
   * @returns {{ item: import('../../shared/contracts/ipc').Task }}
   */
  execute(payload) {
    const input = payload || {};
    const title = String(input.title || '').trim();
    if (!title) throw new Error('El titulo de la tarea es obligatorio');

    const now = this.clock();
    const id = newTaskId();
    const task = normalizeTask(
      { id, title, state: 'active', createdAt: now, updatedAt: now },
      id
    );

    this.repository.writeTask(task);
    return { item: task };
  }
}

/**
 * Applies a patch to a stored task.
 */
class UpdateTask {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {string} id
   * @param {import('../../shared/contracts/ipc').TaskChanges} changes
   * @returns {import('../../shared/contracts/ipc').Task}
   */
  execute(id, changes) {
    const task = this.repository.readTask(id);
    const patch = changes && typeof changes === 'object' ? changes : {};

    if (patch.title !== undefined) {
      const title = String(patch.title || '').trim();
      if (!title) throw new Error('El titulo de la tarea es obligatorio');
      task.title = title.slice(0, 300);
    }

    if (patch.state !== undefined) {
      if (!['active', 'archived'].includes(patch.state)) {
        throw new Error('Estado no valido');
      }
      task.state = patch.state;
    }

    if (patch.description !== undefined) task.description = String(patch.description || '').slice(0, 20000);
    if (patch.priority !== undefined) {
      if (!['low', 'medium', 'high'].includes(patch.priority)) throw new Error('Prioridad no valida');
      task.priority = patch.priority;
    }
    if (patch.dueDate !== undefined) {
      const dueDate = String(patch.dueDate || '');
      if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new Error('Fecha no valida');
      task.dueDate = dueDate;
    }
    if (patch.assignee !== undefined) task.assignee = String(patch.assignee || '').slice(0, 100);
    if (patch.labels !== undefined) {
      const labels = Array.isArray(patch.labels) ? patch.labels : [];
      task.labels = [...new Set(labels.map((label) => String(label || '').trim().slice(0, 40)).filter(Boolean))].slice(0, 10);
    }
    if (patch.notes !== undefined) task.notes = String(patch.notes || '').slice(0, 20000);

    task.updatedAt = this.clock();
    this.repository.writeTask(task);
    return task;
  }
}

/**
 * Deletes a task and all its task-incidences.
 */
class DeleteTask {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /** @param {string} id */
  execute(id) {
    this.repository.removeTask(id);
  }
}

/**
 * Lists the task-incidences of a task, newest first.
 */
class ListTaskIncidences {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /**
   * @param {string} taskId
   * @returns {import('../../shared/contracts/ipc').TaskIncidence[]}
   */
  execute(taskId) {
    return this.repository.listTaskIncidences(taskId);
  }
}

/**
 * Creates a task-incidence linked to a task.
 */
class CreateTaskIncidence {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {import('../../shared/contracts/ipc').TaskIncidenceCreateRequest} payload
   * @returns {{ item: import('../../shared/contracts/ipc').TaskIncidence, failed: number }}
   */
  execute(payload) {
    const input = payload || {};
    const taskId = String(input.taskId || '');
    if (!TASK_ID_PATTERN.test(taskId)) throw new Error('Tarea no valida');

    const title = String(input.title || '').trim();
    if (!title) throw new Error('El titulo de la incidencia es obligatorio');

    const now = this.clock();
    const id = newTaskIncidenceId();
    const incidence = normalizeTaskIncidence(
      {
        id,
        taskId,
        title,
        details: input.details,
        code: input.code,
        codeType: input.codeType,
        done: false,
        links: input.links,
        images: [],
        createdAt: now,
        updatedAt: now,
      },
      id
    );

    this.repository.writeTaskIncidence(incidence);
    let failed = 0;
    const images = Array.isArray(input.images) ? input.images.slice(0, 20) : [];
    images.forEach((image, position) => {
      const filename = this.repository.saveTaskIncidenceImage(
        taskId,
        id,
        image,
        position + 1
      );
      if (filename) incidence.images.push(filename);
      else failed += 1;
    });
    if (failed || images.length) {
      this.repository.writeTaskIncidence(incidence);
    }
    return { item: incidence, failed };
  }
}

/**
 * Applies a patch to a stored task-incidence (including toggling done).
 */
class UpdateTaskIncidence {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {string} id
   * @param {import('../../shared/contracts/ipc').TaskIncidenceChanges} changes
   * @returns {import('../../shared/contracts/ipc').TaskIncidence}
   */
  execute(id, changes) {
    // id is "taskId/incidenceId" because task-incidences live inside a task folder.
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);

    const incidence = this.repository.readTaskIncidence(taskId, incidenceId);
    const patch = changes && typeof changes === 'object' ? changes : {};

    if (patch.title !== undefined) {
      const title = String(patch.title || '').trim();
      if (!title) throw new Error('El titulo de la incidencia es obligatorio');
      incidence.title = title.slice(0, 300);
    }
    if (patch.details !== undefined) {
      incidence.details = String(patch.details || '').slice(0, 20000);
    }
    if (patch.code !== undefined) {
      incidence.code = String(patch.code || '').slice(0, MAX_TASK_INCIDENCE_CODE);
    }
    if (patch.links !== undefined) {
      // normalizeBugLinks is re-exported via task.js through bug.js
      const { normalizeBugLinks } = require('../../domain/entities/bug');
      incidence.links = normalizeBugLinks(patch.links);
    }
    if (patch.done !== undefined) {
      incidence.done = Boolean(patch.done);
    }

    incidence.updatedAt = this.clock();
    this.repository.writeTaskIncidence(incidence);
    return incidence;
  }
}

/**
 * Deletes a task-incidence and its images.
 */
class DeleteTaskIncidence {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /** @param {string} id */
  execute(id) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);
    this.repository.removeTaskIncidence(taskId, incidenceId);
  }
}

/**
 * Reads a task-incidence image as a data URL for the thumbnail.
 */
class ReadTaskIncidenceImage {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {string}
   */
  execute(id, filename) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);
    return this.repository.readTaskIncidenceImageDataUrl(
      taskId,
      incidenceId,
      filename
    );
  }
}

/**
 * Removes an image from a task-incidence.
 */
class RemoveTaskIncidenceImage {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {import('../../shared/contracts/ipc').TaskIncidence}
   */
  execute(id, filename) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);
    this.repository.removeTaskIncidenceImage(taskId, incidenceId, filename);
    const incidence = this.repository.readTaskIncidence(taskId, incidenceId);
    incidence.images = incidence.images.filter(
      (/** @type {string} */ item) => item !== filename
    );
    incidence.updatedAt = defaultClock();
    this.repository.writeTaskIncidence(incidence);
    return incidence;
  }
}

/**
 * Builds a task-incidence as Markdown.
 */
class BuildTaskIncidenceMarkdown {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @returns {string}
   */
  execute(id) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);
    const incidence = this.repository.readTaskIncidence(taskId, incidenceId);
    const imagePaths = (incidence.images || []).map(
      (/** @type {string} */ filename) =>
      this.repository.incidenceImagePath(taskId, incidenceId, filename)
    );
    return bugToMarkdown(incidence, imagePaths);
  }
}

/**
 * Copies the task-incidence Markdown to the clipboard.
 */
class CopyTaskIncidenceMarkdown {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   * @param {import('../../application/ports/bug-repository').ClipboardPort} dependencies.clipboard
   */
  constructor({ repository, clipboard }) {
    this.repository = repository;
    this.clipboard = clipboard;
  }

  /**
   * @param {string} id
   * @returns {{ chars: number }}
   */
  execute(id) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);
    const incidence = this.repository.readTaskIncidence(taskId, incidenceId);
    const imagePaths = incidence.images.map(
      (/** @type {string} */ filename) =>
        this.repository.incidenceImagePath(taskId, incidenceId, filename)
    );
    const markdown = bugToMarkdown(incidence, imagePaths);
    this.clipboard.writeText(markdown);
    return { chars: markdown.length };
  }
}

/**
 * Adds an image to an existing task-incidence.
 */
class AddTaskIncidenceImage {
  /**
   * @param {Object} dependencies
   * @param {import('../../application/ports/task-repository').TaskRepository} dependencies.repository
   */
  constructor({ repository }) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @param {import('../../shared/contracts/ipc').BugImageInput} image
   * @returns {{ item: import('../../shared/contracts/ipc').TaskIncidence }}
   */
  execute(id, image) {
    const slash = id.indexOf('/');
    if (slash === -1) throw new Error('Incidencia de tarea no valida');
    const taskId = id.slice(0, slash);
    const incidenceId = id.slice(slash + 1);

    const incidence = this.repository.readTaskIncidence(taskId, incidenceId);
    const position = (incidence.images || []).length + 1;
    const filename = this.repository.saveTaskIncidenceImage(
      taskId,
      incidenceId,
      image,
      position
    );
    if (filename) incidence.images.push(filename);
    incidence.updatedAt = defaultClock();
    this.repository.writeTaskIncidence(incidence);
    return { item: incidence };
  }
}

module.exports = {
  ListTasks,
  CreateTask,
  UpdateTask,
  DeleteTask,
  ListTaskIncidences,
  CreateTaskIncidence,
  UpdateTaskIncidence,
  DeleteTaskIncidence,
  ReadTaskIncidenceImage,
  RemoveTaskIncidenceImage,
  BuildTaskIncidenceMarkdown,
  CopyTaskIncidenceMarkdown,
  AddTaskIncidenceImage,
};
