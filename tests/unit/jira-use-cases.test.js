import { describe, expect, it } from 'vitest'
import useCasesModule from '../../src/application/use-cases/jira-use-cases.js'
import { IssueCopyCache } from '../../src/application/services/issue-copy-cache.js'
import { IssueContext } from '../../src/application/services/issue-context.js'

const { GetCachedIssueCopyRaw, GetIssueCopyData, GetJiraUser, GetNotifications, SearchIssues } = useCasesModule

const config = { baseUrl: 'http://jira.test', apiToken: 'tok', email: '' }
const SEARCH_FIELDS = ['summary', 'status', 'issuetype', 'updated']

/**
 * @returns {any} a Jira client double
 */
function createClient(overrides = {}) {
  return {
    calls: [],
    issuePayloads: {},
    searchPayload: { issues: [] },
    myselfPayload: { displayName: 'Yo', accountId: 'acc:1' },
    notificationsPayload: [],
    issuePayloadResult: null,
    issuePayloadError: null,
    async request(config, endpoint) {
      this.calls.push(['request', endpoint])
      const hit = this.issuePayloads[endpoint]
      if (hit === 'forbidden') {
        const error = new Error('Jira respondio 403: no permission')
        error.status = 403
        throw error
      }
      if (!hit) {
        const error = new Error('Jira respondio 404: Issue does not exist')
        error.status = 404
        throw error
      }
      return hit
    },
    async myself() {
      this.calls.push(['myself'])
      return this.myselfPayload
    },
    async searchIssues(config, jql, fields, maxResults) {
      this.calls.push(['searchIssues', jql, fields, maxResults])
      return this.searchPayload
    },
    async notifications() {
      this.calls.push(['notifications'])
      return this.notificationsPayload
    },
    async issuePayload(config, issueKey) {
      this.calls.push(['issuePayload', issueKey])
      if (this.issuePayloadError) throw this.issuePayloadError
      return this.issuePayloadResult
    },
    ...overrides,
  }
}

/**
 * @returns {any} a copy cache double
 */
function createCache(raw) {
  return {
    calls: [],
    error: null,
    async get(config, issueKey) {
      this.calls.push(issueKey)
      if (this.error) throw this.error
      return raw
    },
  }
}

describe('GetJiraUser', () => {
  it('returns the display name and account id of the current user', async () => {
    const client = createClient()
    await expect(new GetJiraUser(client).execute(config)).resolves.toEqual({
      displayName: 'Yo',
      accountId: 'acc:1',
    })
  })

  it('fails with the connection message when both myself endpoints fail', async () => {
    const client = createClient({ myselfPayload: null })
    await expect(new GetJiraUser(client).execute(config)).rejects.toThrow(
      'No se pudo obtener el usuario actual'
    )
  })
})

describe('GetNotifications', () => {
  it('returns the notifications of the client', async () => {
    const client = createClient({ notificationsPayload: [{ id: '10:c1' }] })
    await expect(new GetNotifications(client).execute(config)).resolves.toEqual({
      notifications: [{ id: '10:c1' }],
    })
  })
})

