const { classifyLink, normalizeBugLinks } = require('./bug');

/**
 * Task domain rules for task-incidences (mini refactors/fixes tied to a task).
 *
 * Pure functions and constants only: no filesystem, Electron or UI imports.
 *
 * @typedef {import('../../shared/contracts/ipc').BugLink} BugLink
 * @typedef {import('../../shared/contracts/ipc').Task} Task
 * @typedef {import('../../shared/contracts/ipc').TaskIncidence} TaskIncidence
 * @typedef {import('../../shared/contracts/ipc').TaskState} TaskState
 * @typedef {import('../../shared/contracts/ipc').TaskCreateRequest} TaskCreateRequest
 * @typedef {import('../../shared/contracts/ipc').TaskChanges} TaskChanges
 * @typedef {import('../../shared/contracts/ipc').TaskIncidenceCreateRequest} TaskIncidenceCreateRequest
 * @typedef {import('../../shared/contracts/ipc').TaskIncidenceChanges} TaskIncidenceChanges
 * @typedef {import('../../shared/contracts/ipc').TaskIncidenceCodeType} TaskIncidenceCodeType
 */

const TASK_STATES = /** @type {TaskState[]} */ (['active', 'archived']);
const TASK_PRIORITIES = ['low', 'medium', 'high'];
const MAX_TASK_TITLE = 300;
const MAX_TASK_INCIDENCE_TITLE = 300;
const MAX_TASK_INCIDENCE_DETAILS = 20000;
const MAX_TASK_INCIDENCE_LINKS = 10;
const MAX_TASK_INCIDENCE_CODE = 50000;
const TASK_ID_PATTERN = /^t-\d{14}-[0-9a-f]{4}$/;
const TASK_INCIDENCE_ID_PATTERN = /^i-\d{14}-[0-9a-f]{4}$/;
const TASK_INCIDENCE_IMAGE_PATTERN = /^img-\d+\.(png|jpg|gif|webp)$/
const TASK_INCIDENCE_CODE_TYPES = /** @type {TaskIncidenceCodeType[]} */ (['plain', 'trace', 'php', 'js']);

/**
 * Builds a new identifier for a task.
 * @returns {string}
 */
function newTaskId() {
  const now = new Date();
  /** @param {number} value */
  const pad = (value) => String(value).padStart(2, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, '0');
  return `t-${stamp}-${suffix}`;
}

/**
 * Builds a new identifier for a task-incidence.
 * @returns {string}
 */
function newTaskIncidenceId() {
  const now = new Date();
  /** @param {number} value */
  const pad = (value) => String(value).padStart(2, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, '0');
  return `i-${stamp}-${suffix}`;
}

/**
 * Normalizes a stored task. The folder name is the authoritative identifier.
 * @param {any} raw
 * @param {string} [trustedId]
 * @returns {Task}
 */
function normalizeTask(raw, trustedId) {
  const task = raw && typeof raw === 'object' ? raw : {};
  const createdAt =
    typeof task.createdAt === 'string' && task.createdAt
      ? task.createdAt
      : new Date().toISOString();
  /** @type {string[]} */
  const rawLabels = Array.isArray(task.labels) ? task.labels : [];
  const labels = [
    ...new Set(
      rawLabels
        .map((label) => String(label || '').trim().slice(0, 40))
        .filter(Boolean)
    ),
  ].slice(0, 10);
  return {
    id: String(
      trustedId || (TASK_ID_PATTERN.test(String(task.id || '')) ? task.id : '')
    ),
    title: String(task.title || '').slice(0, MAX_TASK_TITLE),
    state: TASK_STATES.includes(task.state) ? task.state : 'active',
    description: String(task.description || '').slice(0, 20000),
    priority: TASK_PRIORITIES.includes(task.priority) ? task.priority : 'medium',
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(task.dueDate || '')) ? task.dueDate : '',
    assignee: String(task.assignee || '').slice(0, 100),
    labels,
    notes: String(task.notes || '').slice(0, 20000),
    createdAt,
    updatedAt:
      typeof task.updatedAt === 'string' && task.updatedAt ? task.updatedAt : createdAt,
  };
}

/**
 * Normalizes a stored task-incidence. The folder name is the authoritative
 * identifier, so a hand edited `nota.json` can never redirect a write to
 * another path.
 * @param {any} raw
 * @param {string} [trustedId]
 * @returns {TaskIncidence}
 */
function normalizeTaskIncidence(raw, trustedId) {
  const incidence = raw && typeof raw === 'object' ? raw : {};
  const createdAt =
    typeof incidence.createdAt === 'string' && incidence.createdAt
      ? incidence.createdAt
      : new Date().toISOString();
  return {
    id: String(
      trustedId ||
        (TASK_INCIDENCE_ID_PATTERN.test(String(incidence.id || ''))
          ? incidence.id
          : '')
    ),
    taskId: String(incidence.taskId || ''),
    title: String(incidence.title || '').slice(0, MAX_TASK_INCIDENCE_TITLE),
    details: String(incidence.details || '').slice(0, MAX_TASK_INCIDENCE_DETAILS),
    done: Boolean(incidence.done),
    links: normalizeBugLinks(incidence.links),
    code: String(incidence.code || '').slice(0, MAX_TASK_INCIDENCE_CODE),
    codeType: TASK_INCIDENCE_CODE_TYPES.includes(incidence.codeType)
      ? incidence.codeType
      : 'plain',
    images: Array.isArray(incidence.images)
      ? incidence.images.filter(
          (/** @type {unknown} */ name) =>
            TASK_INCIDENCE_IMAGE_PATTERN.test(String(name))
        )
      : [],
    createdAt,
    updatedAt:
      typeof incidence.updatedAt === 'string' && incidence.updatedAt
        ? incidence.updatedAt
        : createdAt,
  };
}

/**
 * @param {string | null | undefined} state
 * @returns {string}
 */
function taskStateLabel(state) {
  if (state === 'archived') return 'Archivada';
  return 'Activa';
}

/**
 * @param {boolean} done
 * @returns {string}
 */
function taskIncidenceDoneLabel(done) {
  return done ? 'Realizado' : 'Pendiente';
}

module.exports = {
  TASK_ID_PATTERN,
  TASK_INCIDENCE_ID_PATTERN,
  TASK_INCIDENCE_IMAGE_PATTERN,
  TASK_STATES,
  MAX_TASK_TITLE,
  MAX_TASK_INCIDENCE_TITLE,
  MAX_TASK_INCIDENCE_DETAILS,
  MAX_TASK_INCIDENCE_LINKS,
  MAX_TASK_INCIDENCE_CODE,
  TASK_INCIDENCE_CODE_TYPES,
  newTaskId,
  newTaskIncidenceId,
  normalizeTask,
  normalizeTaskIncidence,
  taskStateLabel,
  taskIncidenceDoneLabel,
};
