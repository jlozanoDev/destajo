/**
 * Application ports for the bug inbox.
 *
 * @typedef {import('../../shared/contracts/ipc').BugDraft} BugDraft
 * @typedef {import('../../shared/contracts/ipc').BugImageInput} BugImageInput
 * @typedef {import('../../shared/contracts/ipc').BugNote} BugNote
 */

/**
 * @typedef {Object} BugRepository
 * @property {(id: string) => BugNote} read
 * @property {(note: BugNote) => void} write
 * @property {() => BugNote[]} list
 * @property {(id: string) => void} remove
 * @property {(id: string) => void} createFolder
 * @property {(id: string, filename: string) => string} imagePath
 * @property {(id: string) => string} ensureFolder
 * @property {(id: string, image: BugImageInput, index: number) => string} saveImage
 * @property {(id: string, filename: string) => void} removeImage
 * @property {(id: string, filename: string) => string} readImageDataUrl
 * @property {() => BugDraft | null} readDraft
 * @property {(draft: BugDraft) => void} writeDraft
 * @property {() => void} clearDraft
 */

/**
 * @typedef {Object} ClipboardPort
 * @property {(text: string) => void} writeText
 * @property {() => string} readText
 */

module.exports = {};
