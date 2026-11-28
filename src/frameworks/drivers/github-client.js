const { normalizeGitHubBaseUrl } = require('../../domain/entities/config');
const { requireGitHubSelection } = require('../../domain/entities/git-provider');

/**
 * @typedef {import('../../application/ports/provider-client').GitHubClient} GitHubClient
 */

const GITHUB_PAGE_SIZE = 100;
const MAX_DIFF_SIZE = 1024 * 1024;

/**
 * Talks to the REST API of GitHub or of a GitHub Enterprise instance.
 *
 * The token only travels to the configured host and redirects are rejected so
 * it can never be forwarded to another server.
 */
class GitHubApiClient {
  /**
   * @param {Object} [dependencies]
   * @param {typeof fetch} [dependencies.fetchImpl]
   */
  constructor({ fetchImpl } = {}) {
    this.fetchImpl = fetchImpl || ((...args) => globalThis.fetch(...args));
  }

  /**
   * @param {any} config
   * @param {string} endpoint
   * @param {{ accept?: string, rawText?: boolean }} [options]
   * @returns {Promise<any>}
   */
  async request(config, endpoint, options = {}) {
    const base = normalizeGitHubBaseUrl(config && config.githubUrl);
    const token = String((config && config.githubToken) || '').trim();
    if (!base) throw new Error('Falta la URL de GitHub');
    if (!token) throw new Error('Falta el token de GitHub');

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: options.accept || 'application/vnd.github+json',
      'User-Agent': 'desTajo',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    let response;
    try {
      response = await this.fetchImpl(`${base}${endpoint}`, {
        headers,
        redirect: 'error',
      });
    } catch (err) {
      throw new Error('No se pudo conectar con GitHub; revisa la URL y la conexion');
    }
    if (!response.ok) {
      const error = Object.assign(
        new Error(
          `GitHub respondio ${response.status}. Comprueba la URL, el token y los permisos.`
        ),
        { status: response.status }
      );
      throw error;
    }
    if (options.rawText) {
      return response.text();
    }
    return response.json();
  }

  /**
   * @param {any} config
   * @param {string} endpoint
   * @param {string} search
   * @returns {Promise<{ items: any[], truncated: boolean }>}
   */
  async searchPage(config, endpoint, search) {
    const params = new URLSearchParams({
      per_page: String(GITHUB_PAGE_SIZE),
      page: '1',
    });
    const term = String(search || '').trim();
    if (term) params.set('search', term);

    const separator = endpoint.includes('?') ? '&' : '?';
    const batch = await this.request(config, `${endpoint}${separator}${params.toString()}`);
    if (!Array.isArray(batch)) {
      if (batch && Array.isArray(batch.items)) {
        return { items: batch.items, truncated: batch.items.length >= GITHUB_PAGE_SIZE };
      }
      throw new Error('GitHub devolvio una respuesta no valida');
    }
    return { items: batch, truncated: batch.length >= GITHUB_PAGE_SIZE };
  }

  /**
   * @param {any} config
   * @returns {Promise<any>}
   */
  async user(config) {
    return this.request(config, '/user');
  }

  /**
   * @param {any} config
   * @param {any} selection
   * @returns {Promise<any>}
   */
  async compare(config, selection) {
    const { owner, repo, sourceBranch, targetBranch } = requireGitHubSelection(selection);
    const endpoint = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/compare/${encodeURIComponent(targetBranch)}...${encodeURIComponent(sourceBranch)}`;
    let result;
    try {
      result = await this.request(config, endpoint, {
        accept: 'application/vnd.github.v3.diff',
        rawText: true,
      });
    } catch (err) {
      const status = errorStatus(err);
      if (status && status !== 406) throw err;
      result = await this.request(config, endpoint);
    }
    if (typeof result === 'string') {
      const diffText = result.trim();
      // An empty diff is valid: it is rendered as "no differences".
      if (!diffText) return result;
      if (Buffer.byteLength(diffText, 'utf8') > MAX_DIFF_SIZE) {
        throw new Error(
          'El diff entre las ramas es demasiado grande para GitHub; reduce el rango de commits'
        );
      }
      if (diffText.includes('... (truncated)') || diffText.includes('(truncated)')) {
        throw new Error('GitHub no devolvio el diff completo de todos los archivos');
      }
    }
    return result;
  }
}

/**
 * Reads the HTTP status carried by an error raised by the client.
 * @param {unknown} error
 * @returns {number}
 */
function errorStatus(error) {
  if (error && typeof error === 'object' && 'status' in error) {
    const status = (/** @type {{ status?: unknown }} */ (error)).status;
    return typeof status === 'number' ? status : 0;
  }
  return 0;
}

module.exports = { GitHubApiClient };