/**
 * @typedef {import('../ports/jira-client').JiraClient} JiraClient
 */

/** @type {number} */
const TEN_MINUTES_MS = 10 * 60 * 1000;

/**
 * Single-entry cache of the raw issue payload. The copy modal and the copy
 * action share it, so the same issue is fetched once: both must agree on the
 * issue key, and the entry expires after ten minutes.
 */
class IssueCopyCache {
  /**
   * @param {JiraClient} client
   */
  constructor(client) {
    this.client = client;
    /** @type {{ key: string, at: number, raw: any }} */
    this.entry = { key: '', at: 0, raw: null };
  }

  /**
   * Returns the cached raw payload for the issue, fetching it when the cache
   * is empty, holds another key or has expired.
   * @param {any} config
   * @param {string | null | undefined} issueKey
   * @param {number} [now] injectable clock (epoch ms)
   * @returns {Promise<any>}
   */
  async get(config, issueKey, now = Date.now()) {
    const key = String(issueKey || '').trim().toUpperCase();
    const entry = this.entry;
    const fresh = entry.raw && entry.key === key && now - entry.at < TEN_MINUTES_MS;
    if (fresh) return entry.raw;

    const raw = await this.client.issuePayload(config, key);
    this.entry = { key, at: now, raw };
    return raw;
  }
}

module.exports = { IssueCopyCache };
