const {
  formatGitHubDiff,
  formatGitLabDiff,
  mapGitHubBranches,
  mapGitHubRepos,
  mapGitLabBranches,
  mapGitLabProjects,
} = require('../../domain/entities/git-provider');

/**
 * @typedef {import('../ports/provider-client').GitHubClient} GitHubClient
 * @typedef {import('../ports/provider-client').GitLabClient} GitLabClient
 */

/**
 * Checks the GitLab credentials against `/user`.
 */
class TestGitLabConnection {
  /**
   * @param {GitLabClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @returns {Promise<{ displayName: string }>}
   */
  async execute(config) {
    const user = await this.client.user(config);
    return { displayName: (user && (user.name || user.username)) || 'usuario' };
  }
}

/**
 * Checks the GitHub credentials against `/user`.
 */
class TestGitHubConnection {
  /**
   * @param {GitHubClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @returns {Promise<{ displayName: string }>}
   */
  async execute(config) {
    const user = await this.client.user(config);
    return { displayName: (user && (user.name || user.login)) || 'usuario' };
  }
}

/**
 * Lists the GitLab projects visible to the token.
 */
class ListGitLabProjects {
  /**
   * @param {GitLabClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {string} search
   * @returns {Promise<{ truncated: boolean, projects: import('../../shared/contracts/ipc').GitLabProject[] }>}
   */
  async execute(config, search) {
    const { items, truncated } = await this.client.searchPage(config, '/projects', search);
    return { truncated, projects: mapGitLabProjects(items) };
  }
}

/**
 * Lists the branches of a GitLab project.
 */
class ListGitLabBranches {
  /**
   * @param {GitLabClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {string} projectId
   * @param {string} search
   * @returns {Promise<{ truncated: boolean, branches: import('../../shared/contracts/ipc').GitLabBranch[] }>}
   */
  async execute(config, projectId, search) {
    const id = String(projectId || '').trim();
    if (!id) throw new Error('Selecciona un proyecto de GitLab');
    const { items, truncated } = await this.client.searchPage(
      config,
      `/projects/${encodeURIComponent(id)}/repository/branches`,
      search
    );
    return { truncated, branches: mapGitLabBranches(items) };
  }
}

/**
 * Lists the GitHub repositories visible to the token.
 */
class ListGitHubRepos {
  /**
   * @param {GitHubClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {string} search
   * @returns {Promise<{ truncated: boolean, repos: import('../../shared/contracts/ipc').GitHubRepository[] }>}
   */
  async execute(config, search) {
    const { items, truncated } = await this.client.searchPage(config, '/user/repos', search);
    return { truncated, repos: mapGitHubRepos(items) };
  }
}

/**
 * Lists the branches of a GitHub repository.
 */
class ListGitHubBranches {
  /**
   * @param {GitHubClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {string} repoFullName
   * @param {string} search
   * @returns {Promise<{ truncated: boolean, branches: import('../../shared/contracts/ipc').GitHubBranch[] }>}
   */
  async execute(config, repoFullName, search) {
    const fullName = String(repoFullName || '').trim();
    if (!fullName || !fullName.includes('/')) {
      throw new Error('Selecciona un repositorio de GitHub (owner/repo)');
    }
    const [owner, repo] = fullName.split('/');
    const { items, truncated } = await this.client.searchPage(
      config,
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches`,
      search
    );
    return { truncated, branches: mapGitHubBranches(items, search) };
  }
}

/**
 * Compares two GitLab branches and renders the diff as Markdown.
 */
class CompareGitLabBranches {
  /**
   * @param {GitLabClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {any} selection
   * @returns {Promise<string>}
   */
  async execute(config, selection) {
    const comparison = await this.client.compare(config, selection);
    return formatGitLabDiff(comparison, selection);
  }
}

/**
 * Compares two GitHub branches and renders the diff as Markdown.
 */
class CompareGitHubBranches {
  /**
   * @param {GitHubClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {any} selection
   * @returns {Promise<string>}
   */
  async execute(config, selection) {
    const comparison = await this.client.compare(config, selection);
    return formatGitHubDiff(comparison, selection);
  }
}

module.exports = {
  CompareGitHubBranches,
  CompareGitLabBranches,
  ListGitHubBranches,
  ListGitHubRepos,
  ListGitLabBranches,
  ListGitLabProjects,
  TestGitHubConnection,
  TestGitLabConnection,
};
