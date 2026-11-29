import http from 'node:http'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import jiraModule from '../../src/frameworks/drivers/jira-client.js'

const { buildAuthHeader, JiraApiClient, mapLimit } = jiraModule

/**
 * @returns {any} a promise for the address of a started server
 */
function startServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      resolve({ server, base: `http://127.0.0.1:${address.port}` })
    })
  })
}

const mentionDoc = {
  type: 'doc',
  version: 1,
  content: [
    { type: 'paragraph', content: [{ type: 'mention', attrs: { id: 'acc:1', text: '@Yo' } }] },
  ],
}

const freshMention = {
  id: 'c1',
  author: { displayName: 'Ana' },
  created: new Date(Date.now() - 3600 * 1000).toISOString(),
  body: mentionDoc,
}
const noMention = {
  id: 'c2',
  author: { displayName: 'Beto' },
  created: new Date(Date.now() - 7200 * 1000).toISOString(),
  body: {
    type: 'doc',
    version: 1,
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'sin mencion' }] }],
  },
}
const oldMention = {
  id: 'c3',
  author: { displayName: 'Ana' },
  created: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
  body: 'texto con accountid:acc:1 dentro',
}

const issuePayloadFixture = {
  key: 'AAA-1',
  id: '1',
  fields: {
    summary: 'Tarea con adjuntos',
    status: { name: 'Abierta' },
    issuetype: { name: 'Tarea' },
    attachment: [
      { id: '9001', filename: 'roto.png', size: 9, content: 'http://jira.example/secure/attachment/9001/roto.png' },
      { id: '77' },
    ],
    customfield_10090: '2026-10-19T13:25:39.283Z',
    customfield_10218: {
      type: 'doc',
      version: 1,
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'con imagen' }] }],
    },
  },
}

