const {
  BUG_IMAGE_PATTERN,
  MAX_BUG_DETAILS,
  MAX_BUG_IMAGES,
  MAX_BUG_TITLE,
  bugImageExtension,
  bugToMarkdown,
  newBugId,
  normalizeBugLinks,
  normalizeBugNote,
} = require('../../domain/entities/bug');
const { issueKeyFromText } = require('../../domain/entities/issue');

/**
 * @typedef {import('../../shared/contracts/ipc').BugChanges} BugChanges
 * @typedef {import('../../shared/contracts/ipc').BugCreateRequest} BugCreateRequest
 * @typedef {import('../../shared/contracts/ipc').BugDraft} BugDraft
 * @typedef {import('../../shared/contracts/ipc').BugImageInput} BugImageInput
 * @typedef {import('../../shared/contracts/ipc').BugNote} BugNote
 * @typedef {import('../ports/bug-repository').BugRepository} BugRepository
 * @typedef {import('../ports/bug-repository').ClipboardPort} ClipboardPort
 * @typedef {import('../services/issue-context').IssueContext} IssueContext
 */

/**
 * @returns {string} the current timestamp
 */
function defaultClock() {
  return new Date().toISOString();
}

/**
 * Lists every captured bug, newest first.
 */
class ListBugs {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @returns {BugNote[]}
   */
  execute() {
    return this.repository.list();
  }
}

/**
 * Creates a bug from the capture window payload.
 */
class CreateBug {
  /**
   * @param {Object} dependencies
   * @param {BugRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {BugCreateRequest} payload
   * @returns {{ note: BugNote, failed: number }}
   */
  execute(payload) {
    const input = payload || {};
    const title = String(input.title || '').trim();
    if (!title) throw new Error('El titulo de la incidencia es obligatorio');

    const now = this.clock();
    const id = newBugId();
    const note = normalizeBugNote(
      {
        id,
        title,
        details: input.details,
        links: input.links,
        issueKey: input.issueKey,
        state: 'new',
        createdAt: now,
        updatedAt: now,
      },
      id
    );

    this.repository.createFolder(note.id);
    let failed = 0;
    const images = Array.isArray(input.images) ? input.images.slice(0, MAX_BUG_IMAGES) : [];
    images.forEach((image, position) => {
      const filename = this.repository.saveImage(note.id, image, position + 1);
      if (filename) note.images.push(filename);
      else failed += 1;
    });

    this.repository.write(note);
    return { note, failed };
  }
}

/**
 * Applies a patch to a stored bug.
 */
class UpdateBug {
  /**
   * @param {Object} dependencies
   * @param {BugRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {string} id
   * @param {BugChanges} changes
   * @returns {BugNote}
   */
  execute(id, changes) {
    const note = this.repository.read(id);
    const patch = changes && typeof changes === 'object' ? changes : {};

    if (patch.title !== undefined) {
      const title = String(patch.title || '').trim();
      if (!title) throw new Error('El titulo de la incidencia es obligatorio');
      note.title = title.slice(0, MAX_BUG_TITLE);
    }
    if (patch.details !== undefined) {
      note.details = String(patch.details || '').slice(0, MAX_BUG_DETAILS);
    }
    if (patch.links !== undefined) note.links = normalizeBugLinks(patch.links);
    if (patch.issueKey !== undefined) note.issueKey = issueKeyFromText(patch.issueKey || '');

    if (patch.state !== undefined) {
      if (!['new', 'created', 'archived'].includes(patch.state)) throw new Error('Estado no valido');
      if (patch.state === 'created') {
        const jiraKey = issueKeyFromText(
          patch.jiraKey !== undefined ? patch.jiraKey : note.jiraKey
        );
        if (!jiraKey) throw new Error('Escribe la clave de Jira, por ejemplo CLIN-530');
        note.jiraKey = jiraKey;
        note.state = 'created';
        note.createdJiraAt = this.clock();
      } else {
        note.state = patch.state;
        if (patch.state === 'new') {
          note.jiraKey = '';
          note.createdJiraAt = null;
        }
      }
    } else if (patch.jiraKey !== undefined) {
      note.jiraKey = issueKeyFromText(patch.jiraKey || '');
    }

    note.updatedAt = this.clock();
    this.repository.write(note);
    return note;
  }
}

/**
 * Deletes a bug and its folder.
 */
class DeleteBug {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @returns {void}
   */
  execute(id) {
    this.repository.remove(id);
  }
}

/**
 * Attaches an image to an existing bug.
 */
class AddBugImage {
  /**
   * @param {Object} dependencies
   * @param {BugRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {string} id
   * @param {BugImageInput} image
   * @returns {{ note: BugNote, filename: string }}
   */
  execute(id, image) {
    const note = this.repository.read(id);
    if (note.images.length >= MAX_BUG_IMAGES) {
      throw new Error(`Cada incidencia admite como maximo ${MAX_BUG_IMAGES} imagenes`);
    }
    let index = note.images.length + 1;
    while (note.images.includes(`img-${index}.${bugImageExtension((image && image.type) || '')}`)) {
      index += 1;
    }
    const filename = this.repository.saveImage(id, image, index);
    if (!filename) throw new Error('La imagen no es valida o supera los 10 MB');
    note.images.push(filename);
    note.updatedAt = this.clock();
    this.repository.write(note);
    return { note, filename };
  }
}

/**
 * Detaches an image from a bug.
 */
