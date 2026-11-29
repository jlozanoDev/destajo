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

/**
 * Escapes a free-text value so it can be embedded in a JQL string literal.
 * @param {string} text
 * @returns {string}
 */
function escapeJqlText(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Fields requested for every search result rendered in the copy modal.
 * @type {string[]}
 */
const SEARCH_RESULT_FIELDS = ['summary', 'status', 'issuetype', 'updated'];

/** Maximum number of issues returned by a text search of the copy modal. */
const SEARCH_RESULT_LIMIT = 20;

/**
 * Tabs of the copy flow, verified against the real instance through
 * /rest/api/3/field. "Gestion" does not exist as a field and was omitted at
 * the user's request.
 * @type {Array<{ id: string, label: string, kind: 'datetime' | 'adf' }>}
 */
const COPY_TAB_FIELDS = [
  { id: 'customfield_10090', label: 'Entrada', kind: 'datetime' },
  { id: 'customfield_10218', label: 'PreAnálisis', kind: 'adf' },
  { id: 'customfield_10253', label: 'Contexto', kind: 'adf' },
  { id: 'customfield_10250', label: 'Análisis Funcional', kind: 'adf' },
  { id: 'customfield_10450', label: 'Casos de Prueba', kind: 'adf' },
  { id: 'customfield_10448', label: 'Desglose Funcional', kind: 'adf' },
  { id: 'customfield_10251', label: 'Análisis Técnico', kind: 'adf' },
  { id: 'customfield_10481', label: 'QA', kind: 'adf' },
];

module.exports = {
  COPY_TAB_FIELDS,
  ISSUE_KEY_PATTERN,
  SEARCH_RESULT_FIELDS,
  SEARCH_RESULT_LIMIT,
  escapeJqlText,
  issueKeyFromText,
  parseIssueKey,
  searchResult,
};