describe('SearchIssues', () => {
  it('rejects an empty query with an explicit message', async () => {
    const client = createClient()
    await expect(new SearchIssues(client).execute(config, '   ')).rejects.toThrow(
      'Escribe una clave de tarea o una descripcion'
    )
  })

  it('opens a complete issue key directly through API v3', async () => {
    const client = createClient({
      issuePayloads: {
        '/rest/api/3/issue/AAA-1?fields=summary,status,issuetype,updated': {
          key: 'AAA-1',
          fields: {
            summary: 'Primera',
            status: { name: 'Abierta' },
            issuetype: { name: 'Tarea' },
            updated: '2026-01-01T00:00:00.000Z',
          },
        },
      },
    })

    const result = await new SearchIssues(client).execute(config, ' aaa-1 ')

    expect(result.results).toEqual([
      {
        key: 'AAA-1',
        summary: 'Primera',
        status: 'Abierta',
        issuetype: 'Tarea',
        updated: '2026-01-01T00:00:00.000Z',
        webUrl: 'http://jira.test/browse/AAA-1',
      },
    ])
    expect(client.calls).toContainEqual([
      'request',
      '/rest/api/3/issue/AAA-1?fields=summary,status,issuetype,updated',
    ])
  })

  it('falls back to API v2 when v3 does not know the key', async () => {
    const client = createClient({
      issuePayloads: {
        '/rest/api/2/issue/AAA-1?fields=summary,status,issuetype,updated': {
          key: 'AAA-1',
          fields: { summary: 'Por v2' },
        },
      },
    })

    const result = await new SearchIssues(client).execute(config, 'AAA-1')

    expect(result.results[0].summary).toBe('Por v2')
    expect(client.calls).toContainEqual([
      'request',
      '/rest/api/2/issue/AAA-1?fields=summary,status,issuetype,updated',
    ])
  })

  it('searches by text when the key does not exist and reports it', async () => {
    const client = createClient({ searchPayload: { issues: [] } })

    const result = await new SearchIssues(client).execute(config, 'ZZZ-1')

    expect(result.results).toEqual([])
    expect(result.error).toBe('La tarea ZZZ-1 no existe; se busca por texto.')
    expect(client.calls).toContainEqual(['searchIssues', 'text ~ "ZZZ-1" ORDER BY updated DESC', SEARCH_FIELDS, 20])
  })

  it('searches by text without an error when the text finds issues', async () => {
    const client = createClient({
      searchPayload: {
        issues: [
          {
            key: 'BBB-2',
            fields: { summary: 'Segunda', status: { name: 'En curso' }, issuetype: { name: 'Bug' }, updated: '2026-01-02T00:00:00.000Z' },
          },
        ],
      },
    })

    const result = await new SearchIssues(client).execute(config, 'ZZZ-1')

    expect(result.results[0].key).toBe('BBB-2')
    expect(result.results[0].webUrl).toBe('http://jira.test/browse/BBB-2')
    expect(result.error).toBeUndefined()
  })

  it('propagates errors other than 404 while resolving the key', async () => {
    const client = createClient({
      issuePayloads: { '/rest/api/3/issue/FOR-403?fields=summary,status,issuetype,updated': 'forbidden' },
    })

    await expect(new SearchIssues(client).execute(config, 'FOR-403')).rejects.toThrow(/403/)
  })

  it('escapes quotes and backslashes of the text query in the JQL', async () => {
    const client = createClient()

    await new SearchIssues(client).execute(config, 'foo"bar\\baz')

    expect(client.calls).toContainEqual([
      'searchIssues',
      'text ~ "foo\\"bar\\\\baz" ORDER BY updated DESC',
      SEARCH_FIELDS,
      20,
    ])
  })
})

describe('IssueCopyCache', () => {
  it('fetches the payload once and reuses it while it is fresh', async () => {
    const client = createClient({ issuePayloadResult: { issue: { key: 'AAA-1' } } })
    const cache = new IssueCopyCache(client)
    const t0 = 1_700_000_000_000

    const first = await cache.get(config, ' aaa-1 ', t0)
    const second = await cache.get(config, 'AAA-1', t0 + 10 * 60 * 1000 - 1)

    expect(first).toBe(second)
    expect(client.calls.filter((call) => call[0] === 'issuePayload')).toHaveLength(1)
    expect(client.calls[0]).toEqual(['issuePayload', 'AAA-1'])
  })

  it('fetches again for another issue key', async () => {
    const client = createClient({ issuePayloadResult: { issue: { key: 'AAA-1' } } })
    const cache = new IssueCopyCache(client)
    const t0 = 1_700_000_000_000

    await cache.get(config, 'AAA-1', t0)
    await cache.get(config, 'BBB-2', t0 + 1)

    expect(client.calls.filter((call) => call[0] === 'issuePayload')).toHaveLength(2)
  })

  it('expires the entry after exactly ten minutes', async () => {
    const client = createClient({ issuePayloadResult: { issue: { key: 'AAA-1' } } })
    const cache = new IssueCopyCache(client)
    const t0 = 1_700_000_000_000

    await cache.get(config, 'AAA-1', t0)
    await cache.get(config, 'AAA-1', t0 + 10 * 60 * 1000)

    expect(client.calls.filter((call) => call[0] === 'issuePayload')).toHaveLength(2)
  })
})

