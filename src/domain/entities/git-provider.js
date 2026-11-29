/**
 * Git provider rules.
 *
 * Pure functions only: no network, filesystem or Electron imports. They map
 * the payloads of GitLab and GitHub to the shapes consumed by the renderer and
 * render the branch comparison as Markdown.
 */

/**
 * @typedef {import('../../shared/contracts/ipc').GitHubBranch} GitHubBranch
 * @typedef {import('../../shared/contracts/ipc').GitHubRepository} GitHubRepository
 * @typedef {import('../../shared/contracts/ipc').GitLabBranch} GitLabBranch
 * @typedef {import('../../shared/contracts/ipc').GitLabProject} GitLabProject
 */

/**
 * Escapes the characters that would break a Markdown heading.
 * @param {unknown} value
 * @returns {string}
 */
function escapeMarkdownTitle(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').replace(/[\\`*_{}\[\]()#+.!|>]/g, '\\$&');
}

/**
 * Builds the fence that wraps a diff so its own backticks cannot break it.
 * @param {string} text
 * @returns {string}
 */
function diffFence(text) {
  const backtickRuns = text.match(/`+/g) || [];
  return '`'.repeat(Math.max(3, ...backtickRuns.map((run) => run.length + 1)));
}

/**
 * @param {any[]} items
 * @returns {GitLabProject[]}
 */
function mapGitLabProjects(items) {
  return (Array.isArray(items) ? items : []).map((project) => ({
    id: project.id,
    name: project.name || '',
    pathWithNamespace: project.path_with_namespace || project.name || '',
    webUrl: project.web_url || '',
  }));
}

/**
 * @param {any[]} items
 * @returns {GitLabBranch[]}
 */
function mapGitLabBranches(items) {
  return (Array.isArray(items) ? items : [])
    .map((branch) => ({ name: branch.name || '' }))
    .filter((branch) => branch.name);
}

/**
 * @param {any[]} items
 * @returns {GitHubRepository[]}
 */
function mapGitHubRepos(items) {
  return (Array.isArray(items) ? items : []).map((repo) => ({
    id: repo.id,
    name: repo.name || '',
    fullName: repo.full_name || repo.name || '',
    owner: (repo.owner && repo.owner.login) || (repo.full_name ? repo.full_name.split('/')[0] : ''),
    defaultBranch: repo.default_branch || 'main',
    htmlUrl: repo.html_url || '',
  }));
}

/**
 * @param {any[]} items
 * @param {string} [search]
 * @returns {GitHubBranch[]}
 */
function mapGitHubBranches(items, search) {
  const term = String(search || '').trim().toLowerCase();
  const filtered = term
    ? (Array.isArray(items) ? items : []).filter((branch) =>
        String(branch.name || '').toLowerCase().includes(term)
      )
    : Array.isArray(items)
      ? items
      : [];
  return filtered.map((branch) => ({ name: branch.name || '' })).filter((branch) => branch.name);
}

/**
 * Validates the GitLab selection of the copy flow.
 * @param {any} selection
 * @returns {{ projectId: string, sourceBranch: string, targetBranch: string }}
 */
function requireGitLabSelection(selection) {
  const projectId = String((selection && selection.projectId) || '').trim();
  const sourceBranch = String((selection && selection.sourceBranch) || '').trim();
  const targetBranch = String((selection && selection.targetBranch) || '').trim();
  if (!projectId || !sourceBranch || !targetBranch) {
    throw new Error('Selecciona el proyecto y las ramas de origen y destino');
  }
  return { projectId, sourceBranch, targetBranch };
}

/**
 * Validates the GitHub selection of the copy flow.
 * @param {any} selection
 * @returns {{ owner: string, repo: string, repoFullName: string, sourceBranch: string, targetBranch: string }}
 */
function requireGitHubSelection(selection) {
  const repoFullName = String(
    (selection && (selection.repoFullName || selection.repo)) || ''
  ).trim();
  const sourceBranch = String((selection && selection.sourceBranch) || '').trim();
  const targetBranch = String((selection && selection.targetBranch) || '').trim();
  if (!repoFullName || !sourceBranch || !targetBranch) {
    throw new Error('Selecciona el repositorio y las ramas de origen y destino');
  }
  const [owner, repo] = repoFullName.split('/');
  if (!owner || !repo) {
    throw new Error('El repositorio de GitHub debe tener el formato owner/repo');
  }
  return { owner, repo, repoFullName, sourceBranch, targetBranch };
}

/**
 * Renders the comparison of two GitLab branches as Markdown.
 * @param {any} comparison
 * @param {any} selection
 * @returns {string}
 */
function formatGitLabDiff(comparison, selection) {
  const projectName = escapeMarkdownTitle(
    (selection && selection.projectName) || (selection && selection.projectId)
  );
  const sourceBranch = escapeMarkdownTitle(selection && selection.sourceBranch);
  const targetBranch = escapeMarkdownTitle(selection && selection.targetBranch);
  const title = `## Diff de MR — ${projectName} · ${sourceBranch} → ${targetBranch}`;
  const files = Array.isArray(comparison && comparison.diffs) ? comparison.diffs : [];
  if (!files.length) {
    return [title, 'No hay diferencias entre las ramas seleccionadas.'].join('\n\n');
  }

  const diff = files
    .map((/** @type {any} */ file) => {
      const oldPath = file.old_path || file.new_path || '';
      const newPath = file.new_path || file.old_path || '';
      const content = String(file.diff || '');
      if (/^diff --git /m.test(content)) return content;
      return [
        `diff --git a/${oldPath} b/${newPath}`,
        `--- ${file.new_file ? '/dev/null' : `a/${oldPath}`}`,
        `+++ ${file.deleted_file ? '/dev/null' : `b/${newPath}`}`,
        content,
      ].join('\n');
    })
    .join('\n');
  const fence = diffFence(diff);
  return [title, `${fence}diff\n${diff}\n${fence}`].join('\n\n');
}

/**
 * Renders the comparison of two GitHub branches as Markdown.
 * @param {any} comparison
 * @param {any} selection
 * @returns {string}
 */
function formatGitHubDiff(comparison, selection) {
  const repoName = escapeMarkdownTitle(
    (selection && selection.repoName) ||
      (selection && selection.repoFullName) ||
      (selection && selection.repo)
  );
  const sourceBranch = escapeMarkdownTitle(selection && selection.sourceBranch);
  const targetBranch = escapeMarkdownTitle(selection && selection.targetBranch);
  const title = `## Diff de PR — ${repoName} · ${sourceBranch} → ${targetBranch}`;

  let diffText = '';
  if (typeof comparison === 'string') {
    diffText = comparison.trim();
  } else if (comparison && Array.isArray(comparison.files)) {
    diffText = comparison.files
      .map((/** @type {any} */ file) => {
        const oldPath = file.previous_filename || file.filename || '';
        const newPath = file.filename || oldPath;
        const patch = String(file.patch || '');
        if (!patch) return '';
        if (/^diff --git /m.test(patch)) return patch;
        return [
          `diff --git a/${oldPath} b/${newPath}`,
          `--- ${file.status === 'added' ? '/dev/null' : `a/${oldPath}`}`,
          `+++ ${file.status === 'removed' ? '/dev/null' : `b/${newPath}`}`,
          patch,
        ].join('\n');
      })
      .filter(Boolean)
      .join('\n');
  }

  if (!diffText) {
    return [title, 'No hay diferencias entre las ramas seleccionadas.'].join('\n\n');
  }

  const fence = diffFence(diffText);
  return [title, `${fence}diff\n${diffText}\n${fence}`].join('\n\n');
}

module.exports = {
  diffFence,
  escapeMarkdownTitle,
  formatGitHubDiff,
  formatGitLabDiff,
  mapGitHubBranches,
  mapGitHubRepos,
  mapGitLabBranches,
  mapGitLabProjects,
  requireGitHubSelection,
  requireGitLabSelection,
};
