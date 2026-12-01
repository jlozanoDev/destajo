/**
 * Application ports for configuration persistence.
 *
 * @typedef {import('../../shared/contracts/ipc').AppConfig} AppConfig
 * @typedef {Object} StoredConfig
 * @property {string} baseUrl
 * @property {string} email
 * @property {string} apiToken
 * @property {string} updateUrl
 * @property {string} gitlabUrl
 * @property {string} gitlabToken
 * @property {string} githubUrl
 * @property {string} githubToken
 * @property {string} bugHotkey
 * @property {boolean} bugStartAtLogin
 * @property {'light' | 'dark'} theme
 * @property {string} taskHotkey
 */

/**
 * @typedef {Object} ConfigRepository
 * @property {() => StoredConfig | null} read
 * @property {(config: StoredConfig) => void} write
 */

/**
 * @typedef {Object} ShortcutRegistration
 * @property {boolean} ok
 * @property {string} accelerator
 * @property {string} [error]
 */

/**
 * @typedef {Object} ShortcutPort
 * @property {(accelerator: string) => ShortcutRegistration} apply
 * @property {(accelerator: string) => void} restore
 * @property {() => string} active
 * @property {() => boolean} isActive
 */

/**
 * @typedef {Object} AppEnvironmentPort
 * @property {() => void} configureUpdater
 * @property {(enabled: boolean) => void} setStartAtLogin
 */

module.exports = {};
