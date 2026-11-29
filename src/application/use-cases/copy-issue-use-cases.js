const {
  buildIssueMarkdown,
  collectWantedIds,
  copyProvider,
  copySummary,
  safeFilename,
  selectCopyContent,
} = require('../../domain/entities/issue-copy');
const { mapLimit } = require('../services/map-limit');

/**
 * @typedef {import('./jira-use-cases').GetCachedIssueCopyRaw} GetCachedIssueCopyRaw
 * @typedef {import('./provider-use-cases').CompareGitLabBranches} CompareGitLabBranches
 * @typedef {import('./provider-use-cases').CompareGitHubBranches} CompareGitHubBranches
 * @typedef {import('../ports/jira-client').JiraClient} JiraClient
 * @typedef {import('../ports/file-system').FileSystemPort} FileSystemPort
 * @typedef {import('../ports/bug-repository').ClipboardPort} ClipboardPort
 */

/**
 * Copies an issue as Markdown ("copiar para OpenCode"): it reads the raw
 * payload through the shared cache, compares the branches when an MR diff
 * was requested, downloads the wanted attachments with four workers, builds
 * the Markdown document and leaves it in the clipboard.
 */
class CopyIssue {
  /**
   * @param {Object} dependencies
   * @param {GetCachedIssueCopyRaw} dependencies.getCachedIssueCopyRaw
   * @param {CompareGitLabBranches} dependencies.compareGitLabBranches
   * @param {CompareGitHubBranches} dependencies.compareGitHubBranches
   * @param {JiraClient} dependencies.jiraClient
   * @param {FileSystemPort} dependencies.fileSystem
   * @param {ClipboardPort} dependencies.clipboard
   * @param {string} dependencies.copiedRoot absolute path of the 'copied' folder
   */
  constructor({
    getCachedIssueCopyRaw,
    compareGitLabBranches,
    compareGitHubBranches,
    jiraClient,
    fileSystem,
    clipboard,
    copiedRoot,
  }) {
    this.getCachedIssueCopyRaw = getCachedIssueCopyRaw;
    this.compareGitLabBranches = compareGitLabBranches;
    this.compareGitHubBranches = compareGitHubBranches;
    this.jiraClient = jiraClient;
    this.fileSystem = fileSystem;
    this.clipboard = clipboard;
    this.copiedRoot = copiedRoot;
  }

  /**
   * @param {any} config
   * @param {string} issueKey
   * @param {any} selection payload of the copy request
   * @returns {Promise<{ sections: number, comments: number, attachments: number, downloaded: number, failed: number, chars: number, folder: string }>}
   */
  async execute(config, issueKey, selection) {
    const raw = await this.getCachedIssueCopyRaw.execute(config, issueKey);
    const gitlabSelection = selection.gitlab || {};
    const { sections, comments } = selectCopyContent(selection, raw);
    const provider = copyProvider(selection);

    let diffBlock = null;
    if (selection.includeMr) {
      if (provider === 'github') {
        diffBlock = await this.compareGitHubBranches.execute(config, selection.github || {});
      } else {
        diffBlock = await this.compareGitLabBranches.execute(config, gitlabSelection);
      }
    }

    const wantedIds = collectWantedIds(sections, comments, raw);
    const dir = this.fileSystem.joinPath(this.copiedRoot, raw.issue.key);

    const localPaths = new Map();
    const usedNames = new Set();
    let failed = 0;

    await mapLimit([...wantedIds], 4, async (id) => {
      try {
        const dest = await this.downloadAsset(config, raw, id, dir, usedNames);
        if (dest) localPaths.set(String(id), dest);
        else failed += 1;
      } catch (err) {
        failed += 1;
      }
    });

    const resolveMedia = (/** @type {any} */ id) => {
      const local = localPaths.get(String(id));
      if (local) return this.fileSystem.toPortablePath(local);
      const attachment = raw.attachments.find((/** @type {any} */ item) => item.id === String(id));
      return attachment && attachment.url ? attachment.url : '';
    };

    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections,
      comments,
      attachments: raw.attachments,
      resolveMedia,
      diffBlock,
    });

    this.clipboard.writeText(markdown);

    return copySummary({
      sections: sections.length,
      comments: comments.length,
      attachments: raw.attachments.length,
      downloaded: localPaths.size,
      failed,
      chars: markdown.length,
      hadWantedIds: wantedIds.size > 0,
      folder: dir,
    });
  }

  /**
   * Downloads one attachment trying the redirect-free endpoint first and the
   * classic secure endpoint second (only when a filename hint exists).
   * Returns the written path, or null when every endpoint failed.
   *
   * @param {any} config
   * @param {any} raw
   * @param {string | number} id
   * @param {string} dir
   * @param {Set<string>} usedNames
   * @returns {Promise<string | null>}
   */
  async downloadAsset(config, raw, id, dir, usedNames) {
    const attachment = raw.attachments.find((/** @type {any} */ item) => item.id === String(id));
    const hint = attachment ? attachment.filename : '';
    const endpoints = [`/rest/api/3/attachment/content/${id}?redirect=false`];
    if (hint) {
      endpoints.push(`/secure/attachment/${id}/${encodeURIComponent(hint)}`);
    }

    let bytes = null;
    for (const endpoint of endpoints) {
      try {
        bytes = await this.jiraClient.fetchBytes(config, endpoint);
        break;
      } catch (err) {
        // se prueba el siguiente endpoint
      }
    }
    if (!bytes) return null;

    let name = safeFilename(hint || `adjunto-${id}`);
    if (usedNames.has(name)) name = `${id}-${name}`;
    usedNames.add(name);

    this.fileSystem.ensureDirectory(dir);
    const dest = this.fileSystem.joinPath(dir, name);
    this.fileSystem.writeFile(dest, bytes);
    return dest;
  }
}

module.exports = { CopyIssue };
