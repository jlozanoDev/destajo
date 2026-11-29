const fs = require('fs');
const path = require('path');

/**
 * File system access owned by the Node.js main process. It implements the
 * FileSystemPort with the synchronous calls the copy flow has always used.
 *
 * @typedef {import('../../application/ports/file-system').FileSystemPort} FileSystemPort
 */

class NodeFileSystemPort {
  /**
   * Joins path segments using the platform separator.
   * @param {...string} parts
   * @returns {string}
   */
  joinPath(...parts) {
    return path.join(...parts);
  }

  /**
   * Creates the directory and its parents when they are missing.
   * @param {string} dir
   * @returns {void}
   */
  ensureDirectory(dir) {
    fs.mkdirSync(dir, { recursive: true });
  }

  /**
   * Writes the bytes of a file.
   * @param {string} file
   * @param {Buffer | Uint8Array} bytes
   * @returns {void}
   */
  writeFile(file, bytes) {
    fs.writeFileSync(file, bytes);
  }

  /**
   * Converts a native path into a portable one ('/' separators) so the
   * Markdown links of the copy flow survive on every platform.
   * @param {string} file
   * @returns {string}
   */
  toPortablePath(file) {
    return file.split(path.sep).join('/');
  }
}

module.exports = { NodeFileSystemPort };
