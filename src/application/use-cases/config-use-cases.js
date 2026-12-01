const {
  DEFAULT_BUG_HOTKEY,
  DEFAULT_THEME,
  normalizeAccelerator,
  normalizeBaseUrl,
  normalizeGitHubBaseUrl,
  normalizeGitLabBaseUrl,
  normalizeTheme,
} = require('../../domain/entities/config');

/**
 * @typedef {import('../../shared/contracts/ipc').AppConfig} AppConfig
 * @typedef {import('../../shared/contracts/ipc').AppConfigInput} AppConfigInput
 * @typedef {import('../ports/config-repository').AppEnvironmentPort} AppEnvironmentPort
 * @typedef {import('../ports/config-repository').ConfigRepository} ConfigRepository
 * @typedef {import('../ports/config-repository').ShortcutPort} ShortcutPort
 * @typedef {import('../ports/config-repository').StoredConfig} StoredConfig
 */

/**
 * Extracts a human readable message from an unknown error value.
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Reads the stored configuration and decorates it with the live state of the
 * global shortcut.
 */
class GetConfig {
  /**
   * @param {ConfigRepository} repository
   * @param {ShortcutPort} shortcuts
   */
  /**
   * @param {ConfigRepository} repository
   * @param {ShortcutPort} shortcuts
   * @param {ShortcutPort} taskShortcuts
   */
  constructor(repository, shortcuts, taskShortcuts) {
    this.repository = repository;
    this.shortcuts = shortcuts;
    this.taskShortcuts = taskShortcuts;
  }

  /**
   * @returns {AppConfig | null}
   */
  execute() {
    const config = this.repository.read();
    if (!config) return null;
    return {
      baseUrl: config.baseUrl || '',
      email: config.email || '',
      apiToken: config.apiToken || '',
      updateUrl: config.updateUrl || '',
      gitlabUrl: config.gitlabUrl || '',
      gitlabToken: config.gitlabToken || '',
      githubUrl: config.githubUrl || '',
      githubToken: config.githubToken || '',
      bugHotkey: config.bugHotkey || DEFAULT_BUG_HOTKEY,
      bugStartAtLogin: config.bugStartAtLogin === true,
      taskHotkey: config.taskHotkey || DEFAULT_TASK_HOTKEY,
      taskShortcutActive: this.taskShortcuts.isActive(),
      bugShortcutActive: this.shortcuts.isActive(),
      theme: config.theme === undefined ? DEFAULT_THEME : config.theme,
    };
  }
}

/**
 * Validates and persists the configuration.
 *
 * Partial payloads keep the stored values for the omitted fields, and a failed
 * write restores the previous global shortcut.
 */
class SaveConfig {
  /**
   * @param {Object} dependencies
   * @param {ConfigRepository} dependencies.repository
   * @param {ShortcutPort} dependencies.shortcuts
   * @param {ShortcutPort} dependencies.taskShortcuts
   * @param {AppEnvironmentPort} dependencies.environment
   */
  constructor({ repository, shortcuts, taskShortcuts, environment }) {
    this.repository = repository;
    this.shortcuts = shortcuts;
    this.taskShortcuts = taskShortcuts;
    this.environment = environment;
  }

