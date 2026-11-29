/**
 * Ports for desktop services used by the application and IPC adapters.
 *
 * @typedef {Object} NotifierPort
 * @property {(payload: { title?: string, body?: string, url?: string }) => boolean} notify
 *
 * @typedef {Object} ShellPort
 * @property {(url: string) => Promise<void>} openExternal
 *
 * @typedef {Object} UpdaterPort
 * @property {(updateUrl: string) => void} configureFeed
 * @property {() => void} setup
 * @property {() => Promise<{ updateInfo: unknown, message: string } | { updateInfo: null, error: string }>} check
 */

module.exports = {};
