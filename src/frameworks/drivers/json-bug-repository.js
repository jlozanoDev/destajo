const fs = require('fs');
const path = require('path');

const {
  BUG_ID_PATTERN,
  BUG_IMAGE_PATTERN,
  MAX_BUG_IMAGE_BYTES,
  bugImageExtension,
  bugImageMime,
  normalizeBugLinks,
  normalizeBugNote,
} = require('../../domain/entities/bug');

/**
 * Stores the bug inbox on disk using the folder layout desTajo has always
 * used: one folder per bug with `nota.json` and the images next to it.
 *
 * A later SQLite adapter can implement the same port without touching the use
 * cases.
 *
 * @typedef {import('../../application/ports/bug-repository').BugRepository} BugRepository
 * @typedef {import('../../shared/contracts/ipc').BugDraft} BugDraft
 * @typedef {import('../../shared/contracts/ipc').BugImageInput} BugImageInput
 * @typedef {import('../../shared/contracts/ipc').BugNote} BugNote
 */

class JsonBugRepository {
  /**
   * @param {string} rootPath absolute path of the `bugs` folder
   */
  constructor(rootPath) {
    this.rootPath = rootPath;
  }

  /**
   * @param {string} id
   * @returns {string}
   */
  folder(id) {
    return path.join(this.rootPath, id);
  }

  /**
   * @param {string} id
   * @returns {string}
   */
  notePath(id) {
    return path.join(this.folder(id), 'nota.json');
  }

  /**
   * @returns {string}
   */
  draftPath() {
    return path.join(this.rootPath, '.draft.json');
  }

  /**
   * @param {string} id
   * @returns {BugNote}
   */
  read(id) {
    if (!BUG_ID_PATTERN.test(String(id || ''))) throw new Error('Incidencia no valida');
    const raw = fs.readFileSync(this.notePath(id), 'utf-8');
    return normalizeBugNote(JSON.parse(raw), id);
  }

  /**
   * @param {BugNote} note
   * @returns {void}
   */
  write(note) {
    if (!BUG_ID_PATTERN.test(String((note && note.id) || ''))) {
      throw new Error('Incidencia no valida');
    }
    fs.mkdirSync(this.folder(note.id), { recursive: true });
    fs.writeFileSync(this.notePath(note.id), JSON.stringify(note, null, 2), 'utf-8');
  }

  /**
   * @returns {BugNote[]}
   */
  list() {
    let entries;
    try {
      entries = fs.readdirSync(this.rootPath, { withFileTypes: true });
    } catch (err) {
      return [];
    }
    const items = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !BUG_ID_PATTERN.test(entry.name)) continue;
      try {
        items.push(this.read(entry.name));
      } catch (err) {
        // A corrupted folder does not invalidate the rest of the inbox.
      }
    }
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return items;
  }

  /**
   * @param {string} id
   * @returns {void}
   */
  remove(id) {
    if (!BUG_ID_PATTERN.test(String(id || ''))) throw new Error('Incidencia no valida');
    fs.rmSync(this.folder(id), { recursive: true, force: true });
  }

  /**
   * @param {string} id
   * @returns {void}
   */
  createFolder(id) {
    if (!BUG_ID_PATTERN.test(String(id || ''))) throw new Error('Incidencia no valida');
    fs.mkdirSync(this.folder(id), { recursive: true });
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {string}
   */
  imagePath(id, filename) {
    return path.join(this.folder(id), filename).split(path.sep).join('/');
  }

  /**
   * Creates the folder of a bug when it does not exist and returns its path.
   * @param {string} id
   * @returns {string}
   */
  ensureFolder(id) {
    if (!BUG_ID_PATTERN.test(String(id || ''))) throw new Error('Incidencia no valida');
    fs.mkdirSync(this.folder(id), { recursive: true });
    return this.folder(id);
  }

  /**
   * @param {string} id
   * @param {BugImageInput} image
   * @param {number} index
   * @returns {string} the stored filename, or an empty string when invalid
   */
  saveImage(id, image, index) {
    const extension = bugImageExtension(image && image.type);
    if (!extension) return '';
    /** @type {ArrayBuffer | Uint8Array | undefined} */
    let bytes = image && image.bytes;
    // The clipboard and the file picker deliver an ArrayBuffer: it has to be
    // converted before its length can be checked.
    if (bytes && !(bytes instanceof Uint8Array)) {
      try {
        bytes = new Uint8Array(bytes);
      } catch (err) {
        return '';
      }
    }
    if (!bytes || !bytes.length || bytes.length > MAX_BUG_IMAGE_BYTES) return '';
    const filename = `img-${index}.${extension}`;
    fs.mkdirSync(this.folder(id), { recursive: true });
    fs.writeFileSync(path.join(this.folder(id), filename), Buffer.from(bytes));
    return filename;
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {void}
   */
  removeImage(id, filename) {
    if (!BUG_IMAGE_PATTERN.test(String(filename || ''))) throw new Error('Imagen no valida');
    try {
      fs.unlinkSync(path.join(this.folder(id), filename));
    } catch (err) {
      // The file was already gone.
    }
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {string}
   */
  readImageDataUrl(id, filename) {
    if (!BUG_ID_PATTERN.test(String(id || '')) || !BUG_IMAGE_PATTERN.test(String(filename || ''))) {
      throw new Error('Imagen no valida');
    }
    const extension = String(filename).split('.').pop();
    const mime = bugImageMime(extension);
    if (!mime) throw new Error('Formato de imagen no soportado');
    const bytes = fs.readFileSync(path.join(this.folder(id), filename));
    return `data:${mime};base64,${bytes.toString('base64')}`;
  }

  /**
   * @returns {BugDraft | null}
   */
  readDraft() {
    try {
      const raw = fs.readFileSync(this.draftPath(), 'utf-8');
      const draft = JSON.parse(raw);
      return {
        title: String((draft && draft.title) || ''),
        details: String((draft && draft.details) || ''),
        links: normalizeBugLinks(draft && draft.links),
        issueKey: String((draft && draft.issueKey) || ''),
      };
    } catch (err) {
      return null;
    }
  }

  /**
   * @param {BugDraft} draft
   * @returns {void}
   */
  writeDraft(draft) {
    fs.mkdirSync(this.rootPath, { recursive: true });
    fs.writeFileSync(this.draftPath(), JSON.stringify(draft, null, 2), 'utf-8');
  }

  /**
   * @returns {void}
   */
  clearDraft() {
    try {
      fs.rmSync(this.draftPath(), { force: true });
    } catch (err) {
      // There was no draft.
    }
  }
}

module.exports = { JsonBugRepository };
