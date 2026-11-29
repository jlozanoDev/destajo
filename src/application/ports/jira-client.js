/**
 * Application port for the Jira REST client.
 *
 * The client is a framework adapter: the use cases only know these shapes,
 * never the REST endpoints, the fallback chains or the auth scheme of Jira.
 */

/**
 * Options accepted by the raw request.
 * @typedef {Object} JiraRequestOptions
 * @property {string} [method]
 * @property {any} [body]
 * @property {number} [retries] 429 retries (2 by default), delayed by Retry-After capped at 30 s
 */

/**
 * @typedef {Object} JiraClient
 * @property {(config: any, endpoint: string, options?: JiraRequestOptions) => Promise<any>} request
 *   Raw JSON request against the configured Jira instance.
 * @property {(config: any) => Promise<any | null>} myself
 *   Current user through API v3, falling back to v2; null when both fail.
 * @property {(config: any, jql: string, fields: string[], maxResults?: number) => Promise<any>} searchIssues
 *   JQL search: POST v3, falling back to GET v2 on 404/410.
 * @property {(config: any, issueKey: string) => Promise<any[]>} fetchAllComments
 *   Every comment of an issue through API v2 (mention scan).
 * @property {(config: any, issueKey: string) => Promise<any[]>} fetchIssueComments
 *   Every comment of an issue through API v3 (copy flow).
 * @property {(config: any) => Promise<any[]>} notifications
 *   Mention notifications, with the comment mention scan as fallback.
 * @property {(config: any, issueKey: string) => Promise<any>} issuePayload
 *   Raw copy payload of an issue: summary, tab values, comments, attachments.
 * @property {(config: any, endpoint: string) => Promise<Buffer>} fetchBytes
 *   Binary download (attachment bytes).
 */

module.exports = {};
