import { describe, expect, it } from 'vitest'
import providerModule from '../../src/domain/entities/git-provider.js'

const {
  escapeMarkdownTitle,
  formatGitHubDiff,
  formatGitLabDiff,
  mapGitHubBranches,
  mapGitHubRepos,
  mapGitLabBranches,
  mapGitLabProjects,
  requireGitHubSelection,
  requireGitLabSelection,
} = providerModule

describe('git provider mapping', () => {
  it('maps GitLab projects', () => {
    const projects = mapGitLabProjects([
      { id: 7, name: 'app', path_with_namespace: 'team/app', web_url: 'https://gitlab/team/app' },
      { id: 8, name: 'api' },
    ])

    expect(projects[0]).toEqual({
      id: 7,
      name: 'app',
      pathWithNamespace: 'team/app',
      webUrl: 'https://gitlab/team/app',
    })
    expect(projects[1].pathWithNamespace).toBe('api')
  })

  it('maps GitLab branches and drops the ones without a name', () => {
    expect(mapGitLabBranches([{ name: 'main' }, {}, { name: '' }])).toEqual([{ name: 'main' }])
  })

  it('maps GitHub repositories', () => {
    const repos = mapGitHubRepos([
      {
        id: 1,
        name: 'destajo',
        full_name: 'jlozanoDev/destajo',
        owner: { login: 'jlozanoDev' },
        default_branch: 'main',
        html_url: 'https://github/jlozanoDev/destajo',
      },
      { id: 2, name: 'chaty' },
    ])

    expect(repos[0]).toEqual({
      id: 1,
      name: 'destajo',
      fullName: 'jlozanoDev/destajo',
      owner: 'jlozanoDev',
      defaultBranch: 'main',
      htmlUrl: 'https://github/jlozanoDev/destajo',
    })
    expect(repos[1].fullName).toBe('chaty')
    expect(repos[1].owner).toBe('')
    expect(repos[1].defaultBranch).toBe('main')
  })

  it('filters the GitHub branches by the searched term', () => {
    const branches = [
      { name: 'feature/login' },
      { name: 'main' },
      { name: 'feature/logout' },
    ]

    expect(mapGitHubBranches(branches, 'feature/log')).toEqual([
      { name: 'feature/login' },
      { name: 'feature/logout' },
    ])
    expect(mapGitHubBranches(branches, '')).toHaveLength(3)
  })
})

describe('git provider selection', () => {
  it('requires the project and both branches for GitLab', () => {
    expect(() => requireGitLabSelection({ projectId: '1' })).toThrow(/ramas/)
    expect(requireGitLabSelection({ projectId: ' 1 ', sourceBranch: 'a', targetBranch: 'b' })).toEqual({
      projectId: '1',
      sourceBranch: 'a',
      targetBranch: 'b',
    })
  })

  it('requires an owner/repo repository and both branches for GitHub', () => {
    expect(() => requireGitHubSelection({ repo: 'destajo' })).toThrow(/ramas/)
    expect(() =>
      requireGitHubSelection({ repo: 'destajo', sourceBranch: 'a', targetBranch: 'b' })
    ).toThrow(/owner\/repo/)
    expect(() =>
      requireGitHubSelection({ repo: 'owner/repo', sourceBranch: 'a' })
    ).toThrow(/ramas/)
    expect(
      requireGitHubSelection({ repoFullName: 'owner/repo', sourceBranch: 'a', targetBranch: 'b' })
    ).toEqual({
      owner: 'owner',
      repo: 'repo',
      repoFullName: 'owner/repo',
      sourceBranch: 'a',
      targetBranch: 'b',
    })
  })
})

describe('git provider diff rendering', () => {
  it('escapes the characters that would break the heading', () => {
    expect(escapeMarkdownTitle('a*b_c')).toBe('a\\*b\\_c')
    expect(escapeMarkdownTitle('one\ntwo')).toBe('one two')
  })

  it('renders the GitLab comparison inside a fenced block', () => {
    const markdown = formatGitLabDiff(
      {
        diffs: [
          {
            old_path: 'a.js',
            new_path: 'a.js',
            diff: '@@ -1 +1 @@\n-old\n+new',
          },
        ],
      },
      { projectName: 'team/app', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(markdown).toContain('## Diff de MR — team/app · feature → main')
    expect(markdown).toContain('```diff')
    expect(markdown).toContain('+new')
  })

  it('reports an empty GitLab comparison', () => {
    const markdown = formatGitLabDiff({ diffs: [] }, {
      projectId: '1',
      sourceBranch: 'feature',
      targetBranch: 'main',
    })

    expect(markdown).toContain('No hay diferencias entre las ramas seleccionadas.')
  })

  it('renders the GitHub comparison from a unified diff', () => {
    const markdown = formatGitHubDiff(
      'diff --git a/a.js b/a.js\n-old\n+new',
      { repoFullName: 'owner/repo', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(markdown).toContain('## Diff de PR — owner/repo · feature → main')
    expect(markdown).toContain('diff --git a/a.js b/a.js')
  })

  it('renders the GitHub comparison from the JSON fallback', () => {
    const markdown = formatGitHubDiff(
      { files: [{ filename: 'a.js', patch: '@@ -1 +1 @@\n-old\n+new' }] },
      { repoFullName: 'owner/repo', sourceBranch: 'feature', targetBranch: 'main' }
    )

    expect(markdown).toContain('diff --git a/a.js b/a.js')
  })

  it('reports an empty GitHub comparison', () => {
    const markdown = formatGitHubDiff('', {
      repoFullName: 'owner/repo',
      sourceBranch: 'feature',
      targetBranch: 'main',
    })

    expect(markdown).toContain('No hay diferencias entre las ramas seleccionadas.')
  })

  it('uses a longer fence when the diff contains backticks', () => {
    const markdown = formatGitHubDiff('```js\nconst a = 1\n```', {
      repoFullName: 'owner/repo',
      sourceBranch: 'feature',
      targetBranch: 'main',
    })

    expect(markdown).toContain('````diff')
  })
})
