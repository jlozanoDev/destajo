const { bodyMentionsUser, commentText } = require('./adf-mentions');

/**
 * Notification domain rules for the mention scan.
 *
 * The shape sent to the renderer is `{ id, subject, issueKey, textBody,
 * author, created, reason, read, webUrl }`. The `read` flag coming from the
 * main process is only a 24-hour freshness window; the renderer owns the real
 * read state.
 *
 * @typedef {Object} MentionNotification
 * @property {string} id
 * @property {string} subject
 * @property {string} issueKey
 * @property {string} textBody
 * @property {{ displayName: string } | null} author
 * @property {string | null} created
 * @property {string} reason
 * @property {boolean} read
 * @property {string} webUrl
 */

/** @type {number} */
const MENTION_FRESHNESS_MS = 24 * 60 * 60 * 1000;

/**
 * Builds the identifier of a notification: `<issueId>:<commentId>`, or
 * `<issueId>:mention` for the per-issue fallback.
 * @param {string | number} issueId
 * @param {string | number} commentId
 * @returns {string}
 */
function notificationId(issueId, commentId) {
  return `${issueId}:${commentId}`;
}

/**
 * Decides whether a creation date falls inside the 24-hour freshness window.
 * @param {string | null | undefined} created
 * @param {number} [now] injectable clock (epoch ms)
 * @returns {boolean}
 */
function isWithinFreshnessWindow(created, now = Date.now()) {
  const createdTs = created ? new Date(created).getTime() : 0;
  return Boolean(createdTs) && now - createdTs <= MENTION_FRESHNESS_MS;
}

/**
 * Builds the mention notifications of one issue from its comments. When no
 * comment mentions the user, the per-issue fallback notification is produced
 * so the issue is still surfaced.
 * @param {any} issue
 * @param {any[]} comments
 * @param {any} me
 * @param {string} baseUrl
 * @param {number} [now] injectable clock (epoch ms)
 * @returns {MentionNotification[]}
 */
function mentionNotificationsForIssue(issue, comments, me, baseUrl, now = Date.now()) {
  const fields = (issue && issue.fields) || {};
  const matches = [];

  for (const comment of comments || []) {
    if (!bodyMentionsUser(comment.body, me)) continue;

    const author = (comment.author && comment.author.displayName) || '';
    const created = comment.created || '';

    matches.push({
      id: notificationId(issue.id || issue.key, comment.id),
      subject: `${issue.key} · ${fields.summary || 'Sin titulo'}`,
      issueKey: issue.key,
      textBody: `${author ? author + ' te menciono: ' : 'Te mencionaron: '}${commentText(
        comment.body
      ).slice(0, 300)}`,
      author: author ? { displayName: author } : null,
      created: created || fields.updated || null,
      reason: 'mencion',
      read: !isWithinFreshnessWindow(created, now),
      webUrl: `${baseUrl}/browse/${issue.key}?focusedCommentId=${comment.id}`,
    });
  }

  if (matches.length === 0) {
    const updated = fields.updated || null;
    matches.push({
      id: notificationId(issue.id || issue.key, 'mention'),
      subject: `${issue.key} · ${fields.summary || 'Sin titulo'}`,
      issueKey: issue.key,
      textBody: 'Te mencionaron en un comentario de este issue.',
      author: null,
      created: updated,
      reason: 'mencion',
      read: !isWithinFreshnessWindow(updated, now),
      webUrl: `${baseUrl}/browse/${issue.key}`,
    });
  }

  return matches;
}

/**
 * Sorts the notifications newest first, in place. A null creation date sorts
 * as the epoch, exactly as the previous comparator did.
 * @param {MentionNotification[]} items
 * @returns {MentionNotification[]}
 */
function sortNotificationsNewestFirst(items) {
  items.sort((a, b) => {
    const at = a.created ? new Date(a.created).getTime() : 0;
    const bt = b.created ? new Date(b.created).getTime() : 0;
    return bt - at;
  });
  return items;
}

module.exports = {
  MENTION_FRESHNESS_MS,
  isWithinFreshnessWindow,
  mentionNotificationsForIssue,
  notificationId,
  sortNotificationsNewestFirst,
};
