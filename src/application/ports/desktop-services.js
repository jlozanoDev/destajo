/**
 * Ports for desktop services used by the application and IPC adapters.
 *
 * @typedef {Object} NotifierPort
 * @property {(payload: { title?: string, body?: string, url?: string }) => boolean} notify
 *
 * @typedef {Object} ShellPort
 * @property {(url: string) => Promise<boolean>} openExternal
 *   Opens an external URL and answers whether it was opened. It only opens
 *   `http` and `https` URLs, so every caller shares the same rule and a
 *   rejected URL never reaches the operating system.
 * @property {(folderPath: string) => Promise<boolean>} openPath
 *   Opens a folder in the file explorer and answers whether it was opened. It
 *   only opens folders inside the allowed root of the application, so a path
 *   that comes from anywhere else never reaches the operating system.
 *
 * @typedef {Object} UpdaterPort
 * @property {(updateUrl: string) => void} configureFeed
 * @property {() => void} setup
 * @property {() => Promise<{ updateInfo: unknown, message: string } | { updateInfo: null, error: string }>} check
 */

module.exports = {};
