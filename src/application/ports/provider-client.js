/**
 * Application ports for the Git providers.
 *
 * The clients are framework adapters: the use cases only know these shapes,
 * never the REST endpoints of GitLab or GitHub.
 */

/**
 * @typedef {Object} GitLabClient
 * @property {(config: any, endpoint: string) => Promise<any>} request
 * @property {(config: any, endpoint: string, search: string) => Promise<{ items: any[], truncated: boolean }>} searchPage
 * @property {(config: any) => Promise<any>} user
 * @property {(config: any, selection: any) => Promise<any>} compare
 */

/**
 * @typedef {Object} GitHubClient
 * @property {(config: any, endpoint: string, options?: { accept?: string, rawText?: boolean }) => Promise<any>} request
 * @property {(config: any, endpoint: string, search: string) => Promise<{ items: any[], truncated: boolean }>} searchPage
 * @property {(config: any) => Promise<any>} user
 * @property {(config: any, selection: any) => Promise<any>} compare
 */

module.exports = {};
