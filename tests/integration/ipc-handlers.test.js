import { describe, expect, it } from 'vitest'
import { registerBugHandlers } from '../../src/interface-adapters/ipc/bug-handlers.js'
import { registerConfigHandlers } from '../../src/interface-adapters/ipc/config-handlers.js'
import { registerJiraHandlers } from '../../src/interface-adapters/ipc/jira-handlers.js'
import { registerProviderHandlers } from '../../src/interface-adapters/ipc/provider-handlers.js'

/**
 * A minimal ipcMain double: it records the registered channels and lets the
 * test call them exactly as the renderer would.
 *
 * @returns {any}
 */
function createIpcMain() {
  const handlers = new Map()
  return {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    channels() {
      return [...handlers.keys()].sort()
    },
    async invoke(channel, payload) {
      const handler = handlers.get(channel)
      if (!handler) throw new Error(`sin handler registrado para ${channel}`)
      return handler({}, payload)
    },
  }
}

/**
 * @param {any} value
 * @returns {any}
 */
function useCaseReturning(value) {
  return { execute: () => value }
}

describe('config IPC adapter', () => {
  it('reads and writes the configuration through the use cases', async () => {
    const ipcMain = createIpcMain()
    const saved = []
    registerConfigHandlers({
      ipcMain,
      getConfig: useCaseReturning({ baseUrl: 'https://jira.example.com' }),
      saveConfig: {
        execute: (config) => {
          saved.push(config)
          return { ok: true }
        },
      },
    })

    expect(ipcMain.channels()).toEqual(['config:get', 'config:save'])
    expect(await ipcMain.invoke('config:get')).toEqual({
      baseUrl: 'https://jira.example.com',
    })
    expect(await ipcMain.invoke('config:save', { baseUrl: 'https://other' })).toEqual({
      ok: true,
    })
    expect(saved).toEqual([{ baseUrl: 'https://other' }])
  })

  it('answers null when there is no stored configuration', async () => {
    const ipcMain = createIpcMain()
    registerConfigHandlers({
      ipcMain,
      getConfig: useCaseReturning(null),
      saveConfig: useCaseReturning({ ok: true }),
    })

    expect(await ipcMain.invoke('config:get')).toBeNull()
  })
})

