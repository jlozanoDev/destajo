/**
 * Jira issue key rules.
 *
 * @typedef {import('../../shared/contracts/ipc').IssueSearchResult} IssueSearchResult
 */

const ISSUE_KEY_PATTERN = /^([A-Za-z][A-Za-z0-9_]*)-(\d+)$/;

/**
 * Extracts a normalized issue key from free text.
 * @param {string | null | undefined} text
 * @returns {string}
 */
function parseIssueKey(text) {
  const match = String(text || '').trim().match(ISSUE_KEY_PATTERN);
  return match ? `${match[1].toUpperCase()}-${match[2]}` : '';
}

/**
 * Accepts both a plain key and a Jira browse URL.
 * @param {string | null | undefined} text
 * @returns {string}
 */
function issueKeyFromText(text) {
  const direct = parseIssueKey(text);
  if (direct) return direct;
  const match = String(text || '').match(/\/browse\/([A-Za-z][A-Za-z0-9_]*-\d+)/i);
  return match ? parseIssueKey(match[1]) : '';
}

/**
 * Maps a Jira issue payload to the shape consumed by the renderer.
 * @param {any} issue
 * @param {string} baseUrl
 * @returns {IssueSearchResult}
 */
function searchResult(issue, baseUrl) {
  const fields = (issue && issue.fields) || {};
  return {
    key: issue.key,
    summary: fields.summary || 'Sin titulo',
    status: (fields.status && fields.status.name) || '',
    issuetype: (fields.issuetype && fields.issuetype.name) || '',
    updated: fields.updated || null,
    webUrl: `${baseUrl}/browse/${issue.key}`,
  };
}

module.exports = { ISSUE_KEY_PATTERN, issueKeyFromText, parseIssueKey, searchResult };
