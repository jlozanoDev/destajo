import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import repositoryModule from '../../src/frameworks/drivers/json-task-repository.js'

const { JsonTaskRepository } = repositoryModule

const VALID_TASK_ID = 't-20261128120000-abcd'
const VALID_INCIDENCE_ID = 'i-20261128120000-abcd'

describe('JsonTaskRepository', () => {
  let root
  let repository

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'destajo-tasks-'))
    repository = new JsonTaskRepository(root)
  })

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true })
  })

  it('writes a task and reads it back from its folder', () => {
    const task = {
      id: VALID_TASK_ID,
      title: 'Tarea de ejemplo',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    }

    repository.writeTask(task)
    const stored = repository.readTask(VALID_TASK_ID)

    expect(stored.title).toBe('Tarea de ejemplo')
    expect(stored.state).toBe('active')
    expect(fs.existsSync(path.join(root, VALID_TASK_ID, 'nota.json'))).toBe(true)
  })

  it('ignores the identifier stored in the task note', () => {
    fs.mkdirSync(path.join(root, VALID_TASK_ID), { recursive: true })
    fs.writeFileSync(
      path.join(root, VALID_TASK_ID, 'nota.json'),
      JSON.stringify({ id: '../escaped', title: 'Tarea' }),
      'utf-8'
    )
    const stored = repository.readTask(VALID_TASK_ID)
    expect(stored.id).toBe(VALID_TASK_ID)
    expect(stored.title).toBe('Tarea')
  })

  it('lists tasks sorted by updatedAt', () => {
    const older = {
      id: 't-20261128110000-aaaa',
      title: 'Vieja',
      state: 'active',
      createdAt: '2026-11-28T11:00:00.000Z',
      updatedAt: '2026-11-28T11:00:00.000Z',
    }
    const newer = {
      id: VALID_TASK_ID,
      title: 'Nueva',
      state: 'active',
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    }
    repository.writeTask(older)
    repository.writeTask(newer)
    const items = repository.listTasks()
    expect(items[0].id).toBe(VALID_TASK_ID)
    expect(items[1].id).toBe(older.id)
  })

  it('lists tasks with completed and total incidence counts', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    for (const [id, done] of [['i-20261128120000-abcd', true], ['i-20261128120001-abce', false], ['i-20261128120002-abcf', true]]) {
      repository.writeTaskIncidence({
        id,
        taskId: VALID_TASK_ID,
        title: 'Arreglo ' + id,
        details: '',
        done,
        links: [],
        images: [],
        createdAt: '2026-11-28T10:00:00.000Z',
        updatedAt: '2026-11-28T10:00:00.000Z',
      })
    }

    const items = repository.listTasks()
    expect(items[0].incidenceCount).toBe(3)
    expect(items[0].doneIncidenceCount).toBe(2)
  })

  it('archives and restores a task', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    const archived = repository.readTask(VALID_TASK_ID)
    archived.state = 'archived'
    archived.updatedAt = '2026-11-28T11:00:00.000Z'
    repository.writeTask(archived)
    expect(repository.readTask(VALID_TASK_ID).state).toBe('archived')
  })

  it('writes a task-incidence inside the task folder', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    const incidence = {
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Mini arreglo',
      details: 'Detalles',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    }
    repository.writeTaskIncidence(incidence)
    const stored = repository.readTaskIncidence(VALID_TASK_ID, VALID_INCIDENCE_ID)
    expect(stored.title).toBe('Mini arreglo')
    expect(stored.done).toBe(false)
    expect(
      fs.existsSync(
        path.join(root, VALID_TASK_ID, 'incidences', VALID_INCIDENCE_ID, 'nota.json')
      )
    ).toBe(true)
  })

  it('lists task-incidences sorted by updatedAt', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    const older = {
      id: 'i-20261128110000-aaaa',
      taskId: VALID_TASK_ID,
      title: 'Viejo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T11:00:00.000Z',
      updatedAt: '2026-11-28T11:00:00.000Z',
    }
    const newer = {
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Nuevo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T12:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    }
    repository.writeTaskIncidence(older)
    repository.writeTaskIncidence(newer)
    const items = repository.listTaskIncidences(VALID_TASK_ID)
    expect(items[0].id).toBe(VALID_INCIDENCE_ID)
    expect(items[1].id).toBe(older.id)
  })

  it('toggles done on a task-incidence', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    const incidence = repository.readTaskIncidence(VALID_TASK_ID, VALID_INCIDENCE_ID)
    incidence.done = true
    incidence.updatedAt = '2026-11-28T11:00:00.000Z'
    repository.writeTaskIncidence(incidence)
    expect(repository.readTaskIncidence(VALID_TASK_ID, VALID_INCIDENCE_ID).done).toBe(
      true
    )
  })

  it('saves and reads an image on a task-incidence', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    const bytes = new Uint8Array([1, 2, 3])
    const filename = repository.saveTaskIncidenceImage(
      VALID_TASK_ID,
      VALID_INCIDENCE_ID,
      { type: 'image/png', bytes },
      1
    )
    expect(filename).toBe('img-1.png')
    const dataUrl = repository.readTaskIncidenceImageDataUrl(
      VALID_TASK_ID,
      VALID_INCIDENCE_ID,
      filename
    )
    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true)
  })

  it('removes a task-incidence and its folder', () => {
    repository.writeTask({
      id: VALID_TASK_ID,
      title: 'Tarea',
      state: 'active',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    repository.writeTaskIncidence({
      id: VALID_INCIDENCE_ID,
      taskId: VALID_TASK_ID,
      title: 'Arreglo',
      details: '',
      done: false,
      links: [],
      images: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    })
    repository.removeTaskIncidence(VALID_TASK_ID, VALID_INCIDENCE_ID)
    expect(() =>
      repository.readTaskIncidence(VALID_TASK_ID, VALID_INCIDENCE_ID)
    ).toThrow()
  })

  it('rejects invalid task id', () => {
    expect(() => repository.readTask('no-valido')).toThrow('Tarea no valida')
  })

  it('rejects invalid incidence id', () => {
    expect(() =>
      repository.readTaskIncidence(VALID_TASK_ID, 'no-valido')
    ).toThrow('Incidencia de tarea no valida')
  })
})