describe('GetCachedIssueCopyRaw', () => {
  it('remembers the issue in the context and returns the raw payload', async () => {
    const cache = createCache({ issue: { key: 'AAA-1' } })
    const issueContext = new IssueContext()
    const useCase = new GetCachedIssueCopyRaw({ cache, issueContext })

    const raw = await useCase.execute(config, ' aaa-1 ')

    expect(raw).toEqual({ issue: { key: 'AAA-1' } })
    expect(issueContext.current()).toBe('AAA-1')
    expect(cache.calls).toEqual([' aaa-1 '])
  })

  it('remembers the issue even when the payload fetch fails', async () => {
    const cache = createCache(null)
    cache.error = new Error('Clave de tarea no valida')
    const issueContext = new IssueContext()
    const useCase = new GetCachedIssueCopyRaw({ cache, issueContext })

    await expect(useCase.execute(config, 'AAA-1')).rejects.toThrow('Clave de tarea no valida')
    expect(issueContext.current()).toBe('AAA-1')
  })
})

describe('GetIssueCopyData', () => {
  const raw = {
    issue: { key: 'AAA-1', summary: 'Tarea con adjuntos', url: 'http://jira.test/browse/AAA-1' },
    values: {
      customfield_10090: '2026-10-19T13:25:39.283Z',
      customfield_10218: {
        type: 'doc',
        version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hola   mundo' }] }],
      },
      customfield_10253: null,
      customfield_10250: null,
      customfield_10450: null,
      customfield_10448: null,
      customfield_10251: null,
      customfield_10481: null,
    },
    comments: [
      {
        id: 'c1',
        author: { displayName: 'Ana' },
        created: '2026-10-20T10:00:00.000Z',
        body: {
          type: 'doc',
          version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'texto del comentario' }] }],
        },
      },
    ],
    attachments: [{ id: '9001', filename: 'roto.png', size: 9, url: 'http://jira.test/roto.png' }],
    baseUrl: 'http://jira.test',
  }

  it('builds the preview of the cached payload', async () => {
    const cache = createCache(raw)
    const issueContext = new IssueContext()
    const cachedRaw = new GetCachedIssueCopyRaw({ cache, issueContext })
    const useCase = new GetIssueCopyData(cachedRaw)

    const preview = await useCase.execute(config, 'AAA-1')

    expect(preview.issue).toEqual(raw.issue)
    expect(preview.sections).toHaveLength(8)
    expect(preview.sections[0]).toMatchObject({
      id: 'customfield_10090',
      label: 'Entrada',
      kind: 'datetime',
      empty: false,
      preview: expect.stringMatching(/19\/10\/2026/),
    })
    expect(preview.sections[1]).toEqual({
      id: 'customfield_10218',
      label: 'PreAnálisis',
      kind: 'adf',
      empty: false,
      preview: 'Hola mundo',
    })
    expect(preview.sections[2]).toEqual({
      id: 'customfield_10253',
      label: 'Contexto',
      kind: 'adf',
      empty: true,
      preview: '',
    })
    expect(preview.comments).toEqual([
      { id: 'c1', author: 'Ana', created: '2026-10-20T10:00:00.000Z', preview: 'texto del comentario' },
    ])
    expect(preview.attachments).toEqual([{ filename: 'roto.png', size: 9 }])
  })
})