describe('JiraApiClient', () => {
  let server
  let base
  let requests
  const state = {}

  beforeAll(async () => {
    requests = []
    const started = await startServer((req, res) => {
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', () => {
        requests.push({ method: req.method, url: req.url, headers: req.headers, body: body || null })
        const send = (code, b, t) => {
          res.writeHead(code, { 'Content-Type': t || 'application/json' })
          res.end(b)
        }
        const json = (o) => send(200, JSON.stringify(o))
        const fail = (code, o) => send(code, JSON.stringify(o))
        const url = req.url

        if (url === '/whoami') return json({ ok: true })
        if (url === '/rest/api/3/myself') {
          if (state.v3MyselfStatus !== 200) return send(state.v3MyselfStatus, '{}')
          return json({ displayName: 'Yo', accountId: 'acc:1' })
        }
        if (url === '/rest/api/2/myself') {
          if (state.v2MyselfStatus !== 200) return send(state.v2MyselfStatus, '{}')
          return json({ displayName: 'Yo v2', accountId: 'acc:2' })
        }
        if (url.startsWith('/rest/api/3/search/jql')) {
          const parsed = JSON.parse(body || '{}')
          const jql = String(parsed.jql || '')
          if (state.currentUserSearchStatus === 400 && jql.includes('comment ~ currentUser()')) {
            return fail(400, { errorMessages: ['jql invalido'] })
          }
          if (/legacy404/.test(jql)) return fail(404, { errorMessages: ['Issue does not exist'] })
          if (/gone410/.test(jql)) return fail(410, { errorMessages: ['Gone'] })
          if (/bad400/.test(jql)) return fail(400, { errorMessages: ['jql invalido'] })
          return json({
            issues: [
              {
                key: 'AAA-1',
                id: '10',
                fields: {
                  summary: 'Primera',
                  status: { name: 'Abierta' },
                  issuetype: { name: 'Tarea' },
                  updated: '2026-10-30T10:00:00.000Z',
                },
              },
            ],
          })
        }
        if (url.startsWith('/rest/api/2/search')) {
          return json({
            issues: [
              {
                key: 'BBB-2',
                id: '20',
                fields: {
                  summary: 'Segunda',
                  status: { name: 'En curso' },
                  issuetype: { name: 'Bug' },
                  updated: '2026-10-29T10:00:00.000Z',
                },
              },
            ],
          })
        }
        if (url.startsWith('/rest/api/2/issue/AAA-1/comment')) {
          const params = new URL(url, 'http://localhost').searchParams
          const startAt = Number(params.get('startAt') || 0)
          if (startAt === 0) return json({ comments: [freshMention, noMention], total: 3 })
          if (startAt === 2) return json({ comments: [oldMention], total: 3 })
          return json({ comments: [], total: 3 })
        }
        if (url.startsWith('/rest/api/2/issue/NOTOTAL-1/comment')) {
          return json({ comments: [noMention] })
        }
        if (url.startsWith('/rest/api/3/issue/AAA-1/comment')) {
          return json({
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
            total: 1,
          })
        }
        if (url.startsWith('/rest/api/3/issue/AAA-1')) return json(issuePayloadFixture)
        if (url.startsWith('/rest/api/3/notifications')) {
          if (state.notificationsMode === 'empty') return json({ values: [] })
          if (state.notificationsMode === 'error') return fail(500, { errorMessages: ['boom'] })
          return json({
            notifications: [
              { id: 'n1', reason: 'mention' },
              { id: 'n2', reason: 'workflow' },
            ],
          })
        }
        if (url === '/flaky429') {
          if (state.fourTwentyNine > 0) {
            state.fourTwentyNine -= 1
            res.writeHead(429, { 'Retry-After': '1' })
            res.end('{}')
            return
          }
          return json({ ok: true })
        }
        if (url === '/always429') {
          res.writeHead(429, { 'Retry-After': '1' })
          res.end('{}')
          return
        }
        if (url === '/error-detail') return fail(400, { errorMessages: ['uno', 'dos'] })
        if (url === '/rest/api/3/attachment/content/9') return send(200, 'BINARY', 'application/octet-stream')
        if (url === '/rest/api/3/attachment/content/boom') return fail(500, { errorMessages: ['boom'] })
        return fail(404, { errorMessages: ['ruta desconocida ' + url] })
      })
    })
    server = started.server
    base = started.base
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  beforeEach(() => {
    requests = []
    state.v3MyselfStatus = 200
    state.v2MyselfStatus = 200
    state.notificationsMode = 'mentions'
    state.currentUserSearchStatus = 200
    state.fourTwentyNine = 0
  })

  const config = () => ({ baseUrl: base, apiToken: 'tok', email: '' })

  it('sends Basic auth with email and Bearer without it', async () => {
    const client = new JiraApiClient()

    await client.request({ baseUrl: base, apiToken: 'tok', email: 'dev@acme.com' }, '/whoami')
    await client.request({ baseUrl: base, apiToken: 'tok', email: '' }, '/whoami')

    const basic = requests.filter((r) => r.url === '/whoami')[0]
    const bearer = requests.filter((r) => r.url === '/whoami')[1]
    expect(basic.headers.authorization).toBe(
      `Basic ${Buffer.from('dev@acme.com:tok').toString('base64')}`
    )
    expect(bearer.headers.authorization).toBe('Bearer tok')
    expect(buildAuthHeader({ apiToken: 'tok', email: 'dev@acme.com' })).toBe(
      `Basic ${Buffer.from('dev@acme.com:tok').toString('base64')}`
    )
    expect(buildAuthHeader({ apiToken: 'tok', email: '' })).toBe('Bearer tok')
  })

  it('retries a 429 using Retry-After and succeeds', async () => {
    const client = new JiraApiClient()
    state.fourTwentyNine = 2

    const result = await client.request(config(), '/flaky429')

    expect(result).toEqual({ ok: true })
    expect(requests.filter((r) => r.url === '/flaky429')).toHaveLength(3)
  }, 20000)

  it('stops retrying 429 after the configured attempts', async () => {
    const client = new JiraApiClient()

    const promise = client.request(config(), '/always429', { retries: 0 })

    await expect(promise).rejects.toThrow('Jira respondio 429')
    expect(requests.filter((r) => r.url === '/always429')).toHaveLength(1)
  })

  it('reports the response detail and status on HTTP errors', async () => {
    const client = new JiraApiClient()

    const promise = client.request(config(), '/error-detail')

    await expect(promise).rejects.toThrow('Jira respondio 400: uno, dos')
    try {
      await client.request(config(), '/error-detail')
    } catch (error) {
      expect(error.status).toBe(400)
    }
  })

  it('refuses to send the token without a URL or without a token', async () => {
    const client = new JiraApiClient()

    await expect(client.request({}, '/whoami')).rejects.toThrow('Falta la URL de Jira')
    await expect(client.request({ baseUrl: base }, '/whoami')).rejects.toThrow('Falta el API token')
  })

  it('reads the current user from API v3', async () => {
    const client = new JiraApiClient()

    await expect(client.myself(config())).resolves.toEqual({ displayName: 'Yo', accountId: 'acc:1' })
  })

  it('falls back to API v2 when v3 fails', async () => {
    const client = new JiraApiClient()
    state.v3MyselfStatus = 500

    await expect(client.myself(config())).resolves.toEqual({ displayName: 'Yo v2', accountId: 'acc:2' })
  })

  it('returns null when both myself endpoints fail', async () => {
    const client = new JiraApiClient()
    state.v3MyselfStatus = 500
    state.v2MyselfStatus = 500

    await expect(client.myself(config())).resolves.toBe(null)
  })

  it('searches issues through POST API v3', async () => {
    const client = new JiraApiClient()

    const search = await client.searchIssues(config(), 'summary ~ x', ['summary', 'status'], 50)

    expect(search.issues).toHaveLength(1)
    const call = requests.find((r) => r.url === '/rest/api/3/search/jql')
    expect(call.method).toBe('POST')
    expect(JSON.parse(call.body)).toEqual({
      jql: 'summary ~ x',
      maxResults: 50,
      fields: ['summary', 'status'],
    })
    expect(call.headers['content-type']).toBe('application/json')
  })

  it('falls back to GET API v2 search on 404 and 410', async () => {
    const client = new JiraApiClient()

    const by404 = await client.searchIssues(config(), 'legacy404', ['summary'], 50)
    const by410 = await client.searchIssues(config(), 'gone410', ['summary'], 50)

    expect(by404.issues[0].key).toBe('BBB-2')
    expect(by410.issues[0].key).toBe('BBB-2')
    const v2Calls = requests.filter((r) => r.url.startsWith('/rest/api/2/search'))
    expect(v2Calls).toHaveLength(2)
    const params = new URL(v2Calls[0].url, 'http://localhost').searchParams
    expect(params.get('jql')).toBe('legacy404')
    expect(params.get('maxResults')).toBe('50')
    expect(params.get('fields')).toBe('summary')
  })

  it('propagates search errors other than 404 and 410', async () => {
    const client = new JiraApiClient()

    await expect(client.searchIssues(config(), 'bad400', ['summary'], 50)).rejects.toThrow(
      'Jira respondio 400: jql invalido'
    )
  })

  it('paginates every comment of an issue through API v2', async () => {
    const client = new JiraApiClient()

    const comments = await client.fetchAllComments(config(), 'AAA-1')

    expect(comments.map((c) => c.id)).toEqual(['c1', 'c2', 'c3'])
    const calls = requests.filter((r) => r.url.startsWith('/rest/api/2/issue/AAA-1/comment'))
    expect(calls).toHaveLength(2)
    expect(calls[0].url).toContain('startAt=0')
    expect(calls[1].url).toContain('startAt=2')
  })

  it('stops after one page when the API does not report a total', async () => {
    const client = new JiraApiClient()

    const comments = await client.fetchAllComments(config(), 'NOTOTAL-1')

    expect(comments).toHaveLength(1)
    expect(requests.filter((r) => r.url.includes('/rest/api/2/issue/NOTOTAL-1/comment'))).toHaveLength(1)
  })

  it('reads the copy comments through API v3', async () => {
    const client = new JiraApiClient()

    const comments = await client.fetchIssueComments(config(), 'AAA-1')

    expect(comments).toHaveLength(1)
    expect(requests.find((r) => r.url.includes('/rest/api/3/issue/AAA-1/comment'))).toBeTruthy()
  })

  it('filters the mention notifications from the notifications feed', async () => {
    const client = new JiraApiClient()

    const items = await client.notifications(config())

    expect(items.map((item) => item.id)).toEqual(['n1'])
    expect(requests.find((r) => r.url.startsWith('/rest/api/3/notifications')).url).toContain(
      'maxResults=100'
    )
  })

  it('falls back to the comment mention scan when the feed is empty', async () => {
    const client = new JiraApiClient()
    state.notificationsMode = 'empty'

    const items = await client.notifications(config())

    expect(items.map((item) => item.id)).toEqual(['10:c1', '10:c3'])
    expect(items[0].read).toBe(false)
    expect(items[1].read).toBe(true)
    expect(items[0].webUrl).toBe(`${base}/browse/AAA-1?focusedCommentId=c1`)
    expect(items[1].webUrl).toBe(`${base}/browse/AAA-1?focusedCommentId=c3`)
    const search = requests.find((r) => r.url === '/rest/api/3/search/jql')
    const parsed = JSON.parse(search.body)
    expect(parsed.maxResults).toBe(100)
    expect(parsed.jql).toBe('comment ~ currentUser() AND updated >= -90d ORDER BY updated DESC')
    expect(requests.find((r) => r.url.startsWith('/rest/api/2/issue/AAA-1/comment'))).toBeTruthy()
  })

  it('falls back to the notifications scan when the feed endpoint fails', async () => {
    const client = new JiraApiClient()
    state.notificationsMode = 'error'

    const items = await client.notifications(config())

    expect(items.map((item) => item.id)).toEqual(['10:c1', '10:c3'])
  })

  it('retries the mention scan with the account id when Jira rejects the JQL', async () => {
    const client = new JiraApiClient()
    state.notificationsMode = 'empty'
    state.currentUserSearchStatus = 400

    const items = await client.notifications(config())

    expect(items.map((item) => item.id)).toEqual(['10:c1', '10:c3'])
    const searches = requests.filter((r) => r.url === '/rest/api/3/search/jql')
    expect(searches).toHaveLength(2)
    const fallback = JSON.parse(searches[1].body)
    expect(fallback.jql).toBe('comment ~ "acc:1" AND updated >= -90d ORDER BY updated DESC')
  })

  it('fetches the copy payload of an issue with every copy field', async () => {
    const client = new JiraApiClient()

    const raw = await client.issuePayload(config(), ' aaa-1 ')

    expect(raw.issue).toEqual({
      key: 'AAA-1',
      summary: 'Tarea con adjuntos',
      url: `${base}/browse/AAA-1`,
    })
    expect(Object.keys(raw.values)).toEqual([
      'customfield_10090',
      'customfield_10218',
      'customfield_10253',
      'customfield_10250',
      'customfield_10450',
      'customfield_10448',
      'customfield_10251',
      'customfield_10481',
    ])
    expect(raw.values.customfield_10090).toBe('2026-10-19T13:25:39.283Z')
    expect(raw.values.customfield_10253).toBe(null)
    expect(raw.comments).toHaveLength(1)
    expect(raw.attachments).toEqual([
      {
        id: '9001',
        filename: 'roto.png',
        size: 9,
        url: 'http://jira.example/secure/attachment/9001/roto.png',
      },
      { id: '77', filename: 'adjunto-77', size: 0, url: '' },
    ])
    expect(raw.baseUrl).toBe(base)
    const call = requests.find((r) => r.url.startsWith('/rest/api/3/issue/AAA-1?fields='))
    expect(call.url).toBe(
      '/rest/api/3/issue/AAA-1?fields=summary,status,issuetype,attachment,customfield_10090,customfield_10218,customfield_10253,customfield_10250,customfield_10450,customfield_10448,customfield_10251,customfield_10481'
    )
  })

  it('rejects an invalid issue key for the copy payload', async () => {
    const client = new JiraApiClient()

    await expect(client.issuePayload(config(), 'nope')).rejects.toThrow('Clave de tarea no valida')
  })

  it('downloads attachment bytes and reports download failures', async () => {
    const client = new JiraApiClient()

    const bytes = await client.fetchBytes(config(), '/rest/api/3/attachment/content/9')
    expect(Buffer.isBuffer(bytes)).toBe(true)
    expect(bytes.toString('utf8')).toBe('BINARY')

    await expect(
      client.fetchBytes(config(), '/rest/api/3/attachment/content/boom')
    ).rejects.toThrow('Jira respondio 500 al descargar')
  })

  it('bounds the concurrency of mapLimit and preserves the order', async () => {
    let running = 0
    let maxRunning = 0

    const results = await mapLimit([1, 2, 3, 4, 5], 2, async (value) => {
      running += 1
      maxRunning = Math.max(maxRunning, running)
      await new Promise((resolve) => setTimeout(resolve, 10))
      running -= 1
      return value * 2
    })

    expect(results).toEqual([2, 4, 6, 8, 10])
    expect(maxRunning).toBeLessThanOrEqual(2)
  })
})
