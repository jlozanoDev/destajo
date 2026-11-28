const { formatDateTime } = require('./datetime');
const { issueKeyFromText } = require('./issue');

/**
 * Bug inbox domain rules.
 *
 * Pure functions and constants only: no filesystem, Electron or UI imports.
 *
 * @typedef {import('../../shared/contracts/ipc').BugDraft} BugDraft
 * @typedef {import('../../shared/contracts/ipc').BugLink} BugLink
 * @typedef {import('../../shared/contracts/ipc').BugLinkKind} BugLinkKind
 * @typedef {import('../../shared/contracts/ipc').BugNote} BugNote
 * @typedef {import('../../shared/contracts/ipc').BugState} BugState
 */

const BUG_STATES = /** @type {BugState[]} */ (['new', 'created', 'archived']);
const MAX_BUG_IMAGES = 20;
const MAX_BUG_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_BUG_TITLE = 300;
const MAX_BUG_DETAILS = 20000;
const MAX_BUG_LINKS = 10;
const BUG_ID_PATTERN = /^b-\d{14}-[0-9a-f]{4}$/;
const BUG_IMAGE_PATTERN = /^img-\d+\.(png|jpg|gif|webp)$/;

/** @type {Record<string, string>} */
const IMAGE_EXTENSION_BY_TYPE = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

/** @type {Record<string, string>} */
const IMAGE_MIME_BY_EXTENSION = {
  png: 'image/png',
  jpg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
};

/**
 * Builds a new identifier for a captured bug.
 * @returns {string}
 */
function newBugId() {
  const now = new Date();
  /** @param {number} value */
  const pad = (value) => String(value).padStart(2, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, '0');
  return `b-${stamp}-${suffix}`;
}

/**
 * A link is labelled by its origin: the same capture can come from a browser,
 * Slack or a Jira comment.
 * @param {string | null | undefined} url
 * @returns {BugLink | null}
 */
function classifyLink(url) {
  const text = String(url || '').trim();
  if (!text) return null;
  if (!/^https?:\/\//i.test(text)) return { url: text, kind: 'otro' };
  if (/\.slack\.com\/archives\//i.test(text)) return { url: text, kind: 'slack' };
  if (/\/browse\/[A-Za-z][A-Za-z0-9_]*-\d+/i.test(text)) return { url: text, kind: 'jira' };
  return { url: text, kind: 'web' };
}

/**
 * Normalizes, deduplicates and limits the links of a bug.
 * @param {unknown} links
 * @returns {BugLink[]}
 */
function normalizeBugLinks(links) {
  if (!Array.isArray(links)) return [];
  /** @type {BugLink[]} */
  const normalized = [];
  for (const link of links.slice(0, MAX_BUG_LINKS)) {
    const parsed = classifyLink(typeof link === 'string' ? link : link && link.url);
    if (!parsed) continue;
    if (normalized.some((item) => item.url === parsed.url)) continue;
    normalized.push(parsed);
  }
  return normalized;
}

/**
 * Normalizes a stored note. The folder name is the authoritative identifier,
 * so a hand edited `nota.json` can never redirect a write to another path.
 * @param {any} raw
 * @param {string} [trustedId]
 * @returns {BugNote}
 */
function normalizeBugNote(raw, trustedId) {
  const note = raw && typeof raw === 'object' ? raw : {};
  const createdAt =
    typeof note.createdAt === 'string' && note.createdAt
      ? note.createdAt
      : new Date().toISOString();
  return {
    id: String(
      trustedId || (BUG_ID_PATTERN.test(String(note.id || '')) ? note.id : '')
    ),
    title: String(note.title || '').slice(0, MAX_BUG_TITLE),
    details: String(note.details || '').slice(0, MAX_BUG_DETAILS),
    links: normalizeBugLinks(note.links),
    issueKey: issueKeyFromText(note.issueKey || ''),
    images: Array.isArray(note.images)
      ? note.images.filter((/** @type {unknown} */ name) => BUG_IMAGE_PATTERN.test(String(name)))
      : [],
    state: BUG_STATES.includes(note.state) ? note.state : 'new',
    jiraKey: issueKeyFromText(note.jiraKey || ''),
    createdAt,
    updatedAt:
      typeof note.updatedAt === 'string' && note.updatedAt ? note.updatedAt : createdAt,
    createdJiraAt:
      typeof note.createdJiraAt === 'string' && note.createdJiraAt ? note.createdJiraAt : null,
  };
}

/**
 * @param {string | null | undefined} state
 * @returns {string}
 */
function bugStateLabel(state) {
  if (state === 'created') return 'Creada';
  if (state === 'archived') return 'Archivada';
  return 'Nueva';
}

/**
 * @param {string | null | undefined} kind
 * @returns {string}
 */
function bugLinkLabel(kind) {
  if (kind === 'slack') return 'Slack';
  if (kind === 'jira') return 'Jira';
  if (kind === 'web') return 'Web';
  return 'Enlace';
}

/**
 * File extension for an accepted image mime type.
 * @param {string | null | undefined} type
 * @returns {string}
 */
function bugImageExtension(type) {
  const normalized = typeof type === 'string' ? type.toLowerCase() : '';
  return IMAGE_EXTENSION_BY_TYPE[normalized] || '';
}

/**
 * Mime type for a stored image extension.
 * @param {string | null | undefined} extension
 * @returns {string}
 */
function bugImageMime(extension) {
  return IMAGE_MIME_BY_EXTENSION[String(extension || '')] || '';
}

/**
 * Renders a bug as Markdown.
 * @param {any} note
 * @param {string[]} imagePaths absolute paths of the stored images
 * @returns {string}
 */
function bugToMarkdown(note, imagePaths) {
  const normalized = normalizeBugNote(note);
  const title = normalized.title.replace(/[\r\n]+/g, ' ').trim() || 'Incidencia';
  const blocks = [`# ${title}`];

  const meta = [`- Capturada: ${formatDateTime(normalized.createdAt)}`];
  meta.push(`- Estado: ${bugStateLabel(normalized.state)}`);
  if (normalized.issueKey) meta.push(`- Issue relacionado: ${normalized.issueKey}`);
  if (normalized.jiraKey) {
    const when = normalized.createdJiraAt ? ` · ${formatDateTime(normalized.createdJiraAt)}` : '';
    meta.push(`- Creada en Jira: ${normalized.jiraKey}${when}`);
  }
  blocks.push(meta.join('\n'));

  if (normalized.details.trim()) blocks.push('## Detalles', normalized.details.trim());
  if (normalized.links.length) {
    blocks.push(
      '## Enlaces',
      normalized.links.map((link) => `- ${bugLinkLabel(link.kind)}: ${link.url}`).join('\n')
    );
  }
  if (normalized.images.length) {
    blocks.push(
      '## Imágenes',
      (imagePaths || []).map((file) => `- ${file}`).join('\n')
    );
  }
  return blocks.join('\n\n');
}

module.exports = {
  BUG_ID_PATTERN,
  BUG_IMAGE_PATTERN,
  BUG_STATES,
  MAX_BUG_DETAILS,
  MAX_BUG_IMAGES,
  MAX_BUG_IMAGE_BYTES,
  MAX_BUG_LINKS,
  MAX_BUG_TITLE,
  bugImageExtension,
  bugImageMime,
  bugLinkLabel,
  bugStateLabel,
  bugToMarkdown,
  classifyLink,
  newBugId,
  normalizeBugLinks,
  normalizeBugNote,
};
