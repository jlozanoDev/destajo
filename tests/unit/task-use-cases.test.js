import { beforeEach, describe, expect, it } from 'vitest'
import useCases from '../../src/application/use-cases/task-use-cases.js'

const {
  ListTasks,
  CreateTask,
  UpdateTask,
  DeleteTask,
  ListTaskIncidences,
  CreateTaskIncidence,
  UpdateTaskIncidence,
  DeleteTaskIncidence,
  AddTaskIncidenceImage,
  ReadTaskIncidenceImage,
  RemoveTaskIncidenceImage,
  BuildTaskIncidenceMarkdown,
  CopyTaskIncidenceMarkdown,
} = useCases

const VALID_TASK_ID = 't-20261128120000-abcd'
const VALID_INCIDENCE_ID = 'i-20261128120000-efgh'

/**
 * @returns {any} an in-memory task repository double
 */
function createRepository() {
  return {
    tasks: new Map(),
    incidences: new Map(),
    images: new Map(),
    readTask(taskId) {
      const task = this.tasks.get(taskId)
      if (!task) throw new Error('Tarea no valida')
      return task
    },
    writeTask(task) {
      this.tasks.set(task.id, task)
    },
    listTasks() {
      return [...this.tasks.values()]
    },
    removeTask(taskId) {
      this.tasks.delete(taskId)
    },
    listTaskIncidences(taskId) {
      return (
        [...this.incidences.values()].filter(
          (item) => item.taskId === taskId
        ) || []
      )
    },
    readTaskIncidence(taskId, incidenceId) {
      const incidence = this.incidences.get(incidenceId)
      if (!incidence) throw new Error('Incidencia de tarea no valida')
      return incidence
    },
    writeTaskIncidence(incidence) {
      this.incidences.set(incidence.id, incidence)
    },
    removeTaskIncidence(taskId, incidenceId) {
      this.incidences.delete(incidenceId)
    },
    saveTaskIncidenceImage(taskId, incidenceId, image, index) {
      const filename = `img-${index}.png`
      this.images.set(filename, image)
      return filename
    },
    removeTaskIncidenceImage(taskId, incidenceId, filename) {
      this.images.delete(filename)
    },
    incidenceImagePath(taskId, incidenceId, filename) {
      return `C:/tasks/${taskId}/incidences/${incidenceId}/${filename}`
    },
    readTaskIncidenceImageDataUrl(taskId, incidenceId, filename) {
      return 'data:image/png;base64,abc'
    },
  }
}

function baseTask() {
  return {
    id: VALID_TASK_ID,
    title: 'Tarea de ejemplo',
    state: 'active',
    createdAt: '2026-11-28T12:00:00.000Z',
    updatedAt: '2026-11-28T12:00:00.000Z',
  }
}

describe('ListTasks', () => {
  it('lists tasks', () => {
    const repository = createRepository()
    repository.writeTask(baseTask())
    const useCase = new ListTasks({ repository })
    expect(useCase.execute()).toHaveLength(1)
  })
})

describe('CreateTask', () => {
  it('creates a task with active state', () => {
    const repository = createRepository()
    const useCase = new CreateTask({ repository })
    const { item } = useCase.execute({ title: 'Nueva tarea' })
    expect(item.title).toBe('Nueva tarea')
    expect(item.state).toBe('active')
    expect(/^t-\d{14}-[0-9a-f]{4}$/.test(item.id)).toBe(true)
  })

  it('rejects empty title', () => {
    const repository = createRepository()
    const useCase = new CreateTask({ repository })
    expect(() => useCase.execute({ title: '' })).toThrow(
      'El titulo de la tarea es obligatorio'
    )
  })
})

describe('UpdateTask', () => {
  it('updates title and archives/restores', () => {
    const repository = createRepository()
    repository.writeTask(baseTask())
    const useCase = new UpdateTask({ repository })

    const archived = useCase.execute(VALID_TASK_ID, { state: 'archived' })
    expect(archived.state).toBe('archived')

    const restored = useCase.execute(VALID_TASK_ID, { state: 'active' })
    expect(restored.state).toBe('active')
  })

  it('updates extended task metadata', () => {
    const repository = createRepository()
    repository.writeTask(baseTask())
    const useCase = new UpdateTask({ repository })

    const updated = useCase.execute(VALID_TASK_ID, {
      description: 'Revisar los cambios de la IA',
      priority: 'high',
      dueDate: '2026-12-31',
      assignee: 'Ana',
      labels: ['frontend', 'revision'],
      notes: 'Copiar pendientes a la IA al terminar',
    })

    expect(updated).toMatchObject({
      description: 'Revisar los cambios de la IA',
      priority: 'high',
      dueDate: '2026-12-31',
      assignee: 'Ana',
      labels: ['frontend', 'revision'],
      notes: 'Copiar pendientes a la IA al terminar',
    })
  })

  it('rejects invalid state', () => {
    const repository = createRepository()
    repository.writeTask(baseTask())
    const useCase = new UpdateTask({ repository })
    expect(() =>
      useCase.execute(VALID_TASK_ID, { state: 'nada' })
    ).toThrow('Estado no valido')
  })
})

