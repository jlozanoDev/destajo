const { normalizeBaseUrl } = require('../../domain/entities/config');
const { COPY_TAB_FIELDS } = require('../../domain/entities/issue');
const {
  mentionNotificationsForIssue,
  sortNotificationsNewestFirst,
} = require('../../domain/entities/notification');

/**
 * @typedef {import('../../application/ports/jira-client').JiraClient} JiraClient
 * @typedef {import('../../application/ports/jira-client').JiraRequestOptions} JiraRequestOptions
 */

/**
 * Builds the Authorization header of every Jira request: Cloud API tokens use
 * Basic auth (email + token) and Server/Data Center personal access tokens
 * use Bearer.
 * @param {any} config
 * @returns {string}
 */
function buildAuthHeader(config) {
  const email = (config.email || '').trim();
  const token = (config.apiToken || '').trim();
  if (email) {
    const basic = Buffer.from(`${email}:${token}`).toString('base64');
    return `Basic ${basic}`;
  }
  return `Bearer ${token}`;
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

/**
 * Runs an async mapper over the items with a bounded number of concurrent
 * workers, preserving the input order in the results.
 * @template T
 * @template R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R>} fn
 * @returns {Promise<R[]>}
 */
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  }

  const size = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: size }, worker));
  return results;
}

/**
 * Talks to the REST API of Jira Cloud or Jira Server/Data Center.
 *
 * The token only travels to the configured host. Rate limiting (429) is
 * retried using `Retry-After` capped at 30 seconds, two retries by default.
 */
class JiraApiClient {
  /**
   * @param {Object} [dependencies]
   * @param {typeof fetch} [dependencies.fetchImpl]
   */
  constructor({ fetchImpl } = {}) {
    this.fetchImpl = fetchImpl || ((...args) => globalThis.fetch(...args));
  }

  /**
   * Raw JSON request against the configured Jira instance.
   * @param {any} config
   * @param {string} endpoint
   * @param {JiraRequestOptions} [options]
   * @returns {Promise<any>}
   */
  async request(config, endpoint, options = {}) {
    const base = normalizeBaseUrl(config.baseUrl);
    if (!base) throw new Error('Falta la URL de Jira');
    if (!config.apiToken) throw new Error('Falta el API token');

    const url = `${base}${endpoint}`;
    /** @type {Record<string, string>} */
    const headers = {
      Authorization: buildAuthHeader(config),
      Accept: 'application/json',
    };
    if (options.body) headers['Content-Type'] = 'application/json';

    const maxAttempts = options.retries === undefined ? 2 : options.retries;
    let response;
    for (let attempt = 0; attempt <= maxAttempts; attempt++) {
      response = await this.fetchImpl(url, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      if (response.status !== 429 || attempt === maxAttempts) break;

      const retryAfter = Number(response.headers.get('retry-after')) || 2;
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(retryAfter, 30) * 1000)
      );
    }

    const finalResponse = /** @type {Response} */ (response);
    if (!finalResponse.ok) {
      const body = await finalResponse.text();
      let detail = body;
      try {
        const json = JSON.parse(body);
        detail =
          json.errorMessages?.join(', ') ||
          json.message ||
          json.detail ||
          body;
      } catch (e) {
        /* la respuesta no era JSON, se usa el cuerpo tal cual */
      }
      throw Object.assign(
        new Error(
          `Jira respondio ${finalResponse.status}: ${String(detail).slice(0, 300)}`
        ),
        { status: finalResponse.status }
      );
    }