describe('bug inbox IPC adapter', () => {
  /**
   * @param {Object} overrides
   * @returns {any}
   */
  function registerBugs(overrides = {}) {
    const ipcMain = createIpcMain()
    registerBugHandlers({
      ipcMain,
      listBugs: useCaseReturning([{ id: 'b-1', title: 'Un fallo' }]),
      createBug: useCaseReturning({ note: { id: 'b-2', title: 'Nuevo' }, failed: 0 }),
      updateBug: useCaseReturning({ id: 'b-2', title: 'Editado' }),
      deleteBug: useCaseReturning(undefined),
      addBugImage: useCaseReturning({ note: { id: 'b-2' } }),
      readBugImage: useCaseReturning({ dataUrl: 'data:image/png;base64,AA==' }),
      removeBugImage: useCaseReturning({ note: { id: 'b-2' } }),
      buildBugMarkdown: useCaseReturning('# Un fallo'),
      copyBugMarkdown: useCaseReturning({ chars: 12 }),
      copyBugImagePaths: useCaseReturning({ count: 1 }),
      getBugDraft: useCaseReturning(null),
      saveBugDraft: useCaseReturning({ saved: true }),
      clearBugDraft: useCaseReturning(undefined),
      getBugContext: useCaseReturning({ issueKey: 'CLIN-1', clipboardUrl: '' }),
      openBugFolder: { execute: async () => true },
      openCaptureWindow: () => undefined,
      closeCaptureWindow: () => undefined,
      ...overrides,
    })
    return ipcMain
  }

  it('registers the seventeen bug channels', async () => {
    const ipcMain = registerBugs()

    expect(ipcMain.channels()).toEqual([
      'bugs:close',
      'bugs:context',
      'bugs:copyImagePaths',
      'bugs:copyMarkdown',
      'bugs:create',
      'bugs:delete',
      'bugs:draft:clear',
      'bugs:draft:get',
      'bugs:draft:save',
      'bugs:image:add',
      'bugs:image:delete',
      'bugs:image:read',
      'bugs:list',
      'bugs:markdown',
      'bugs:openCapture',
      'bugs:openFolder',
      'bugs:update',
    ])
  })

  it('opens the folder of a bug and reports a refused opening', async () => {
    const ipcMain = registerBugs()

    expect(await ipcMain.invoke('bugs:openFolder', { id: 'b-1' })).toEqual({ ok: true })

    const refusing = registerBugs({ openBugFolder: { execute: async () => false } })
    expect(await refusing.invoke('bugs:openFolder', { id: 'b-1' })).toEqual({
      ok: false,
      error: 'No se pudo abrir la carpeta',
    })

    const failing = registerBugs({
      openBugFolder: {
        execute: async () => {
          throw new Error('Incidencia no valida')
        },
      },
    })
    expect(await failing.invoke('bugs:openFolder', { id: 'x' })).toEqual({
      ok: false,
      error: 'Incidencia no valida',
    })
  })

  it('lists, creates, updates and deletes the entries', async () => {
    const ipcMain = registerBugs()

    expect(await ipcMain.invoke('bugs:list')).toEqual({
      ok: true,
      items: [{ id: 'b-1', title: 'Un fallo' }],
    })
    expect(await ipcMain.invoke('bugs:create', { title: 'Nuevo' })).toEqual({
      ok: true,
      item: { id: 'b-2', title: 'Nuevo' },
      failed: 0,
    })
    expect(await ipcMain.invoke('bugs:update', { id: 'b-2' })).toEqual({
      ok: true,
      item: { id: 'b-2', title: 'Editado' },
    })
    expect(await ipcMain.invoke('bugs:delete', { id: 'b-2' })).toEqual({ ok: true })
    expect(await ipcMain.invoke('bugs:markdown', { id: 'b-1' })).toEqual({
      ok: true,
      markdown: '# Un fallo',
    })
    expect(await ipcMain.invoke('bugs:context')).toEqual({
      ok: true,
      issueKey: 'CLIN-1',
      clipboardUrl: '',
    })
  })

  it('never rejects across IPC when the use case fails', async () => {
    const ipcMain = registerBugs({
      listBugs: {
        execute: () => {
          throw new Error('almacenamiento no disponible')
        },
      },
    })

    expect(await ipcMain.invoke('bugs:list')).toEqual({
      ok: false,
      error: 'almacenamiento no disponible',
    })
  })
})

describe('git provider IPC adapter', () => {
  /**
   * @param {Object} overrides
   * @returns {any}
   */
  function registerProviders(overrides = {}) {
    const ipcMain = createIpcMain()
    registerProviderHandlers({
      ipcMain,
      testGitLab: useCaseReturning({ displayName: 'Ada' }),
      testGitHub: useCaseReturning({ displayName: 'ada' }),
      listGitLabProjects: useCaseReturning({ projects: [], truncated: false }),
      listGitLabBranches: useCaseReturning({ branches: [], truncated: false }),
      listGitHubRepos: useCaseReturning({ repos: [], truncated: false }),
      listGitHubBranches: useCaseReturning({ branches: [], truncated: false }),
      ...overrides,
    })
    return ipcMain
  }

  it('registers the six provider channels', async () => {
    const ipcMain = registerProviders()

    expect(ipcMain.channels()).toEqual([
      'github:branches',
      'github:repos',
      'github:test',
      'gitlab:branches',
      'gitlab:projects',
      'gitlab:test',
    ])
  })

  it('accepts the payload with config and search', async () => {
    const ipcMain = registerProviders()

    expect(
      await ipcMain.invoke('gitlab:projects', {
        config: { gitlabUrl: 'https://gitlab.example.com' },
        search: 'app',
      })
    ).toEqual({ ok: true, projects: [], truncated: false })
    expect(
      await ipcMain.invoke('github:repos', {
        config: { githubUrl: 'https://api.github.com' },
        search: 'destajo',
      })
    ).toEqual({ ok: true, repos: [], truncated: false })
  })

  it('accepts a plain configuration payload', async () => {
    const ipcMain = registerProviders()

    expect(
      await ipcMain.invoke('gitlab:test', { gitlabUrl: 'https://gitlab.example.com' })
    ).toEqual({ ok: true, displayName: 'Ada' })
    expect(
      await ipcMain.invoke('github:test', { githubUrl: 'https://api.github.com' })
    ).toEqual({ ok: true, displayName: 'ada' })
  })

  it('never rejects across IPC when the client fails', async () => {
    const ipcMain = registerProviders({
      testGitLab: {
        execute: async () => {
          throw new Error('GitLab respondio 401')
        },
      },
    })

    expect(await ipcMain.invoke('gitlab:test', { gitlabUrl: 'https://gitlab' })).toEqual({
      ok: false,
      error: 'GitLab respondio 401',
    })
  })
})

