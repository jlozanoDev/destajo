import { describe, expect, it } from 'vitest'
import { ElectronAppEnvironment } from '../../src/frameworks/electron/electron-app-environment.js'
import { ElectronClipboardPort } from '../../src/frameworks/electron/electron-clipboard-port.js'
import { ElectronShortcutPort } from '../../src/frameworks/electron/electron-shortcut-port.js'

/**
 * A globalShortcut double that records the registrations.
 *
 * @param {{ failing?: string }} options
 * @returns {any}
 */
function createGlobalShortcut(options = {}) {
  const registered = new Map()
  return {
    registered,
    register(accelerator, callback) {
      if (options.failing === accelerator) return false
      registered.set(accelerator, callback)
      return true
    },
    unregister(accelerator) {
      registered.delete(accelerator)
    },
    unregisterAll() {
      registered.clear()
    },
    isRegistered(accelerator) {
      return registered.has(accelerator)
    },
  }
}

describe('Electron shortcut port', () => {
  it('registers the accelerator and keeps it active', () => {
    const globalShortcut = createGlobalShortcut()
    const port = new ElectronShortcutPort({ globalShortcut, onActivate: () => {} })

    const result = port.apply('Control+Alt+J')

    expect(result).toEqual({ ok: true, accelerator: 'Control+Alt+J' })
    expect(globalShortcut.registered.has('Control+Alt+J')).toBe(true)
    expect(port.active()).toBe('Control+Alt+J')
    expect(port.isActive()).toBe(true)
  })

  it('restores the previous accelerator when the new one cannot be registered', () => {
    const globalShortcut = createGlobalShortcut({ failing: 'Control+Alt+K' })
    const port = new ElectronShortcutPort({ globalShortcut, onActivate: () => {} })

    port.apply('Control+Alt+J')
    const result = port.apply('Control+Alt+K')

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/No se pudo registrar/)
    expect(port.active()).toBe('Control+Alt+J')
    expect(globalShortcut.registered.has('Control+Alt+J')).toBe(true)
    expect(globalShortcut.registered.has('Control+Alt+K')).toBe(false)
  })

  it('keeps working when Electron has no global shortcut module', () => {
    const port = new ElectronShortcutPort({ globalShortcut: null, onActivate: () => {} })

    expect(port.apply('Control+Alt+J')).toEqual({
      ok: true,
      accelerator: 'Control+Alt+J',
    })
    expect(port.isActive()).toBe(false)
  })

  it('activates the callback when the shortcut is pressed', () => {
    const globalShortcut = createGlobalShortcut()
    let activations = 0
    const port = new ElectronShortcutPort({
      globalShortcut,
      onActivate: () => {
        activations += 1;
      },
    })

    port.apply('Control+Alt+J')
    globalShortcut.registered.get('Control+Alt+J')()

    expect(activations).toBe(1)
  })
})

describe('Electron clipboard port', () => {
  it('writes and reads the clipboard', () => {
    let value = ''
    const port = new ElectronClipboardPort({
      writeText: (text) => {
        value = text;
      },
      readText: () => value,
    })

    port.writeText('# Un fallo')

    expect(port.readText()).toBe('# Un fallo')
  })
})

describe('Electron app environment', () => {
  it('configures the updater feed', () => {
    let configured = 0
    const environment = new ElectronAppEnvironment({
      app: { isPackaged: true },
      configureUpdaterFeed: () => {
        configured += 1;
      },
    })

    environment.configureUpdater()

    expect(configured).toBe(1)
  })

  it('enables the autostart entry only in a packaged application', () => {
    const calls = []
    const packaged = new ElectronAppEnvironment({
      app: {
        isPackaged: true,
        setLoginItemSettings: (options) => calls.push(options),
      },
      configureUpdaterFeed: () => {},
    })
    const development = new ElectronAppEnvironment({
      app: {
        isPackaged: false,
        setLoginItemSettings: (options) => calls.push(options),
      },
      configureUpdaterFeed: () => {},
    })

    packaged.setStartAtLogin(true)
    development.setStartAtLogin(true)

    expect(calls).toEqual([{ openAtLogin: true }])
  })
})
