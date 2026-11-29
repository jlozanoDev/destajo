import { describe, expect, it } from 'vitest'
import useCases from '../../src/application/use-cases/provider-use-cases.js'

const {
  CompareGitHubBranches,
  CompareGitLabBranches,
  ListGitHubBranches,
  ListGitHubRepos,
  ListGitLabBranches,
  ListGitLabProjects,
  TestGitHubConnection,
  TestGitLabConnection,
} = useCases

/**
 * @returns {any} a provider client double
 */
function createClient(overrides = {}) {
  return {
    calls: [],
    userPayload: { name: 'Ada Lovelace' },
    page: { items: [], truncated: false },
    comparison: {},
    async request(config, endpoint) {
      this.calls.push(endpoint)
      return this.userPayload
    },
    async searchPage(config, endpoint, search) {
      this.calls.push(`${endpoint}?search=${search}`)
      return this.page
    },
    async user() {
      return this.userPayload
    },
    async compare() {
      return this.comparison
    },
    ...overrides,
  }
}

describe('provider connection tests', () => {
  it('returns the display name of the GitLab user', async () => {
    const client = createClient({ userPayload: { name: 'Ada Lovelace' } })
    await expect(new TestGitLabConnection(client).execute({})).resolves.toEqual({
      displayName: 'Ada Lovelace',
    })
  })

  it('falls back to the username and then to a generic name', async () => {
    const client = createClient({ userPayload: { username: 'ada' } })
    await expect(new TestGitLabConnection(client).execute({})).resolves.toEqual({
      displayName: 'ada',
    })

    const empty = createClient({ userPayload: {} })
    await expect(new TestGitLabConnection(empty).execute({})).resolves.toEqual({
      displayName: 'usuario',
    })
  })

  it('returns the display name of the GitHub user', async () => {
    const client = createClient({ userPayload: { login: 'ada' } })
    await expect(new TestGitHubConnection(client).execute({})).resolves.toEqual({
      displayName: 'ada',
    })
  })
})

describe('provider listings', () => {
  it('lists the GitLab projects and reports a full page', async () => {
    const client = createClient({
      page: {
        items: [{ id: 1, name: 'app', path_with_namespace: 'team/app' }],
        truncated: true,
      },
    })

    const result = await new ListGitLabProjects(client).execute({}, 'app')

    expect(result.truncated).toBe(true)
    expect(result.projects[0].pathWithNamespace).toBe('team/app')
    expect(client.calls[0]).toContain('search=app')
  })

  it('requires a project before listing the GitLab branches', async () => {
    const client = createClient()
    await expect(new ListGitLabBranches(client).execute({}, '', '')).rejects.toThrow(
      /proyecto de GitLab/
    )
  })

  it('lists the GitLab branches of a project', async () => {
    const client = createClient({ page: { items: [{ name: 'main' }], truncated: false } })

    const result = await new ListGitLabBranches(client).execute({}, '7', 'main')

    expect(result.branches).toEqual([{ name: 'main' }])
    expect(client.calls[0]).toContain('/projects/7/repository/branches')
  })

  it('lists the GitHub repositories', async () => {
    const client = createClient({
      page: {
        items: [{ id: 1, name: 'destajo', full_name: 'jlozanoDev/destajo' }],
        truncated: false,
      },
    })

    const result = await new ListGitHubRepos(client).execute({}, 'destajo')

    expect(result.repos[0].fullName).toBe('jlozanoDev/destajo')
  })

  it('requires an owner/repo repository before listing the GitHub branches', async () => {
    const client = createClient()
    await expect(new ListGitHubBranches(client).execute({}, 'destajo', '')).rejects.toThrow(
      /owner\/repo/
    )
  })

  it('lists the GitHub branches of a repository', async () => {
    const client = createClient({
      page: { items: [{ name: 'main' }, { name: 'feature' }], truncated: false },
    })

    const result = await new ListGitHubBranches(client).execute({}, 'owner/repo', 'feat')

    expect(result.branches).toEqual([{ name: 'feature' }])
    expect(client.calls[0]).toContain('/repos/owner/repo/branches')
  })
})

describe('provider comparisons', () => {
  it('renders the GitLab comparison as Markdown', async () => {
    const client = createClient({
      comparison: { diffs: [{ old_path: 'a.js', new_path: 'a.js', diff: '+new' }] },
    })

    const markdown = await new CompareGitLabBranches(client).execute(
      {},
      { projectId: '1', projectName: 'team/app', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(markdown).toContain('## Diff de MR — team/app · feature → main')
  })

  it('renders the GitHub comparison as Markdown', async () => {
    const client = createClient({ comparison: 'diff --git a/a.js b/a.js' })

    const markdown = await new CompareGitHubBranches(client).execute(
      {},
      { repoFullName: 'owner/repo', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(markdown).toContain('## Diff de PR — owner/repo · feature → main')
  })
})
