const { normalizeGitLabBaseUrl } = require('../../domain/entities/config');
const { requireGitLabSelection } = require('../../domain/entities/git-provider');

/**
 * @typedef {import('../../application/ports/provider-client').GitLabClient} GitLabClient
 */

// GitLab filtra en el servidor con `search`; se pide una sola pagina de 100 y
// se avisa cuando viene llena para que el usuario concrete el texto.
const GITLAB_PAGE_SIZE = 100;

/**
 * Talks to the REST API of a GitLab instance.
 *
 * The token only travels to the configured host and redirects are rejected so
 * it can never be forwarded to another server.
 */
class GitLabApiClient {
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
   * @returns {Promise<any>}
   */
  async request(config, endpoint) {
    const base = normalizeGitLabBaseUrl(config && config.gitlabUrl);
    const token = String((config && config.gitlabToken) || '').trim();
    if (!base) throw new Error('Falta la URL de GitLab');
    if (!token) throw new Error('Falta el token de GitLab');

    let response;
    try {
      response = await this.fetchImpl(`${base}/api/v4${endpoint}`, {
        headers: {
          'PRIVATE-TOKEN': token,
          Accept: 'application/json',
        },
        redirect: 'error',
      });
    } catch (err) {
      // Un redirect rechazado o un fallo de TLS/red llegan aqui: no se revela el token.
      throw new Error('No se pudo conectar con GitLab; revisa la URL y la conexion');
    }
    if (!response.ok) {
      const error = Object.assign(
        new Error(
          `GitLab respondio ${response.status}. Comprueba la URL, el token y los permisos.`
        ),
        { status: response.status }
      );
      throw error;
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
      per_page: String(GITLAB_PAGE_SIZE),
      page: '1',
    });
    const term = String(search || '').trim();
    if (term) params.set('search', term);

    const batch = await this.request(config, `${endpoint}?${params.toString()}`);
    if (!Array.isArray(batch)) throw new Error('GitLab devolvio una respuesta no valida');
    return { items: batch, truncated: batch.length >= GITLAB_PAGE_SIZE };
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
    const { projectId, sourceBranch, targetBranch } = requireGitLabSelection(selection);
    const params = new URLSearchParams({
      from: targetBranch,
      to: sourceBranch,
    });
    const comparison = await this.request(
      config,
      `/projects/${encodeURIComponent(projectId)}/repository/compare?${params.toString()}`
    );
    if (comparison.compare_timeout) {
      throw new Error('GitLab no pudo completar la comparacion entre las ramas');
    }
    if (comparison.overflow) {
      throw new Error(
        'El diff entre las ramas es demasiado grande para GitLab; reduce el rango de commits'
      );
    }
    if (
      (comparison.diffs || []).some(
        (/** @type {any} */ file) => file.too_large || file.collapsed
      )
    ) {
      throw new Error('GitLab no devolvio el diff completo de todos los archivos');
    }
    return comparison;
  }
}

module.exports = { GitLabApiClient };
