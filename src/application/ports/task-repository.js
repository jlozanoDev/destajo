/**
 * Application ports for tasks and task-incidences.
 *
 * @typedef {import('../../shared/contracts/ipc').Task} Task
 * @typedef {import('../../shared/contracts/ipc').TaskIncidence} TaskIncidence
 * @typedef {import('../../shared/contracts/ipc').BugImageInput} BugImageInput
 */

/**
 * @typedef {Object} TaskRepository
 * @property {() => Task[]} listTasks
 * @property {(taskId: string) => Task} readTask
 * @property {(task: Task) => void} writeTask
 * @property {(taskId: string) => void} removeTask
 * @property {(taskId: string) => TaskIncidence[]} listTaskIncidences
 * @property {(taskId: string, incidenceId: string) => TaskIncidence} readTaskIncidence
 * @property {(incidence: TaskIncidence) => void} writeTaskIncidence
 * @property {(taskId: string, incidenceId: string) => void} removeTaskIncidence
 * @property {(taskId: string, incidenceId: string, image: BugImageInput, index: number) => string} saveTaskIncidenceImage
 * @property {(taskId: string, incidenceId: string, filename: string) => void} removeTaskIncidenceImage
 * @property {(taskId: string, incidenceId: string, filename: string) => string} incidenceImagePath
 * @property {(taskId: string, incidenceId: string, filename: string) => string} readTaskIncidenceImageDataUrl
 */

module.exports = {};
