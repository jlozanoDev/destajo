import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CopyIssue } from '../../src/application/use-cases/copy-issue-use-cases.js'
import { NodeFileSystemPort } from '../../src/frameworks/drivers/node-file-system-port.js'
import { registerCopyHandlers } from '../../src/interface-adapters/ipc/copy-handlers.js'

const ENTRY = 'customfield_10090'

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
 * @returns {any}
 */
function createRaw() {
  return {
    issue: { key: 'CLIN-1', summary: 'Tarea', url: 'https://jira.example.com/browse/CLIN-1' },
    values: { [ENTRY]: '2026-01-02T03:04:05.000Z' },
    comments: [],
    attachments: [{ id: '7', filename: 'captura.png', size: 3, url: 'https://jira/7' }],
    baseUrl: 'https://jira.example.com',
  }
}

describe('copy issue through IPC', () => {
  /** @type {string} */
  let root = ''
  /** @type {any} */
  let ipcMain = null
  /** @type {string[]} */
  let written = []
  /** @type {any[]} */
  let comparisons = []

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'destajo-copy-'))
    written = []
    comparisons = []
    const fileSystem = new NodeFileSystemPort()
    ipcMain = createIpcMain()
    registerCopyHandlers({
      ipcMain,
      copyIssue: new CopyIssue({
        getCachedIssueCopyRaw: { execute: async () => createRaw() },
        compareGitLabBranches: {
          execute: async (/** @type {any} */ config, /** @type {any} */ selection) => {
            comparisons.push({ config, selection })
            return ''
          },
        },
        compareGitHubBranches: { execute: async () => '' },
        jiraClient: { fetchBytes: async () => Buffer.from('abc') },
        fileSystem,
        clipboard: { writeText: (/** @type {string} */ text) => written.push(text) },
        copiedRoot: join(root, 'copied'),
      }),
    })
  })

  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('registers the copy channel', () => {
    expect(ipcMain.channels()).toEqual(['copy:issue'])
  })

  it('writes the markdown and the downloaded attachment', async () => {
    const result = await ipcMain.invoke('copy:issue', {
      config: { baseUrl: 'https://jira.example.com' },
      issueKey: 'CLIN-1',
      sections: [ENTRY],
    })

    expect(result.ok).toBe(true)
    expect(result.sections).toBe(1)
    expect(result.downloaded).toBe(1)
    expect(result.folder).toBe(join(root, 'copied', 'CLIN-1'))
    expect(written[0]).toContain('# CLIN-1 \u2014 Tarea')

    const attachment = await readFile(join(root, 'copied', 'CLIN-1', 'captura.png'))
    expect(attachment.toString()).toBe('abc')
  })

  it('answers with the error instead of rejecting when nothing was selected', async () => {
    const result = await ipcMain.invoke('copy:issue', {
      config: { baseUrl: 'https://jira.example.com' },
      issueKey: 'CLIN-1',
    })

    expect(result.ok).toBe(false)
    expect(result.error).toBe('No has seleccionado nada para copiar')
  })

  it('reads the flattened payload the preload sends', async () => {
    const result = await ipcMain.invoke('copy:issue', {
      baseUrl: 'https://jira.example.com',
      apiToken: 'jira-token',
      gitlabUrl: 'https://gitlab.example.com',
      gitlabToken: 'gl-token',
      issueKey: 'CLIN-1',
      sections: [ENTRY],
      includeMr: true,
      provider: 'gitlab',
      gitlab: { projectId: '41', sourceBranch: 'feature/x', targetBranch: 'main' },
    })

    expect(result.ok).toBe(true)
    expect(comparisons).toHaveLength(1)
    expect(comparisons[0].config.gitlabUrl).toBe('https://gitlab.example.com')
    expect(comparisons[0].config.gitlabToken).toBe('gl-token')
  })
})
