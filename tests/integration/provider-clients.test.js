import http from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import gitlabModule from '../../src/frameworks/drivers/gitlab-client.js'
import githubModule from '../../src/frameworks/drivers/github-client.js'

const { GitLabApiClient } = gitlabModule
const { GitHubApiClient } = githubModule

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

describe('provider API clients', () => {
  let gitServer
  let gitServerBase
  let gitRequests

  beforeAll(async () => {
    gitRequests = [];
    const started = await startServer((req, res) => {
      gitRequests.push({ url: req.url, headers: req.headers })
      const url = new URL(req.url, 'http://127.0.0.1')
      if (url.pathname === '/api/v4/user') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ name: 'Ada Lovelace' }))
        return
      }
      if (url.pathname === '/api/v4/projects') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify([
            { id: 1, name: 'app', path_with_namespace: 'team/app', web_url: 'http://web/app' },
          ])
        )
        return
      }
      if (url.pathname === '/api/v4/projects/1/repository/branches') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify([{ name: 'main' }]))
        return
      }
      if (url.pathname === '/api/v4/projects/1/repository/compare') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            diffs: [{ old_path: 'a.js', new_path: 'a.js', diff: '+new' }],
          })
        )
        return
      }
      if (url.pathname === '/api/v4/forbidden') {
        res.writeHead(403, { 'Content-Type': 'application/json' })
        res.end('{}')
        return
      }
      res.writeHead(404)
      res.end('{}')
    })
    gitServer = started.server
    gitServerBase = started.base
  })

  afterAll(async () => {
    await new Promise((resolve) => gitServer.close(resolve))
  })

  it('reads the authenticated GitLab user with the private token header', async () => {
    const client = new GitLabApiClient()
    const user = await client.user({ gitlabUrl: gitServerBase, gitlabToken: 'gl-token' })

    expect(user.name).toBe('Ada Lovelace')
    expect(gitRequests[gitRequests.length - 1].headers['private-token']).toBe('gl-token')
  })

  it('sends the server-side search to GitLab', async () => {
    const client = new GitLabApiClient()
    const page = await client.searchPage(
      { gitlabUrl: gitServerBase, gitlabToken: 'gl-token' },
      '/projects',
      'app'
    )

    expect(page.items).toHaveLength(1)
    expect(page.truncated).toBe(false)
    expect(gitRequests[gitRequests.length - 1].url).toContain('search=app')
  })

  it('compares the GitLab branches with the target branch as the base', async () => {
    const client = new GitLabApiClient()
    const comparison = await client.compare(
      { gitlabUrl: gitServerBase, gitlabToken: 'gl-token' },
      { projectId: '1', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(comparison.diffs).toHaveLength(1)
    const url = gitRequests[gitRequests.length - 1].url
    expect(url).toContain('from=main')
    expect(url).toContain('to=feature')
  })

  it('reports the HTTP status of a rejected GitLab request', async () => {
    const client = new GitLabApiClient()

    await expect(
      client.request({ gitlabUrl: gitServerBase, gitlabToken: 'gl-token' }, '/forbidden')
    ).rejects.toThrow(/GitLab respondio 403/)
  })

  it('refuses to send the GitLab token without a URL', async () => {
    const client = new GitLabApiClient()

    await expect(client.user({ gitlabToken: 'gl-token' })).rejects.toThrow(/URL de GitLab/)
    await expect(client.user({ gitlabUrl: gitServerBase })).rejects.toThrow(/token de GitLab/)
  })

  it('rejects a plain HTTP GitLab instance outside loopback', async () => {
    const client = new GitLabApiClient()

    await expect(
      client.user({ gitlabUrl: 'http://gitlab.example.com', gitlabToken: 'gl-token' })
    ).rejects.toThrow(/HTTPS/)
  })
})

describe('GitHub API client', () => {
  let server
  let base
  let requests

  beforeAll(async () => {
    requests = [];
    const started = await startServer((req, res) => {
      requests.push({ url: req.url, headers: req.headers })
      const url = new URL(req.url, 'http://127.0.0.1')
      if (url.pathname === '/user') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ login: 'ada' }))
        return
      }
      if (url.pathname === '/user/repos') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify([
            { id: 1, name: 'destajo', full_name: 'jlozanoDev/destajo', default_branch: 'main' },
          ])
        )
        return
      }
      if (url.pathname === '/repos/jlozanoDev/destajo/compare/main...feature') {
        res.writeHead(200, { 'Content-Type': 'text/plain' })
        res.end('diff --git a/a.js b/a.js\n+new')
        return
      }
      res.writeHead(404)
      res.end('{}')
    })
    server = started.server
    base = started.base
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  it('reads the authenticated GitHub user with the bearer token', async () => {
    const client = new GitHubApiClient()
    const user = await client.user({ githubUrl: base, githubToken: 'gh-token' })

    expect(user.login).toBe('ada')
    expect(requests[requests.length - 1].headers.authorization).toBe('Bearer gh-token')
  })

  it('sends the server-side search to GitHub', async () => {
    const client = new GitHubApiClient()
    const page = await client.searchPage(
      { githubUrl: base, githubToken: 'gh-token' },
      '/user/repos',
      'destajo'
    )

    expect(page.items).toHaveLength(1)
    expect(requests[requests.length - 1].url).toContain('search=destajo')
  })

  it('asks for the unified diff of the comparison', async () => {
    const client = new GitHubApiClient()
    const comparison = await client.compare(
      { githubUrl: base, githubToken: 'gh-token' },
      { repoFullName: 'jlozanoDev/destajo', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(comparison).toContain('diff --git')
    expect(requests[requests.length - 1].headers.accept).toBe('application/vnd.github.v3.diff')
  })

  it('refuses to send the GitHub token without a token and over plain HTTP', async () => {
    const client = new GitHubApiClient()

    await expect(client.user({ githubUrl: base })).rejects.toThrow(/token de GitHub/)
    await expect(
      client.user({ githubUrl: 'http://github.example.com', githubToken: 'gh-token' })
    ).rejects.toThrow(/HTTPS/)
  })
})
