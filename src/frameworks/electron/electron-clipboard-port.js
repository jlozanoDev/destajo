/**
 * @typedef {import('../../application/ports/bug-repository').ClipboardPort} ClipboardPort
 */

/**
 * Clipboard access owned by the Electron main process.
 */
class ElectronClipboardPort {
  /**
   * @param {import('electron').Clipboard} clipboard
   */
  constructor(clipboard) {
    this.clipboard = clipboard;
  }

  /**
   * @param {string} text
   * @returns {void}
   */
  writeText(text) {
    this.clipboard.writeText(text);
  }

  /**
   * @returns {string}
   */
  readText() {
    return this.clipboard.readText();
  }
}

module.exports = { ElectronClipboardPort };