    return finalResponse.json();
  }

  /**
   * Current user through API v3, falling back to v2 (Jira Server/Data Center).
   * Returns null when both endpoints fail.
   * @param {any} config
   * @returns {Promise<any | null>}
   */
  async myself(config) {
    for (const endpoint of ['/rest/api/3/myself', '/rest/api/2/myself']) {
      try {
        return await this.request(config, endpoint);
      } catch (err) {
        /* probar el siguiente endpoint */
      }
    }
    return null;
  }

  /**
   * JQL search: POST v3, falling back to GET v2 on 404/410.
   * @param {any} config
   * @param {string} jql
   * @param {string[]} fields
   * @param {number} [maxResults]
   * @returns {Promise<any>}
   */
  async searchIssues(config, jql, fields, maxResults = 100) {
    try {
      return await this.request(config, '/rest/api/3/search/jql', {
        method: 'POST',
        body: {
          jql,
          maxResults,
          fields,
        },
      });
    } catch (err) {
      if (errorStatus(err) !== 404 && errorStatus(err) !== 410) throw err;

      const params = new URLSearchParams({
        jql,
        maxResults: String(maxResults),
        fields: fields.join(','),
      });
      return this.request(config, `/rest/api/2/search?${params.toString()}`);
    }
  }

  /**
   * Every comment of an issue through API v2, up to 10 pages of 100.
   * @param {any} config
   * @param {string} issueKey
   * @returns {Promise<any[]>}
   */
  async fetchAllComments(config, issueKey) {
    const comments = [];
    const maxResults = 100;
    let startAt = 0;

    for (let page = 0; page < 10; page++) {
      const data = await this.request(
        config,
        `/rest/api/2/issue/${issueKey}/comment?startAt=${startAt}&maxResults=${maxResults}`
      );
      const batch = data.comments || [];
      comments.push(...batch);

      const total = typeof data.total === 'number' ? data.total : comments.length;
      if (batch.length === 0 || comments.length >= total) break;
      startAt += batch.length;
    }

    return comments;
  }

  /**
   * The comment mention scan: JQL over recently updated commented issues,
   * retried with the account id when Jira rejects `currentUser()`, bounded to
   * 4 concurrent issues.
   * @param {any} config
   * @returns {Promise<import('../../domain/entities/notification').MentionNotification[]>}
   */
  async fetchMentions(config) {
    const baseUrl = normalizeBaseUrl(config.baseUrl);
    const me = await this.myself(config);
    if (!me) throw new Error('No se pudo obtener el usuario actual de Jira');

    const fields = [
      'summary',
      'status',
      'priority',
      'issuetype',
      'project',
      'reporter',
      'updated',
    ];
    const jql = 'comment ~ currentUser() AND updated >= -90d ORDER BY updated DESC';

    let search;
    try {
      search = await this.searchIssues(config, jql, fields);
    } catch (err) {
      if (errorStatus(err) !== 400 || !me.accountId) throw err;
      const fallbackJql = `comment ~ "${me.accountId}" AND updated >= -90d ORDER BY updated DESC`;
      search = await this.searchIssues(config, fallbackJql, fields);
    }
    const issues = search.issues || [];

    const perIssue = await mapLimit(issues, 4, async (issue) => {
      let list;
      try {
        list = await this.fetchAllComments(config, issue.key);
      } catch (err) {
        return [];
      }

      return mentionNotificationsForIssue(issue, list, me, baseUrl);
    });

    const flat = perIssue.flat();
    return sortNotificationsNewestFirst(flat);
  }

  /**
   * Mention notifications through the Jira notifications feed, falling back to
   * the comment mention scan when the feed is missing or has no mentions.
   * @param {any} config
   * @returns {Promise<any[]>}
   */
  async notifications(config) {
    try {
      const data = await this.request(
        config,
        '/rest/api/3/notifications?maxResults=100'
      );
      const items = data.notifications || data.values;
      if (Array.isArray(items)) {
        const mentions = items.filter((/** @type {any} */ item) =>
          /mention/i.test(item.reason || item.type || '')
        );
        if (mentions.length) return mentions;
      }
    } catch (err) {
      /* Jira no expone el feed de notificaciones, se usa el escaneo de menciones */
    }

    return this.fetchMentions(config);
  }

  /**
   * Every comment of an issue through API v3, up to 20 pages of 100.
   * @param {any} config
   * @param {string} issueKey
   * @returns {Promise<any[]>}
   */
  async fetchIssueComments(config, issueKey) {
    const comments = [];
    let startAt = 0;

    for (let page = 0; page < 20; page++) {
      const data = await this.request(
        config,
        `/rest/api/3/issue/${issueKey}/comment?startAt=${startAt}&maxResults=100`
      );
      const batch = data.comments || [];
      comments.push(...batch);

      const total = typeof data.total === 'number' ? data.total : comments.length;
      if (batch.length === 0 || comments.length >= total) break;
      startAt += batch.length;
    }

    return comments;
  }

  /**
   * Raw copy payload of an issue: summary, tab values, comments, attachments.
   * @param {any} config
   * @param {string | null | undefined} issueKey
   * @returns {Promise<any>}
   */
  async issuePayload(config, issueKey) {
    const key = String(issueKey || '').trim().toUpperCase();
    if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) throw new Error('Clave de tarea no valida');

    const fieldList = COPY_TAB_FIELDS.map((tab) => tab.id).join(',');
    const issue = await this.request(
      config,
      `/rest/api/3/issue/${key}?fields=summary,status,issuetype,attachment,${fieldList}`
    );
    const baseUrl = normalizeBaseUrl(config.baseUrl);
    const fields = issue.fields || {};
    const comments = await this.fetchIssueComments(config, key);

    return {
      issue: {
        key,
        summary: fields.summary || 'Sin titulo',
        url: `${baseUrl}/browse/${key}`,
      },
      values: Object.fromEntries(
        COPY_TAB_FIELDS.map((tab) => [tab.id, fields[tab.id] ?? null])
      ),
      comments,
      attachments: (fields.attachment || []).map((/** @type {any} */ item) => ({
        id: String(item.id),
        filename: item.filename || `adjunto-${item.id}`,
        size: item.size || 0,
        url: item.content || '',
      })),
      baseUrl,
    };
  }

  /**
   * Binary download of an attachment endpoint.
   * @param {any} config
   * @param {string} endpoint
   * @returns {Promise<Buffer>}
   */
  async fetchBytes(config, endpoint) {
    const base = normalizeBaseUrl(config.baseUrl);
    if (!base) throw new Error('Falta la URL de Jira');
    if (!config.apiToken) throw new Error('Falta el API token');

    const response = await this.fetchImpl(`${base}${endpoint}`, {
      headers: { Authorization: buildAuthHeader(config), Accept: '*/*' },
    });
    if (!response.ok) {
      throw new Error(`Jira respondio ${response.status} al descargar`);
    }
    return Buffer.from(await response.arrayBuffer());
  }
}

module.exports = { JiraApiClient, buildAuthHeader, mapLimit };