  /**
   * @param {AppConfigInput} input
   * @returns {{ ok: true, hotkeyError?: string } | { ok: false, error: string }}
   */
  execute(input) {
    const incoming = input || {};

    let gitlabUrl;
    try {
      gitlabUrl = normalizeGitLabBaseUrl(incoming.gitlabUrl || '');
    } catch (err) {
      // An invalid URL must not discard the Jira settings already stored.
      return { ok: false, error: errorMessage(err) };
    }

    const stored = /** @type {StoredConfig} */ (this.repository.read() || {});
    let githubUrl = '';
    if (incoming.githubUrl !== undefined) {
      const rawGitHub = String(incoming.githubUrl || '').trim();
      if (rawGitHub) {
        try {
          githubUrl = normalizeGitHubBaseUrl(rawGitHub);
        } catch (err) {
          return { ok: false, error: errorMessage(err) };
        }
      }
    } else {
      githubUrl = stored.githubUrl || '';
    }
    const githubToken =
      incoming.githubToken !== undefined
        ? String(incoming.githubToken || '').trim()
        : stored.githubToken || '';

    if (githubToken && !githubUrl) {
      githubUrl = 'https://api.github.com';
    }

    // Credential buttons send partial payloads: the hotkey and the autostart
    // preference are preserved when they are not part of the payload.
    const explicitHotkey =
      incoming.bugHotkey !== undefined && String(incoming.bugHotkey).trim()
        ? String(incoming.bugHotkey).trim()
        : '';
    const requestedHotkey = explicitHotkey || stored.bugHotkey || DEFAULT_BUG_HOTKEY;
    const bugHotkey =
      normalizeAccelerator(requestedHotkey) || (explicitHotkey ? '' : DEFAULT_BUG_HOTKEY);
    if (!bugHotkey) {
      return {
        ok: false,
        error: 'El atajo de captura no es valido: usa al menos un modificador y una tecla.',
      };
    }
    const bugStartAtLogin =
      incoming.bugStartAtLogin !== undefined
        ? incoming.bugStartAtLogin === true
        : stored.bugStartAtLogin === true;

    const explicitTaskHotkey =
      incoming.taskHotkey !== undefined && String(incoming.taskHotkey).trim()
        ? String(incoming.taskHotkey).trim()
        : '';
    const requestedTaskHotkey =
      explicitTaskHotkey || stored.taskHotkey || DEFAULT_TASK_HOTKEY;
    const taskHotkey =
      normalizeAccelerator(requestedTaskHotkey) ||
      (explicitTaskHotkey ? '' : DEFAULT_TASK_HOTKEY);
    if (!taskHotkey) {
      return {
        ok: false,
        error: 'El atajo de tareas no es valido: usa al menos un modificador y una tecla.',
      };
    }

    const hotkeyBefore = this.shortcuts.active();
    const taskHotkeyBefore = this.taskShortcuts.active();
    let shortcut = null;
    let taskShortcut = null;
    try {
      shortcut = this.shortcuts.apply(bugHotkey);
      taskShortcut = this.taskShortcuts.apply(taskHotkey);
      const next = /** @type {StoredConfig} */ ({
        baseUrl: normalizeBaseUrl(incoming.baseUrl),
        email: (incoming.email || '').trim(),
        apiToken: (incoming.apiToken || '').trim(),
        updateUrl: (incoming.updateUrl || '').trim(),
        gitlabUrl,
        gitlabToken: gitlabUrl
          ? incoming.gitlabToken !== undefined
            ? String(incoming.gitlabToken || '').trim()
            : stored.gitlabToken || ''
          : '',
        githubUrl: githubToken
          ? githubUrl
          : incoming.githubUrl !== undefined
            ? incoming.githubUrl
              ? githubUrl
              : ''
            : stored.githubUrl || '',
        githubToken,
        bugHotkey: shortcut.ok ? bugHotkey : this.shortcuts.active() || bugHotkey,
        taskHotkey: taskShortcut.ok ? taskHotkey : this.taskShortcuts.active() || taskHotkey,
        bugStartAtLogin,
        theme: incoming.theme !== undefined ? normalizeTheme(incoming.theme) : stored.theme || DEFAULT_THEME,
      });
      this.repository.write(next);
      this.environment.configureUpdater();
      this.environment.setStartAtLogin(bugStartAtLogin);
      return shortcut.ok && taskShortcut.ok
        ? { ok: true }
        : { ok: true, hotkeyError: shortcut.error || taskShortcut.error };
    } catch (err) {
      // The shortcut was already registered when the write failed: it must not
      // stay active when it could not be stored.
      if (shortcut && shortcut.ok && hotkeyBefore && hotkeyBefore !== bugHotkey) {
        this.shortcuts.restore(hotkeyBefore);
      }
      if (
        taskShortcut &&
        taskShortcut.ok &&
        taskHotkeyBefore &&
        taskHotkeyBefore !== taskHotkey
      ) {
        this.taskShortcuts.restore(taskHotkeyBefore);
      }
      return { ok: false, error: errorMessage(err) };
    }
  }
}

module.exports = { GetConfig, SaveConfig };
