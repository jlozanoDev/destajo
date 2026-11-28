import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import repositoryModule from '../../src/frameworks/drivers/json-bug-repository.js'

const { JsonBugRepository } = repositoryModule

const VALID_ID = 'b-20261128120000-abcd'

describe('JsonBugRepository', () => {
  let root
  let repository

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'destajo-bugs-'))
    repository = new JsonBugRepository(root)
  })

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true })
  })

  it('writes a note and reads it back from its folder', () => {
    const note = {
      id: VALID_ID,
      title: 'Incidencia',
      details: 'Detalles',
      links: [],
      issueKey: '',
      images: [],
      state: 'new',
      jiraKey: '',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      createdJiraAt: null,
    }

    repository.write(note)
    const stored = repository.read(VALID_ID)

    expect(stored.title).toBe('Incidencia')
    expect(fs.existsSync(path.join(root, VALID_ID, 'nota.json'))).toBe(true)
  })

  it('ignores the identifier stored in the note', () => {
    fs.mkdirSync(path.join(root, VALID_ID), { recursive: true })
    fs.writeFileSync(
      path.join(root, VALID_ID, 'nota.json'),
      JSON.stringify({ id: '../escaped', title: 'Incidencia' }),
      'utf-8'
    )

    expect(repository.read(VALID_ID).id).toBe(VALID_ID)
  })

  it('refuses an identifier that does not follow the pattern', () => {
    expect(() => repository.read('../escaped')).toThrow(/Incidencia no valida/)
    expect(() => repository.remove('../escaped')).toThrow(/Incidencia no valida/)
    expect(() => repository.ensureFolder('../escaped')).toThrow(/Incidencia no valida/)
  })

  it('lists only the folders that look like bugs, newest first', () => {
    const older = 'b-20260101000000-aaaa'
    const newer = 'b-20261128120000-abcd'
    fs.mkdirSync(path.join(root, older), { recursive: true })
    fs.mkdirSync(path.join(root, newer), { recursive: true })
    fs.mkdirSync(path.join(root, 'not-a-bug'), { recursive: true })
    fs.writeFileSync(
      path.join(root, older, 'nota.json'),
      JSON.stringify({ title: 'Vieja', createdAt: '2026-01-01T00:00:00.000Z' }),
      'utf-8'
    )
    fs.writeFileSync(
      path.join(root, newer, 'nota.json'),
      JSON.stringify({ title: 'Nueva', createdAt: '2026-11-28T10:00:00.000Z' }),
      'utf-8'
    )

    const items = repository.list()

    expect(items.map((item) => item.title)).toEqual(['Nueva', 'Vieja'])
  })

  it('skips a corrupted folder without losing the rest', () => {
    const valid = 'b-20261128120000-abcd'
    fs.mkdirSync(path.join(root, valid), { recursive: true })
    fs.writeFileSync(path.join(root, valid, 'nota.json'), '{ not json', 'utf-8')

    expect(repository.list()).toEqual([])
  })

  it('stores an image and reads it back as a data URL', () => {
    const filename = repository.saveImage(
      VALID_ID,
      { type: 'image/png', bytes: new Uint8Array([1, 2, 3]) },
      1
    )

    expect(filename).toBe('img-1.png')
    expect(repository.readImageDataUrl(VALID_ID, filename)).toBe(
      `data:image/png;base64,${Buffer.from([1, 2, 3]).toString('base64')}`
    )
  })

  it('rejects an image that is not a supported type', () => {
    expect(
      repository.saveImage(VALID_ID, { type: 'application/pdf', bytes: new Uint8Array([1]) }, 1)
    ).toBe('')
    expect(repository.saveImage(VALID_ID, { type: 'image/png' }, 1)).toBe('')
  })

  it('keeps the draft in the root of the inbox and clears it', () => {
    expect(repository.readDraft()).toBeNull()

    repository.writeDraft({
      title: 'Borrador',
      details: '',
      links: [{ url: 'https://example.com/a', kind: 'web' }],
      issueKey: '',
    })

    expect(repository.readDraft().title).toBe('Borrador')
    expect(repository.readDraft().links[0].url).toBe('https://example.com/a')

    repository.clearDraft()
    expect(repository.readDraft()).toBeNull()
  })

  it('removes the whole folder of a bug', () => {
    repository.write({
      id: VALID_ID,
      title: 'Incidencia',
      details: '',
      links: [],
      issueKey: '',
      images: [],
      state: 'new',
      jiraKey: '',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      createdJiraAt: null,
    })

    repository.remove(VALID_ID)

    expect(fs.existsSync(path.join(root, VALID_ID))).toBe(false)
  })
})
