/**
 * Remembers the last issue opened in the copy flow so the capture window can
 * suggest it as a related issue.
 */
class IssueContext {
  constructor() {
    /** @type {string} */
    this.issueKey = '';
  }

  /**
   * @param {string | null | undefined} issueKey
   * @returns {void}
   */
  remember(issueKey) {
    const key = String(issueKey || '').trim().toUpperCase();
    if (/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) this.issueKey = key;
  }

  /**
   * @returns {string}
   */
  current() {
    return this.issueKey;
  }
}

module.exports = { IssueContext };