class RemoveBugImage {
  /**
   * @param {Object} dependencies
   * @param {BugRepository} dependencies.repository
   * @param {() => string} [dependencies.clock]
   */
  constructor({ repository, clock = defaultClock }) {
    this.repository = repository;
    this.clock = clock;
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {BugNote}
   */
  execute(id, filename) {
    if (!BUG_IMAGE_PATTERN.test(String(filename || ''))) throw new Error('Imagen no valida');
    const note = this.repository.read(id);
    note.images = note.images.filter((item) => item !== filename);
    note.updatedAt = this.clock();
    this.repository.write(note);
    this.repository.removeImage(id, filename);
    return note;
  }
}

/**
 * Reads an image as a data URL for the renderer thumbnail.
 */
class ReadBugImage {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @param {string} filename
   * @returns {string}
   */
  execute(id, filename) {
    return this.repository.readImageDataUrl(id, filename);
  }
}

/**
 * Renders a bug as Markdown.
 */
class BuildBugMarkdown {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @param {string} id
   * @returns {string}
   */
  execute(id) {
    const note = this.repository.read(id);
    const imagePaths = note.images.map((filename) =>
      this.repository.imagePath(note.id, filename)
    );
    return bugToMarkdown(note, imagePaths);
  }
}

/**
 * Copies a bug as Markdown to the clipboard.
 */
class CopyBugMarkdown {
  /**
   * @param {Object} dependencies
   * @param {BuildBugMarkdown} dependencies.buildMarkdown
   * @param {ClipboardPort} dependencies.clipboard
   */
  constructor({ buildMarkdown, clipboard }) {
    this.buildMarkdown = buildMarkdown;
    this.clipboard = clipboard;
  }

  /**
   * @param {string} id
   * @returns {{ chars: number }}
   */
  execute(id) {
    const markdown = this.buildMarkdown.execute(id);
    this.clipboard.writeText(markdown);
    return { chars: markdown.length };
  }
}

/**
 * Copies the absolute paths of the images of a bug.
 */
class CopyBugImagePaths {
  /**
   * @param {Object} dependencies
   * @param {BugRepository} dependencies.repository
   * @param {ClipboardPort} dependencies.clipboard
   */
  constructor({ repository, clipboard }) {
    this.repository = repository;
    this.clipboard = clipboard;
  }

  /**
   * @param {string} id
   * @returns {{ count: number }}
   */
  execute(id) {
    const note = this.repository.read(id);
    if (!note.images.length) throw new Error('La incidencia no tiene imagenes');
    const paths = note.images.map((filename) => this.repository.imagePath(note.id, filename));
    this.clipboard.writeText(paths.join('\n'));
    return { count: note.images.length };
  }
}

/**
 * Reads the draft left behind by the capture window.
 */
class GetBugDraft {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @returns {BugDraft | null}
   */
  execute() {
    return this.repository.readDraft();
  }
}

/**
 * Stores the draft left behind by the capture window.
 */
class SaveBugDraft {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @param {BugDraft} draft
   * @returns {boolean}
   */
  execute(draft) {
    if (!draft || typeof draft !== 'object') return false;
    const title = String(draft.title || '');
    const details = String(draft.details || '');
    const links = normalizeBugLinks(draft.links);
    const issueKey = String(draft.issueKey || '');
    if (!title.trim() && !details.trim() && !links.length && !issueKey.trim()) {
      this.repository.clearDraft();
      return false;
    }
    this.repository.writeDraft({ title, details, links, issueKey });
    return true;
  }
}

/**
 * Removes the capture draft.
 */
class ClearBugDraft {
  /**
   * @param {BugRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * @returns {void}
   */
  execute() {
    this.repository.clearDraft();
  }
}

/**
 * Context offered to the capture window: the last issue opened in the copy
 * flow and a lone URL in the clipboard.
 */
class GetBugContext {
  /**
   * @param {Object} dependencies
   * @param {IssueContext} dependencies.issueContext
   * @param {ClipboardPort} dependencies.clipboard
   */
  constructor({ issueContext, clipboard }) {
    this.issueContext = issueContext;
    this.clipboard = clipboard;
  }

  /**
   * @returns {{ issueKey: string, clipboardUrl: string }}
   */
  execute() {
    return {
      issueKey: this.issueContext.current(),
      clipboardUrl: this.clipboardUrl(),
    };
  }

  /**
   * @returns {string}
   */
  clipboardUrl() {
    try {
      const text = this.clipboard.readText().trim();
      if (!/^https?:\/\/\S+$/i.test(text)) return '';
      const parsed = new URL(text);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? text : '';
    } catch (err) {
      return '';
    }
  }
}

/**
 * Opens the folder of a bug in the file explorer. The repository validates
 * the identifier and creates the folder, and the shell port decides whether
 * the folder may be handed to the operating system.
 */
class OpenBugFolder {
  /**
   * @param {Object} dependencies
   * @param {import('../ports/bug-repository').BugRepository} dependencies.repository
   * @param {import('../ports/desktop-services').ShellPort} dependencies.shell
   */
  constructor({ repository, shell }) {
    this.repository = repository;
    this.shell = shell;
  }

  /**
   * @param {string} id
   * @returns {Promise<boolean>} true when the folder was opened
   */
  async execute(id) {
    const folder = this.repository.ensureFolder(id);
    return this.shell.openPath(folder);
  }
}

module.exports = {
  AddBugImage,
  BuildBugMarkdown,
  ClearBugDraft,
  CopyBugImagePaths,
  CopyBugMarkdown,
  CreateBug,
  DeleteBug,
  GetBugContext,
  GetBugDraft,
  ListBugs,
  OpenBugFolder,
  ReadBugImage,
  RemoveBugImage,
  SaveBugDraft,
  UpdateBug,
};
