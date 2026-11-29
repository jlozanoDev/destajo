import { beforeEach, describe, expect, it } from 'vitest'
import useCases from '../../src/application/use-cases/bug-use-cases.js'
import issueContextModule from '../../src/application/services/issue-context.js'

const {
  AddBugImage,
  BuildBugMarkdown,
  ClearBugDraft,
  CopyBugImagePaths,
  CopyBugMarkdown,
  CreateBug,
  DeleteBug,
  GetBugContext,
  GetBugDraft,
  ListBugs,
  OpenBugFolder,
  RemoveBugImage,
  SaveBugDraft,
  UpdateBug,
} = useCases

const { IssueContext } = issueContextModule

const VALID_ID = 'b-20261128120000-abcd'

/**
 * @returns {any} an in-memory bug repository double
 */
function createRepository() {
  return {
    notes: new Map(),
    images: new Map(),
    draft: null,
    removed: [],
    savedImages: [],
    removedImages: [],
    read(id) {
      const note = this.notes.get(id)
      if (!note) throw new Error('Incidencia no valida')
      return note
    },
    write(note) {
      this.notes.set(note.id, note)
    },
    list() {
      return [...this.notes.values()]
    },
    remove(id) {
      this.notes.delete(id)
      this.removed.push(id)
    },
    createFolder() {},
    imagePath(id, filename) {
      return `C:/bugs/${id}/${filename}`
    },
    ensureFolder(id) {
      return `C:/bugs/${id}`
    },
    saveImage(id, image, index) {
      const extension = {
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/gif': 'gif',
        'image/webp': 'webp',
      }[String(image.type || '').toLowerCase()]
      if (!extension) return ''
      if (!image.bytes || !image.bytes.length) return ''
      const filename = `img-${index}.${extension}`
      this.savedImages.push({ id, filename })
      return filename
    },
    removeImage(id, filename) {
      this.removedImages.push({ id, filename })
    },
    readImageDataUrl() {
      return 'data:image/png;base64,AA=='
    },
    readDraft() {
      return this.draft
    },
    writeDraft(draft) {
      this.draft = draft
    },
    clearDraft() {
      this.draft = null
    },
  }
}

/**
 * @returns {any} a clipboard port double
 */
function createClipboard(text = '') {
  return {
    value: text,
    writeText(value) {
      this.value = value
    },
    readText() {
      return this.value
    },
  }
}

describe('CreateBug', () => {
  it('stores a normalized note with a generated identifier', () => {
    const repository = createRepository()
    const useCase = new CreateBug({
      repository,
      clock: () => '2026-11-28T10:00:00.000Z',
    })

    const { note, failed } = useCase.execute({
      title: '  Pantalla rota  ',
      details: 'Falla al abrir',
      links: ['https://example.com/a'],
    })

    expect(failed).toBe(0)
    expect(note.title).toBe('Pantalla rota')
    expect(note.state).toBe('new')
    expect(note.createdAt).toBe('2026-11-28T10:00:00.000Z')
    expect(repository.notes.get(note.id)).toBe(note)
  })

  it('requires a title', () => {
    const useCase = new CreateBug({ repository: createRepository() })
    expect(() => useCase.execute({ title: '   ' })).toThrow(/titulo/i)
  })

  it('counts the images that could not be stored', () => {
    const repository = createRepository()
    const useCase = new CreateBug({ repository })

    const { note, failed } = useCase.execute({
      title: 'Con imagen',
      images: [
        { type: 'image/png', bytes: new Uint8Array([1, 2, 3]) },
        { type: 'application/pdf', bytes: new Uint8Array([1]) },
      ],
    })

    expect(failed).toBe(1)
    expect(note.images).toEqual(['img-1.png'])
  })
})

describe('UpdateBug', () => {
  let repository
  let updateBug

  beforeEach(() => {
    repository = createRepository()
    repository.notes.set(VALID_ID, {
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
    updateBug = new UpdateBug({ repository, clock: () => '2026-11-28T12:00:00.000Z' })
  })

  it('marks a bug as created when a Jira key is provided', () => {
    const note = updateBug.execute(VALID_ID, { state: 'created', jiraKey: 'clin-530' })

    expect(note.state).toBe('created')
    expect(note.jiraKey).toBe('CLIN-530')
    expect(note.createdJiraAt).toBe('2026-11-28T12:00:00.000Z')
  })

  it('refuses to mark a bug as created without a Jira key', () => {
    expect(() => updateBug.execute(VALID_ID, { state: 'created' })).toThrow(/CLIN-530/)
  })

  it('clears the Jira key when the bug is reopened', () => {
    repository.notes.get(VALID_ID).state = 'created'
    repository.notes.get(VALID_ID).jiraKey = 'CLIN-530'
    repository.notes.get(VALID_ID).createdJiraAt = '2026-11-28T11:00:00.000Z'

    const note = updateBug.execute(VALID_ID, { state: 'new' })

    expect(note.state).toBe('new')
    expect(note.jiraKey).toBe('')
    expect(note.createdJiraAt).toBeNull()
  })

  it('rejects an unknown state', () => {
    expect(() => updateBug.execute(VALID_ID, { state: 'done' })).toThrow(/Estado/)
  })
})

describe('bug images', () => {
  it('attaches an image to the note', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, {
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

    const { note, filename } = new AddBugImage({ repository }).execute(VALID_ID, {
      type: 'image/png',
      bytes: new Uint8Array([1, 2, 3]),
    })

    expect(filename).toBe('img-1.png')
    expect(note.images).toEqual(['img-1.png'])
  })

  it('rejects an invalid image', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, {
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

    expect(() =>
      new AddBugImage({ repository }).execute(VALID_ID, { type: 'application/pdf' })
    ).toThrow(/imagen/i)
  })

  it('removes the image from the note and from the storage', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, {
      id: VALID_ID,
      title: 'Incidencia',
      details: '',
      links: [],
      issueKey: '',
      images: ['img-1.png'],
      state: 'new',
      jiraKey: '',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      createdJiraAt: null,
    })

    const note = new RemoveBugImage({ repository }).execute(VALID_ID, 'img-1.png')

    expect(note.images).toEqual([])
    expect(repository.removedImages).toEqual([{ id: VALID_ID, filename: 'img-1.png' }])
  })

  it('rejects a filename that does not follow the pattern', () => {
    const repository = createRepository()
    expect(() => new RemoveBugImage({ repository }).execute(VALID_ID, '../secret.png')).toThrow(
      /Imagen/
    )
  })
})

