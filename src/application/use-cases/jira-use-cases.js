const { normalizeBaseUrl } = require('../../domain/entities/config');
const { adfToText } = require('../../domain/entities/adf-mentions');
const { formatDateTime } = require('../../domain/entities/datetime');
const {
  COPY_TAB_FIELDS,
  SEARCH_RESULT_FIELDS,
  SEARCH_RESULT_LIMIT,
  escapeJqlText,
  parseIssueKey,
  searchResult,
} = require('../../domain/entities/issue');

/**
 * @typedef {import('../ports/jira-client').JiraClient} JiraClient
 * @typedef {import('../services/issue-copy-cache').IssueCopyCache} IssueCopyCache
 * @typedef {import('../services/issue-context').IssueContext} IssueContext
 */

/**
 * Reads the status carried by an error raised by the client.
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

/**
 * Checks the Jira credentials: the current user is read through API v3, with
 * the API v2 fallback built into the client.
 */
class GetJiraUser {
  /**
   * @param {JiraClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @returns {Promise<{ displayName: string, accountId: string }>}
   */
  async execute(config) {
    const me = await this.client.myself(config);
    if (!me) throw new Error('No se pudo obtener el usuario actual');
    return { displayName: me.displayName, accountId: me.accountId };
  }
}

/**
 * Reads the mention notifications of the current user, falling back to the
 * comment mention scan when Jira does not expose the feed.
 */
class GetNotifications {
  /**
   * @param {JiraClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @returns {Promise<{ notifications: any[] }>}
   */
  async execute(config) {
    return { notifications: await this.client.notifications(config) };
  }
}

/**
 * Searches issues for the copy modal: a complete issue key opens the issue
 * directly (one request, avoiding the 400 of a nonexistent key in JQL) and
 * any other text searches through JQL.
 */
class SearchIssues {
  /**
   * @param {JiraClient} client
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {any} config
   * @param {string | null | undefined} query
   * @returns {Promise<{ results: import('../../shared/contracts/ipc').IssueSearchResult[], error?: string }>}
   */
  async execute(config, query) {
    const text = String(query || '').trim();
    if (!text) throw new Error('Escribe una clave de tarea o una descripcion');
    const baseUrl = normalizeBaseUrl(config.baseUrl);
    const issueKey = parseIssueKey(text);

    // Una clave completa abre la tarea directamente (una sola peticion) y evita
    // el 400 que devuelve JQL cuando la clave no existe. Se prueban v3 y v2
    // porque Jira Server/Data Center solo expone v2.
    if (issueKey) {
      for (const version of ['3', '2']) {
        try {
          const issue = await this.client.request(
            config,
            `/rest/api/${version}/issue/${issueKey}?fields=${SEARCH_RESULT_FIELDS.join(',')}`
          );
          return { results: [searchResult(issue, baseUrl)] };
        } catch (err) {
          if (errorStatus(err) !== 404) throw err;
        }
      }
    }

    // `text` cubre resumen, descripcion, entorno y comentarios de la tarea.
    const jql = `text ~ "${escapeJqlText(text)}" ORDER BY updated DESC`;
    const search = await this.client.searchIssues(
      config,
      jql,
      SEARCH_RESULT_FIELDS,
      SEARCH_RESULT_LIMIT
    );
    const results = (search.issues || []).map((/** @type {any} */ issue) =>
      searchResult(issue, baseUrl)
    );

    return {
      results,
      error:
        issueKey && !results.length
          ? `La tarea ${issueKey} no existe; se busca por texto.`
          : undefined,
    };
  }
}

/**
 * Reads the raw copy payload through the shared single-entry cache and
 * remembers the issue as the last one touched by the copy flow.
 */
class GetCachedIssueCopyRaw {
  /**
   * @param {Object} dependencies
   * @param {IssueCopyCache} dependencies.cache
   * @param {IssueContext} dependencies.issueContext
   */
  constructor({ cache, issueContext }) {
    this.cache = cache;
    this.issueContext = issueContext;
  }

  /**
   * @param {any} config
   * @param {string | null | undefined} issueKey
   * @returns {Promise<any>}
   */
  async execute(config, issueKey) {
    this.issueContext.remember(issueKey);
    return this.cache.get(config, issueKey);
  }
}

/**
 * Builds the copy preview of an issue from the cached raw payload.
 */
class GetIssueCopyData {
  /**
   * @param {GetCachedIssueCopyRaw} cachedRaw
   */
  constructor(cachedRaw) {
    this.cachedRaw = cachedRaw;
  }

  /**
   * @param {any} config
   * @param {string | null | undefined} issueKey
   * @returns {Promise<{ issue: any, sections: any[], comments: any[], attachments: any[] }>}
   */
  async execute(config, issueKey) {
    const raw = await this.cachedRaw.execute(config, issueKey);
    return copyDataPreview(raw);
  }
}

/**
 * Collapses the whitespace of a value and caps it for the preview.
 * @param {any} value
 * @returns {string}
 */
function previewText(value) {
  if (value === null || value === undefined || value === '') return '';
  const text = typeof value === 'string' ? value : adfToText(value);
  return text.replace(/\s+/g, ' ').trim().slice(0, 160);
}

/**
 * Renders the raw copy payload as the preview the copy modal displays.
 * @param {any} raw
 * @returns {{ issue: any, sections: any[], comments: any[], attachments: any[] }}
 */
function copyDataPreview(raw) {
  return {
    issue: raw.issue,
    sections: COPY_TAB_FIELDS.map((tab) => {
      const value = raw.values[tab.id];
      return {
        id: tab.id,
        label: tab.label,
        kind: tab.kind,
        empty: value === null || value === undefined || value === '',
        preview:
          tab.kind === 'datetime' ? formatDateTime(value) : previewText(value),
      };
    }),
    comments: raw.comments.map((/** @type {any} */ comment) => ({
      id: String(comment.id),
      author: (comment.author && comment.author.displayName) || '',
      created: comment.created || '',
      preview: previewText(comment.body),
    })),
    attachments: raw.attachments.map((/** @type {any} */ item) => ({
      filename: item.filename,
      size: item.size,
    })),
  };
}

module.exports = {
  GetCachedIssueCopyRaw,
  GetIssueCopyData,
  GetJiraUser,
  GetNotifications,
  SearchIssues,
  copyDataPreview,
  previewText,
};
