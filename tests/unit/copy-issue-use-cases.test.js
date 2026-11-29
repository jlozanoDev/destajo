import { describe, expect, it } from 'vitest'
import { CopyIssue } from '../../src/application/use-cases/copy-issue-use-cases.js'

const ENTRY = 'customfield_10090'

/**
 * A file system double: it records what was written instead of touching the disk.
 *
 * @returns {any}
 */
function createFileSystem() {
  const files = []
  const directories = []
  return {
    files,
    directories,
    separator: '\\',
    joinPath(...parts) {
      return parts.join('\\')
    },
    ensureDirectory(dir) {
      directories.push(dir)
    },
    writeFile(file, bytes) {
      files.push({ file, bytes })
    },
    toPortablePath(file) {
      return file.split('\\').join('/')
    },
  }
}

/**
 * @param {Object} [options]
 * @returns {any}
 */
function createRaw(options = {}) {
  return {
    issue: { key: 'CLIN-1', summary: 'Tarea', url: 'https://jira.example.com/browse/CLIN-1' },
    values: { [ENTRY]: '2026-01-02T03:04:05.000Z' },
    comments: [],
    attachments: options.attachments || [],
    baseUrl: 'https://jira.example.com',
  }
}

/**
 * @param {Object} [options]
 * @returns {any}
 */
function createCopyIssue(options = {}) {
  const raw = options.raw || createRaw()
  const fileSystem = options.fileSystem || createFileSystem()
  const written = []
  const fetched = []
  const calls = { gitlab: 0, github: 0 }

  const copyIssue = new CopyIssue({
    getCachedIssueCopyRaw: { execute: async () => raw },
    compareGitLabBranches: {
      execute: async () => {
        calls.gitlab += 1
        return '## Diff de MR'
      },
    },
    compareGitHubBranches: {
      execute: async () => {
        calls.github += 1
        return '## Diff de PR'
      },
    },
    jiraClient: {
      fetchBytes: async (/** @type {any} */ _config, /** @type {string} */ endpoint) => {
        fetched.push(endpoint)
        if (options.failFetch) throw new Error('no se pudo descargar')
        return Buffer.from('bytes')
      },
    },
    fileSystem,
    clipboard: {
      writeText: (/** @type {string} */ text) => written.push(text),
    },
    copiedRoot: 'C:\\copied',
  })

  return { copyIssue, raw, fileSystem, written, fetched, calls }
}

describe('copy issue use case', () => {
  it('copies the selected field and writes it to the clipboard', async () => {
    const { copyIssue, written } = createCopyIssue()

    const result = await copyIssue.execute({}, 'CLIN-1', { sections: [ENTRY] })

    expect(result.sections).toBe(1)
    expect(result.comments).toBe(0)
    expect(result.chars).toBe(written[0].length)
    expect(written[0]).toContain('# CLIN-1 \u2014 Tarea')
  })

  it('refuses to copy when nothing was selected', async () => {
    const { copyIssue, written } = createCopyIssue()

    await expect(copyIssue.execute({}, 'CLIN-1', {})).rejects.toThrow(
      'No has seleccionado nada para copiar'
    )
    expect(written).toEqual([])
  })

  it('downloads the attachments of the issue into the copied folder', async () => {
    const raw = createRaw({
      attachments: [{ id: '7', filename: 'captura.png', size: 1, url: 'https://jira/7' }],
    })
    const { copyIssue, fileSystem, fetched } = createCopyIssue({ raw })

    const result = await copyIssue.execute({}, 'CLIN-1', { sections: [ENTRY] })

    expect(result.downloaded).toBe(1)
    expect(result.failed).toBe(0)
    expect(result.folder).toBe('C:\\copied\\CLIN-1')
    expect(fetched[0]).toBe('/rest/api/3/attachment/content/7?redirect=false')
    expect(fileSystem.directories).toContain('C:\\copied\\CLIN-1')
    expect(fileSystem.files[0].file).toBe('C:\\copied\\CLIN-1\\captura.png')
  })

  it('tries the legacy endpoint when the content endpoint fails', async () => {
    const raw = createRaw({
      attachments: [{ id: '7', filename: 'captura.png', size: 1, url: 'https://jira/7' }],
    })
    const fileSystem = createFileSystem()
    const fetched = []
    const { copyIssue } = createCopyIssue({ raw, fileSystem })

    const original = copyIssue.jiraClient.fetchBytes
    copyIssue.jiraClient.fetchBytes = async (/** @type {any} */ config, /** @type {string} */ endpoint) => {
      fetched.push(endpoint)
      if (fetched.length === 1) throw new Error('404')
      return Buffer.from('bytes')
    }
    expect(typeof original).toBe('function')

    const result = await copyIssue.execute({}, 'CLIN-1', { sections: [ENTRY] })

    expect(result.downloaded).toBe(1)
    expect(fetched[1]).toBe('/secure/attachment/7/captura.png')
  })

  it('counts a failed download without breaking the copy', async () => {
    const raw = createRaw({
      attachments: [{ id: '7', filename: 'captura.png', size: 1, url: 'https://jira/7' }],
    })
    const { copyIssue, written } = createCopyIssue({ raw, failFetch: true })

    const result = await copyIssue.execute({}, 'CLIN-1', { sections: [ENTRY] })

    expect(result.downloaded).toBe(0)
    expect(result.failed).toBe(1)
    expect(written[0]).toContain('- [captura.png](<https://jira/7>)')
  })

  it('appends the diff of the GitLab comparison when it is asked for', async () => {
    const { copyIssue, written, calls } = createCopyIssue()

    await copyIssue.execute({}, 'CLIN-1', {
      sections: [ENTRY],
      includeMr: true,
      gitlab: { projectId: '1' },
    })

    expect(calls.gitlab).toBe(1)
    expect(calls.github).toBe(0)
    expect(written[0]).toContain('## Diff de MR')
  })

  it('appends the diff of the GitHub comparison when it is asked for', async () => {
    const { copyIssue, written, calls } = createCopyIssue()

    await copyIssue.execute({}, 'CLIN-1', {
      sections: [ENTRY],
      includeMr: true,
      github: { repo: 'owner/repo' },
    })

    expect(calls.github).toBe(1)
    expect(calls.gitlab).toBe(0)
    expect(written[0]).toContain('## Diff de PR')
  })

  it('leaves the folder empty when the issue has no attachments', async () => {
    const { copyIssue } = createCopyIssue()

    const result = await copyIssue.execute({}, 'CLIN-1', { sections: [ENTRY] })

    expect(result.folder).toBe('')
    expect(result.downloaded).toBe(0)
  })
})
