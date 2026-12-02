/**
 * Configuration domain rules.
 *
 * Pure functions only: no Electron, Node.js, filesystem or UI imports.
 *
 * @typedef {import('../../shared/contracts/ipc').AppConfig} AppConfig
 * @typedef {import('../../shared/contracts/ipc').AppConfigInput} AppConfigInput
 */

const DEFAULT_BUG_HOTKEY = 'Control+Alt+J'
const DEFAULT_TASK_CAPTURE_HOTKEY = 'Control+Alt+T'
const DEFAULT_SEARCH_HOTKEY = 'Control+Alt+F'
const DEFAULT_THEME = 'light'

/**
 * Normalizes and validates a theme preference.
 * @param {string | null | undefined} value
 * @returns {'light' | 'dark'}
 */
function normalizeTheme(value) {
  const theme = String(value || '').trim().toLowerCase()
  return theme === 'light' ? 'light' : 'dark'
}

/**
 * Normalizes a Jira base URL: trims trailing slashes and adds https when the
 * user omitted the scheme.
 * @param {string | null | undefined} url
 * @returns {string}
 */
function normalizeBaseUrl(url) {
  if (!url) return '';
  let base = String(url).trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) {
    base = 'https://' + base;
  }
  return base;
}

/**
 * Normalizes and validates a GitLab instance URL.
 * @param {string | null | undefined} url
 * @returns {string}
 */
function normalizeGitLabBaseUrl(url) {
  const base = normalizeBaseUrl(url);
  if (!base) return '';

  let parsed;
  try {
    parsed = new URL(base);
  } catch (err) {
    throw new Error('La URL de GitLab no es valida');
  }
  const hostname = (parsed.hostname || '').replace(/^\[|\]$/g, '');
  const ipLiteral = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  const domainName = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(hostname);
  const localHost = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(parsed.hostname);
  if (!hostname || (!ipLiteral && !domainName && !localHost)) {
    throw new Error('La URL de GitLab no es valida');
  }
  if (
    parsed.username ||
    parsed.password ||
    (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && localHost))
  ) {
    throw new Error('La URL de GitLab debe usar HTTPS y no incluir credenciales');
  }
  return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
}

/**
 * Normalizes and validates a GitHub API URL. An empty value falls back to the
 * public GitHub API.
 * @param {string | null | undefined} url
 * @returns {string}
 */
function normalizeGitHubBaseUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return 'https://api.github.com';
  const base = normalizeBaseUrl(trimmed);

  let parsed;
  try {
    parsed = new URL(base);
  } catch (err) {
    throw new Error('La URL de GitHub no es valida');
  }
  const hostname = (parsed.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
  const ipLiteral = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  const domainName = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(hostname);
  const localHost = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(parsed.hostname);
  if (!hostname || (!ipLiteral && !domainName && !localHost)) {
    throw new Error('La URL de GitHub no es valida');
  }
  if (
    parsed.username ||
    parsed.password ||
    (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && localHost))
  ) {
    throw new Error('La URL de GitHub debe usar HTTPS y no incluir credenciales');
  }
  if (hostname === 'github.com' && (!parsed.pathname || parsed.pathname === '/')) {
    return 'https://api.github.com';
  }
  return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
}

/**
 * Normalizes a keyboard accelerator. A valid combination needs at least one
 * modifier and one non duplicated modifier.
 * @param {string | null | undefined} value
 * @returns {string}
 */
function normalizeAccelerator(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const parts = text.split('+').map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return '';
  const key = parts.pop();
  if (!key) return '';
  /** @type {string[]} */
  const modifiers = [];
  for (const part of parts) {
    const name = part.toLowerCase();
    const modifier = /** @type {Record<string, string | undefined>} */ ({
      ctrl: 'Control',
      control: 'Control',
      alt: 'Alt',
      shift: 'Shift',
      super: 'Super',
      meta: 'Super',
      cmd: 'Super',
      command: 'Super',
    })[name];
    if (!modifier || modifiers.includes(modifier)) return '';
    modifiers.push(modifier);
  }
  if (!/^[A-Za-z0-9]{1,10}$/.test(key)) return '';
  const normalizedKey = /^[A-Za-z]$/.test(key) ? key.toUpperCase() : key;
  return [...modifiers, normalizedKey].join('+');
}

/**
 * Human readable accelerator label.
 * @param {string | null | undefined} accelerator
 * @returns {string}
 */
function hotkeyLabel(accelerator) {
  return String(accelerator || '').replace('Control', 'Ctrl');
}

module.exports = {
  DEFAULT_BUG_HOTKEY,
  DEFAULT_TASK_CAPTURE_HOTKEY,
  DEFAULT_SEARCH_HOTKEY,
  DEFAULT_THEME,
  hotkeyLabel,
  normalizeAccelerator,
  normalizeBaseUrl,
  normalizeGitHubBaseUrl,
  normalizeGitLabBaseUrl,
  normalizeTheme,
};
