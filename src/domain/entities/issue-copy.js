const { adfToMarkdown, collectMedia } = require('../../../adf');
const { formatDateTime } = require('./datetime');
const { COPY_TAB_FIELDS } = require('./issue');

/**
 * Rules of the "copiar para OpenCode" flow: the safe file names, the
 * selection of tabs and comments, the provider choice, the inline media
 * collection, the Markdown assembly and the copy summary.
 *
 * The module is pure: no Node.js, Electron, filesystem, network or UI
 * access. The only dependency is the ADF converter, which is pure too.
 */

/**
 * Sanitizes a file name so it can be written on every platform.
 * @param {any} name
 * @returns {string}
 */
function safeFilename(name) {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .trim();
  return cleaned || 'archivo';
}

/**
 * Filters the tabs and comments requested by the renderer against the raw
 * copy payload. Tabs whose value is null, undefined or empty are dropped,
 * and comment identifiers are compared as strings.
 *
 * Throws when neither a section nor a comment survives the selection.
 *
 * @param {any} selection payload of the copy request
 * @param {any} raw raw copy payload of the issue
 * @returns {{ sections: any[], comments: any[] }}
 */
function selectCopyContent(selection, raw) {
  const wantedSections = new Set(
    Array.isArray(selection.sections) ? selection.sections : []
  );
  const wantedComments = new Set(
    Array.isArray(selection.comments) ? selection.comments.map(String) : []
  );

  const sections = COPY_TAB_FIELDS.filter((tab) => {
    if (!wantedSections.has(tab.id)) return false;
    const value = raw.values[tab.id];
    return value !== null && value !== undefined && value !== '';
  });
  const comments = raw.comments.filter((/** @type {any} */ comment) =>
    wantedComments.has(String(comment.id))
  );

  if (!sections.length && !comments.length) {
    throw new Error('No has seleccionado nada para copiar');
  }
  return { sections, comments };
}

/**
 * Resolves the provider of the MR diff: the explicit choice wins, then the
 * GitHub selection when it names a repository, and GitLab otherwise.
 *
 * @param {any} selection
 * @returns {'github' | 'gitlab'}
 */
function copyProvider(selection) {
  return (
    selection.provider ||
    (selection.github && (selection.github.repo || selection.github.repoFullName) ? 'github' : 'gitlab')
  );
}

/**
 * Collects every attachment that has to be downloaded: the attachments of
 * the issue plus the inline media referenced by the selected content.
 *
 * @param {any[]} sections selected tabs
 * @param {any[]} comments selected comments
 * @param {any} raw raw copy payload of the issue
 * @returns {Set<string|number>} identifiers without duplicates, in discovery order
 */
function collectWantedIds(sections, comments, raw) {
  // Descarga: todos los adjuntos de la tarea (S3) + los medios inline que
  // aparezcan dentro del contenido seleccionado.
  const media = { mediaIds: [], attachmentIds: [] };
  sections.forEach((tab) => {
    if (raw.values[tab.id] && typeof raw.values[tab.id] === 'object') {
      collectMedia(raw.values[tab.id], media);
    }
  });
  comments.forEach((comment) => collectMedia(comment.body, media));

  return new Set([
    ...raw.attachments.map((/** @type {any} */ item) => item.id),
    ...media.mediaIds,
    ...media.attachmentIds,
  ]);
}

/**
 * Assembles the Markdown document of the copy flow: the heading, the issue
 * URL, one block per selected tab, the comments, the attachments and the
 * MR diff. The blocks are joined with a blank line and the empty ones are
 * dropped.
 *
 * @param {Object} parts
 * @param {any} parts.issue raw issue: key, summary and url
 * @param {any} parts.values raw tab values, keyed by field id
 * @param {any[]} parts.sections selected tabs
 * @param {any[]} parts.comments selected comments
 * @param {any[]} parts.attachments attachments of the issue
 * @param {(id: any) => string} parts.resolveMedia resolves a media or attachment id to its Markdown target
 * @param {string | null} parts.diffBlock rendered diff of the MR comparison
 * @returns {string}
 */
function buildIssueMarkdown({ issue, values, sections, comments, attachments, resolveMedia, diffBlock }) {
  const blocks = [];
  blocks.push(`# ${issue.key} — ${issue.summary}`);
  blocks.push(issue.url);

  for (const tab of sections) {
    const value = values[tab.id];
    let body = '';
    if (tab.kind === 'datetime') body = formatDateTime(value);
    else if (typeof value === 'string') body = value.trim();
    else body = adfToMarkdown(value, { resolveMedia });
    if (body) blocks.push(`## ${tab.label}`, body);
  }

  if (comments.length) {
    blocks.push('## Comentarios');
    for (const comment of comments) {
      const author = (comment.author && comment.author.displayName) || 'Sin autor';
      blocks.push(`### ${author} · ${formatDateTime(comment.created)}`);
      blocks.push(adfToMarkdown(comment.body, { resolveMedia }));
    }
  }

  if (attachments.length) {
    blocks.push('## Adjuntos');
    for (const item of attachments) {
      const target = resolveMedia(item.id);
      blocks.push(target ? `- [${item.filename}](<${target}>)` : `- ${item.filename}`);
    }
  }
  if (diffBlock) {
    blocks.push(diffBlock);
  }

  return blocks.filter((block) => block !== '').join('\n\n');
}

/**
 * Builds the summary returned to the renderer. The folder only travels when
 * at least one attachment was wanted.
 *
 * @param {Object} counts
 * @param {number} counts.sections
 * @param {number} counts.comments
 * @param {number} counts.attachments
 * @param {number} counts.downloaded
 * @param {number} counts.failed
 * @param {number} counts.chars
 * @param {boolean} counts.hadWantedIds
 * @param {string} counts.folder
 * @returns {{ sections: number, comments: number, attachments: number, downloaded: number, failed: number, chars: number, folder: string }}
 */
function copySummary({ sections, comments, attachments, downloaded, failed, chars, hadWantedIds, folder }) {
  return {
    sections,
    comments,
    attachments,
    downloaded,
    failed,
    chars,
    folder: hadWantedIds ? folder : '',
  };
}

module.exports = {
  buildIssueMarkdown,
  collectWantedIds,
  copyProvider,
  copySummary,
  safeFilename,
  selectCopyContent,
};