describe('jira IPC adapter', () => {
  /**
   * @param {Object} overrides
   * @returns {any}
   */
  function registerJira(overrides = {}) {
    const ipcMain = createIpcMain()
    registerJiraHandlers({
      ipcMain,
      getJiraUser: useCaseReturning({ displayName: 'Ada', accountId: 'acc-1' }),
      getNotifications: useCaseReturning({ notifications: [{ id: '1:2' }] }),
      searchIssues: useCaseReturning({ results: [{ key: 'CLIN-1' }] }),
      getIssueCopyData: useCaseReturning({
        issue: { key: 'CLIN-1' },
        sections: [],
        comments: [],
        attachments: [],
      }),
      ...overrides,
    })
    return ipcMain
  }

  it('registers the four jira channels', () => {
    const ipcMain = registerJira()

    expect(ipcMain.channels()).toEqual([
      'jira:issueCopyData',
      'jira:notifications',
      'jira:searchIssues',
      'jira:test',
    ])
  })

  it('answers the credentials check with the user identity', async () => {
    const ipcMain = registerJira()

    expect(
      await ipcMain.invoke('jira:test', {
        baseUrl: 'https://jira.example.com',
        apiToken: 'token',
      })
    ).toEqual({ ok: true, displayName: 'Ada', accountId: 'acc-1' })
  })

  it('answers the notifications and the search with their payload', async () => {
    const ipcMain = registerJira()

    expect(await ipcMain.invoke('jira:notifications', { baseUrl: 'https://jira' })).toEqual({
      ok: true,
      notifications: [{ id: '1:2' }],
    })
    expect(
      await ipcMain.invoke('jira:searchIssues', {
        config: { baseUrl: 'https://jira' },
        query: 'CLIN-1',
      })
    ).toEqual({ ok: true, results: [{ key: 'CLIN-1' }] })
  })

  it('keeps the soft error of the search beside the results', async () => {
    const ipcMain = registerJira({
      searchIssues: useCaseReturning({
        results: [],
        error: 'La tarea CLIN-9 no existe; se busca por texto.',
      }),
    })

    expect(
      await ipcMain.invoke('jira:searchIssues', {
        config: { baseUrl: 'https://jira' },
        query: 'CLIN-9',
      })
    ).toEqual({
      ok: true,
      results: [],
      error: 'La tarea CLIN-9 no existe; se busca por texto.',
    })
  })

  it('answers the copy preview with the issue data', async () => {
    const ipcMain = registerJira()

    expect(
      await ipcMain.invoke('jira:issueCopyData', {
        config: { baseUrl: 'https://jira' },
        issueKey: 'CLIN-1',
      })
    ).toEqual({
      ok: true,
      issue: { key: 'CLIN-1' },
      sections: [],
      comments: [],
      attachments: [],
    })
  })

  it('never rejects across IPC when the client fails', async () => {
    const ipcMain = registerJira({
      getJiraUser: {
        execute: async () => {
          throw new Error('Jira respondio 401')
        },
      },
    })

    expect(await ipcMain.invoke('jira:test', { baseUrl: 'https://jira' })).toEqual({
      ok: false,
      error: 'Jira respondio 401',
    })
  })
})