describe('DeleteTask', () => {
  it('removes a task', () => {
    const repository = createRepository()
    repository.writeTask(baseTask())
    const useCase = new DeleteTask({ repository })
    useCase.execute(VALID_TASK_ID)
    expect(repository.tasks.has(VALID_TASK_ID)).toBe(false)
  })
})

describe('ListTaskIncidences', () => {
  it('lists incidences of a task', () => {
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo 1',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new ListTaskIncidences({ repository })
    const items = useCase.execute(VALID_TASK_ID)
    expect(items).toHaveLength(1)
    expect(items[0].title).toBe('Arreglo 1')
  })
})

describe('CreateTaskIncidence', () => {
  it('creates a task-incidence with done=false', () => {
    const repository = createRepository()
    const useCase = new CreateTaskIncidence({ repository })
    const { item } = useCase.execute({
      taskId: VALID_TASK_ID,
      title: 'Mini arreglo',
    })
    expect(item.title).toBe('Mini arreglo')
    expect(item.done).toBe(false)
    expect(item.taskId).toBe(VALID_TASK_ID)
  })

  it('rejects invalid task id', () => {
    const repository = createRepository()
    const useCase = new CreateTaskIncidence({ repository })
    expect(() =>
      useCase.execute({ taskId: 'no-valido', title: 'X' })
    ).toThrow('Tarea no valida')
  })

  it('rejects empty title', () => {
    const repository = createRepository()
    const useCase = new CreateTaskIncidence({ repository })
    expect(() =>
      useCase.execute({ taskId: VALID_TASK_ID, title: '' })
    ).toThrow('El titulo de la incidencia es obligatorio')
  })
})

describe('UpdateTaskIncidence', () => {
  it('toggles done', () => {
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new UpdateTaskIncidence({ repository })
    const updated = useCase.execute(
      VALID_TASK_ID + '/' + VALID_INCIDENCE_ID,
      { done: true }
    )
    expect(updated.done).toBe(true)
  })

  it('rejects invalid id without slash', () => {
    const repository = createRepository()
    const useCase = new UpdateTaskIncidence({ repository })
    expect(() => useCase.execute('sin-barra', { done: true })).toThrow(
      'Incidencia de tarea no valida'
    )
  })
})

describe('DeleteTaskIncidence', () => {
  it('removes a task-incidence', () => {
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new DeleteTaskIncidence({ repository })
    useCase.execute(VALID_TASK_ID + '/' + VALID_INCIDENCE_ID)
    expect(repository.incidences.has(VALID_INCIDENCE_ID)).toBe(false)
  })
})

describe('AddTaskIncidenceImage', () => {
  it('adds an image to a task-incidence', () => {
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new AddTaskIncidenceImage({ repository })
    const { item } = useCase.execute(
      VALID_TASK_ID + '/' + VALID_INCIDENCE_ID,
      { type: 'image/png', bytes: new Uint8Array([1, 2, 3]) }
    )
    expect(item.images).toContain('img-1.png')
  })
})

describe('BuildTaskIncidenceMarkdown', () => {
  it('builds markdown for a task-incidence', () => {
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: 'Detalles del arreglo',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new BuildTaskIncidenceMarkdown({ repository })
    const markdown = useCase.execute(VALID_TASK_ID + '/' + VALID_INCIDENCE_ID)
    expect(markdown).toContain('# Arreglo')
    expect(markdown).toContain('Detalles del arreglo')
  })
})

describe('CopyTaskIncidenceMarkdown', () => {
  it('copies markdown to clipboard', () => {
    const clipboard = { written: '', writeText(text) { this.written = text } }
    const repository = createRepository()
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    })
    const useCase = new CopyTaskIncidenceMarkdown({ repository, clipboard })
    const result = useCase.execute(VALID_TASK_ID + '/' + VALID_INCIDENCE_ID)
    expect(result.chars).toBeGreaterThan(0)
    expect(clipboard.written).toContain('# Arreglo')
  })
})
