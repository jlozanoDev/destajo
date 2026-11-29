/**
 * Checks whether a URL uses a protocol that can be opened externally.
 *
 * @param {unknown} url
 * @returns {boolean}
 */
function isSafeExternalUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

module.exports = { isSafeExternalUrl };