describe('bug markdown', () => {
  it('renders the note and copies it to the clipboard', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, {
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

    const clipboard = createClipboard()
    const buildMarkdown = new BuildBugMarkdown(repository)
    const markdown = buildMarkdown.execute(VALID_ID)

    expect(markdown).toContain('# Incidencia')

    const result = new CopyBugMarkdown({ buildMarkdown, clipboard }).execute(VALID_ID)
    expect(result.chars).toBe(markdown.length)
    expect(clipboard.value).toBe(markdown)
  })

  it('copies the image paths and refuses when there are none', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, {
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

    const clipboard = createClipboard()
    expect(() => new CopyBugImagePaths({ repository, clipboard }).execute(VALID_ID)).toThrow(
      /imagenes/
    )

    repository.notes.get(VALID_ID).images = ['img-1.png']
    const result = new CopyBugImagePaths({ repository, clipboard }).execute(VALID_ID)
    expect(result.count).toBe(1)
    expect(clipboard.value).toBe(`C:/bugs/${VALID_ID}/img-1.png`)
  })
})

describe('bug drafts', () => {
  it('stores a draft with normalized links', () => {
    const repository = createRepository()
    const saved = new SaveBugDraft(repository).execute({
      title: 'Borrador',
      details: '',
      links: ['https://example.com/a'],
      issueKey: 'clin-530',
    })

    expect(saved).toBe(true)
    expect(repository.draft.title).toBe('Borrador')
    expect(repository.draft.links[0]).toEqual({ url: 'https://example.com/a', kind: 'web' })
  })

  it('clears the draft when there is nothing to keep', () => {
    const repository = createRepository()
    repository.draft = { title: 'Viejo', details: '', links: [], issueKey: '' }

    const saved = new SaveBugDraft(repository).execute({ title: '  ', details: '', links: [] })

    expect(saved).toBe(false)
    expect(repository.draft).toBeNull()
  })

  it('reads and clears the draft', () => {
    const repository = createRepository()
    repository.draft = { title: 'Borrador', details: '', links: [], issueKey: '' }

    expect(new GetBugDraft(repository).execute().title).toBe('Borrador')

    new ClearBugDraft(repository).execute()
    expect(repository.draft).toBeNull()
  })
})

describe('OpenBugFolder use case', () => {
  it('opens the folder of the bug through the shell port', async () => {
    const opened = []
    const useCase = new OpenBugFolder({
      repository: { ensureFolder: (id) => `C:/bugs/${id}` },
      shell: {
        openPath: async (folder) => {
          opened.push(folder)
          return true
        },
      },
    })

    await expect(useCase.execute('b-20261128120000-abcd')).resolves.toBe(true)
    expect(opened).toEqual(['C:/bugs/b-20261128120000-abcd'])
  })

  it('opens nothing when the repository rejects the identifier', async () => {
    const opened = []
    const useCase = new OpenBugFolder({
      repository: {
        ensureFolder: () => {
          throw new Error('Incidencia no valida')
        },
      },
      shell: {
        openPath: async (folder) => {
          opened.push(folder)
          return true
        },
      },
    })

    await expect(useCase.execute('nope')).rejects.toThrow('Incidencia no valida')
    expect(opened).toEqual([])
  })

  it('reports that the folder was not opened', async () => {
    const useCase = new OpenBugFolder({
      repository: { ensureFolder: () => 'C:/bugs/b-1' },
      shell: { openPath: async () => false },
    })

    await expect(useCase.execute('b-1')).resolves.toBe(false)
  })
})

describe('bug context', () => {
  it('offers the remembered issue and a lone clipboard URL', () => {
    const issueContext = new IssueContext()
    issueContext.remember('clin-530')

    const clipboard = createClipboard('https://example.com/a')
    const result = new GetBugContext({ issueContext, clipboard }).execute()

    expect(result.issueKey).toBe('CLIN-530')
    expect(result.clipboardUrl).toBe('https://example.com/a')
  })

  it('ignores a clipboard that does not hold a single URL', () => {
    const issueContext = new IssueContext()
    const clipboard = createClipboard('https://example.com/a y mas texto')

    expect(new GetBugContext({ issueContext, clipboard }).execute().clipboardUrl).toBe('')
  })
})

describe('bug listing and deletion', () => {
  it('lists the stored bugs and removes one of them', () => {
    const repository = createRepository()
    repository.notes.set(VALID_ID, { id: VALID_ID })

    expect(new ListBugs(repository).execute()).toHaveLength(1)

    new DeleteBug(repository).execute(VALID_ID)
    expect(repository.removed).toEqual([VALID_ID])
  })
})
