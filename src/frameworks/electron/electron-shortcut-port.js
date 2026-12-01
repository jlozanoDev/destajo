const {
  DEFAULT_BUG_HOTKEY,
  normalizeAccelerator,
  hotkeyLabel,
} = require('../../domain/entities/config');

/**
 * @typedef {import('../../application/ports/config-repository').ShortcutPort} ShortcutPort
 * @typedef {import('../../application/ports/config-repository').ShortcutRegistration} ShortcutRegistration
 */

/**
 * Registers the global capture shortcut with Electron.
 *
 * The previous combination is restored when the new one cannot be registered,
 * so the user never loses the capture shortcut.
 */
class ElectronShortcutPort {
  /**
   * @param {Object} dependencies
   * @param {import('electron').GlobalShortcut | null | undefined} dependencies.globalShortcut
   * @param {() => void} dependencies.onActivate
   */
  constructor({ globalShortcut, onActivate }) {
    this.globalShortcut = globalShortcut;
    this.onActivate = onActivate;
    this.activeAccelerator = '';
  }

  /**
   * @param {string} accelerator
   * @returns {ShortcutRegistration}
   */
  apply(accelerator) {
    const target = normalizeAccelerator(accelerator) || DEFAULT_BUG_HOTKEY;
    if (!this.globalShortcut || typeof this.globalShortcut.register !== 'function') {
      this.activeAccelerator = '';
      return { ok: true, accelerator: target };
    }
    if (
      this.activeAccelerator === target &&
      typeof this.globalShortcut.isRegistered === 'function' &&
      this.globalShortcut.isRegistered(target)
    ) {
      return { ok: true, accelerator: target };
    }

    const previous = this.activeAccelerator;
    if (previous) {
      try {
        this.globalShortcut.unregister(previous);
      } catch (err) {
        // The shortcut was not registered anymore.
      }
      this.activeAccelerator = '';
    }

    let registered = false;
    try {
      registered = this.globalShortcut.register(target, () => this.onActivate());
    } catch (err) {
      registered = false;
    }

    if (registered) {
      this.activeAccelerator = target;
      return { ok: true, accelerator: target };
    }

    if (previous) {
      try {
        if (this.globalShortcut.register(previous, () => this.onActivate())) {
          this.activeAccelerator = previous;
        }
      } catch (err) {
        // Without a shortcut the tray menu stays available.
      }
    }
    return {
      ok: false,
      accelerator: this.activeAccelerator,
      error: `No se pudo registrar ${hotkeyLabel(target)}; puede estar ocupado por otra aplicacion.`,
    };
  }

  /**
   * @param {string} accelerator
   * @returns {void}
   */
  restore(accelerator) {
    this.apply(accelerator);
  }

  /**
   * @returns {string}
   */
  active() {
    return this.activeAccelerator;
  }

  /**
   * @returns {boolean}
   */
  isActive() {
    return Boolean(
      this.activeAccelerator &&
        this.globalShortcut &&
        typeof this.globalShortcut.isRegistered === 'function' &&
        this.globalShortcut.isRegistered(this.activeAccelerator)
    );
  }
}

module.exports = { ElectronShortcutPort };
