/**
 * Runs an async mapper over the items with a bounded number of concurrent
 * workers, preserving the input order in the results.
 *
 * It lives in the application layer because several use cases need it: the
 * copy flow downloads the attachments of an issue with four workers in
 * parallel, and the Jira driver uses the same helper for the comment pages.
 *
 * @template T
 * @template R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R>} fn
 * @returns {Promise<R[]>}
 */
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  }

  const size = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: size }, worker));
  return results;
}

module.exports = { mapLimit };
