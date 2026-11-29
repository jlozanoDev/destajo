/**
 * Pure ADF and comment-text rules used by the mention scan and the copy flow.
 *
 * No imports from Node.js, Electron or the network: everything here works on
 * plain Jira payloads.
 */

/**
 * Renders an Atlassian Document Format node as plain text.
 * @param {any} node
 * @returns {string}
 */
function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join('');
  let text = '';
  if (node.type === 'text' && typeof node.text === 'string') text += node.text;
  if (node.type === 'mention') {
    text += (node.attrs && (node.attrs.text || node.attrs.displayName)) || '';
  }
  if (node.type === 'hardBreak') text += '\n';
  if (Array.isArray(node.content)) {
    text += node.content.map(adfToText).join('');
  }
  return text;
}

/**
 * Collects the display names of the mentions that point at the current user.
 * @param {any} node
 * @param {any} me
 * @param {string[]} found
 * @returns {void}
 */
function collectAdfMentions(node, me, found) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'mention') {
    const attrs = node.attrs || {};
    const id = attrs.id || attrs.accountId || '';
    const text = (attrs.text || '').replace(/^@/, '').trim();
    const display = (me.displayName || '').trim();
    const accountId = me.accountId || '';
    if (
      (accountId && id === accountId) ||
      (text && display && text.toLowerCase() === display.toLowerCase())
    ) {
      found.push(text || display);
    }
  }
  if (Array.isArray(node.content)) {
    node.content.forEach((/** @type {any} */ child) => collectAdfMentions(child, me, found));
  }
}

/**
 * Decides whether a comment body (ADF document or stored text) mentions the
 * current user. Covers ADF mentions, `accountid:` markers, the legacy
 * `[~user]` form and `@display name` references.
 * @param {any} body
 * @param {any} me
 * @returns {boolean}
 */
function bodyMentionsUser(body, me) {
  if (!body) return false;

  if (typeof body === 'object') {
    /** @type {string[]} */
    const found = [];
    collectAdfMentions(body, me, found);
    return found.length > 0;
  }

  if (typeof body !== 'string') return false;

  const lower = body.toLowerCase();
  const accountId = (me.accountId || '').toLowerCase();
  if (accountId && lower.includes(`accountid:${accountId}`)) return true;
  if (accountId && lower.includes(accountId)) return true;

  const identifiers = [
    me.name,
    me.key,
    me.emailAddress,
    (me.displayName || '').replace(/\s+/g, ''),
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());

  for (const id of identifiers) {
    if (lower.includes(`[~${id}]`)) return true;
    if (lower.includes(`@${id}`)) return true;
  }

  const display = (me.displayName || '').trim().toLowerCase();
  if (display && lower.includes('@' + display)) return true;

  return false;
}

/**
 * Cleans a stored comment text: removes user mentions, keeps the label of
 * smart links and collapses whitespace.
 * @param {any} text
 * @returns {string}
 */
function cleanCommentText(text) {
  return String(text || '')
    .replace(/\[~accountid:[^\]]+\]/gi, '')
    .replace(/\[~[^\]]+\]/g, '')
    .replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Renders a comment body (ADF document or stored text) as cleaned plain text.
 * @param {any} body
 * @returns {string}
 */
function commentText(body) {
  if (!body) return '';
  if (typeof body === 'string') return cleanCommentText(body);
  return cleanCommentText(adfToText(body));
}

module.exports = {
  adfToText,
  bodyMentionsUser,
  cleanCommentText,
  collectAdfMentions,
  commentText,
};
