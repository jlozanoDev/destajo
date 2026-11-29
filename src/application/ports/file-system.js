/**
 * Application port for the file system access needed by the copy flow.
 *
 * The use cases persist the downloaded attachments of an issue through
 * these methods and never touch Node.js `fs` or `path` directly.
 */

/**
 * @typedef {Object} FileSystemPort
 * @property {(...parts: string[]) => string} joinPath
 *   Joins path segments using the platform separator.
 * @property {(dir: string) => void} ensureDirectory
 *   Creates the directory and its parents when they are missing.
 * @property {(file: string, bytes: Buffer | Uint8Array) => void} writeFile
 *   Writes the bytes of a file.
 * @property {(file: string) => string} toPortablePath
 *   Converts a native path into a portable one ('/' separators), the shape
 *   the Markdown links need. Mirrors the `imagePath` rule of the bug
 *   repository driver.
 */

module.exports = {};
