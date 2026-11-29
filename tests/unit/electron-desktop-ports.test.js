import { afterEach, describe, expect, it, vi } from 'vitest'
import path from 'node:path'
import { ElectronNotifierPort } from '../../src/frameworks/electron/electron-notifier-port.js'
import { ElectronShellPort } from '../../src/frameworks/electron/electron-shell-port.js'
import { ElectronUpdaterPort } from '../../src/frameworks/electron/electron-updater-port.js'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Electron notifier port', () => {
  it('uses the defaults and icon, and opens its optional URL on click', () => {
    const notificationEvents = {}
    const notificationOptions = []
    let shown = 0
    class Notification {
      static isSupported() {
        return true
      }

      constructor(options) {
        notificationOptions.push(options)
      }

      on(event, handler) {
        notificationEvents[event] = handler
      }

      show() {
        shown += 1
      }
    }
    const opened = []
    const port = new ElectronNotifierPort({
      Notification,
      shellPort: new ElectronShellPort({
        shell: { openExternal: async (url) => { opened.push(url) } },
      }),
      iconPath: 'assets/icon.png',
    })

    expect(port.notify({ url: 'https://example.com' })).toBe(true)
    expect(notificationOptions).toEqual([
      { title: 'desTajo', body: '', icon: 'assets/icon.png' },
    ])
    expect(shown).toBe(1)

    notificationEvents.click()
    expect(opened).toEqual(['https://example.com'])
  })

  it('does not open an unsafe URL when the notification is clicked', () => {
    const notificationEvents = {}
    class Notification {
      static isSupported() {
        return true
      }

      constructor() {}

      on(event, handler) {
        notificationEvents[event] = handler
      }

      show() {}
    }
    const opened = []
    const port = new ElectronNotifierPort({
      Notification,
      shellPort: new ElectronShellPort({
        shell: { openExternal: async (url) => { opened.push(url) } },
      }),
      iconPath: 'icon.png',
    })

    port.notify({ url: 'file:///C:/Windows/System32/calc.exe' })

    notificationEvents.click()
    expect(opened).toEqual([])
  })

  it('passes provided text and does not install a click handler without a URL', () => {
    const optionsSeen = []
    class Notification {
      static isSupported() {
        return true
      }

      constructor(options) {
        optionsSeen.push(options)
      }

      on() {
        throw new Error('Unexpected click handler')
      }

      show() {}
    }
    const port = new ElectronNotifierPort({
      Notification,
      shellPort: { openExternal: () => {} },
      iconPath: 'icon.png',
    })

    expect(port.notify({ title: 'Aviso', body: 'Texto' })).toBe(true)
    expect(optionsSeen).toEqual([{ title: 'Aviso', body: 'Texto', icon: 'icon.png' }])
  })

  it('returns false when desktop notifications are unsupported', () => {
    let constructed = false
    class Notification {
      static isSupported() {
        return false
      }

      constructor() {
        constructed = true
      }
    }
    const port = new ElectronNotifierPort({
      Notification,
      shellPort: { openExternal: () => {} },
      iconPath: 'icon.png',
    })

    expect(port.notify({})).toBe(false)
    expect(constructed).toBe(false)
  })
})

describe('Electron shell port', () => {
  it('delegates external URL opening to the injected shell', async () => {
    const opened = []
    const port = new ElectronShellPort({
      shell: {
        openExternal: async (url) => {
          opened.push(url)
        },
      },
    })

    await expect(port.openExternal('https://example.com')).resolves.toBe(true)
    expect(opened).toEqual(['https://example.com'])
  })

  it('refuses to open a URL that is not http or https', async () => {
    const opened = []
    const port = new ElectronShellPort({
      shell: {
        openExternal: async (url) => {
          opened.push(url)
        },
      },
    })

    await expect(port.openExternal('file:///tmp/example')).resolves.toBe(false)
    await expect(port.openExternal('javascript:alert(1)')).resolves.toBe(false)
    await expect(port.openExternal('not a url')).resolves.toBe(false)
    expect(opened).toEqual([])
  })

  it('opens only folders inside the allowed root', async () => {
    const root = path.resolve('/tmp/destajo-bugs')
    const opened = []
    const port = new ElectronShellPort({
      shell: {
        openExternal: async (url) => {
          opened.push(url)
        },
        openPath: async (folder) => {
          opened.push(folder)
          return ''
        },
      },
      openPathRoot: root,
    })

    const inside = path.join(root, 'b-20261128120000-abcd')
    await expect(port.openPath(inside)).resolves.toBe(true)
    expect(opened).toEqual([inside])

    await expect(port.openPath(path.resolve('/tmp/destajo-other'))).resolves.toBe(false)
    await expect(port.openPath(path.join(root, '..', 'evil'))).resolves.toBe(false)
    await expect(port.openPath(root)).resolves.toBe(false)
    await expect(port.openPath('')).resolves.toBe(false)
    expect(opened).toEqual([inside])
  })

  it('reports that the folder could not be opened by the system', async () => {
    const root = path.resolve('/tmp/destajo-bugs')
    const port = new ElectronShellPort({
      shell: {
        openExternal: async () => {},
        openPath: async () => 'no se pudo abrir la carpeta',
      },
      openPathRoot: root,
    })

    await expect(port.openPath(path.join(root, 'b-1'))).resolves.toBe(false)
  })
})

describe('Electron updater port', () => {
  function createUpdater(checkForUpdates = vi.fn().mockResolvedValue({})) {
    const listeners = new Map()
    const feeds = []
    const installs = []
    return {
      listeners,
      feeds,
      installs,
      autoUpdater: {
        on: (event, handler) => listeners.set(event, handler),
        setFeedURL: (feed) => feeds.push(feed),
        checkForUpdates,
        quitAndInstall: (...args) => installs.push(args),
      },
    }
  }

  it('configures a trimmed generic feed or restores the default GitHub feed', () => {
    const custom = createUpdater()
    const customPort = new ElectronUpdaterPort({
      autoUpdater: custom.autoUpdater,
      isPackaged: false,
      sendStatus: () => {},
      notify: { notify: () => true },
    })
    customPort.configureFeed('  https://updates.example.com///  ')
    customPort.configureFeed('   ')

    expect(custom.feeds).toEqual([
      { provider: 'generic', url: 'https://updates.example.com/' },
      { provider: 'github', owner: 'jlozanoDev', repo: 'destajo' },
    ])
  })

  it('sets updater options, reports events, notifies, installs and polls every six hours', () => {
    vi.useFakeTimers()
    const checkForUpdates = vi.fn().mockRejectedValue(new Error('offline'))
    const updater = createUpdater(checkForUpdates)
    const statuses = []
    const notifications = []
    const port = new ElectronUpdaterPort({
      autoUpdater: updater.autoUpdater,
      isPackaged: true,
      sendStatus: (status) => statuses.push(status),
      notify: { notify: (payload) => notifications.push(payload) },
      updateUrl: 'https://updates.example.com',
    })

    port.setup()

    expect(updater.autoUpdater.autoDownload).toBe(true)
    expect(updater.autoUpdater.autoInstallOnAppQuit).toBe(true)
    expect(updater.feeds).toEqual([
      { provider: 'generic', url: 'https://updates.example.com/' },
    ])
    expect(checkForUpdates).toHaveBeenCalledTimes(1)

    updater.listeners.get('update-available')({ version: '3.0.0' })
    updater.listeners.get('download-progress')({
      percent: 130.2,
      transferred: '12',
      total: '30',
      bytesPerSecond: '4',
    })
    updater.listeners.get('update-downloaded')({ version: '3.0.0' })

    expect(statuses).toEqual([
      { phase: 'available', version: '3.0.0' },
      {
        phase: 'progress',
        percent: 100,
        transferred: 12,
        total: 30,
        bytesPerSecond: 4,
      },
      { phase: 'downloaded', version: '3.0.0' },
    ])
    expect(notifications).toEqual([
      {
        title: 'Actualizacion disponible',
        body: 'Descargando desTajo 3.0.0...',
      },
      {
        title: 'Actualizacion lista',
        body: 'desTajo 3.0.0 se instalara ahora.',
      },
    ])
    expect(updater.installs).toEqual([[true, true]])

    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})
    updater.listeners.get('error')(new Error('fallo'))
    expect(statuses.at(-1)).toEqual({ phase: 'error', error: 'fallo' })
    expect(errorLog).toHaveBeenCalledWith('Error del actualizador:', 'fallo')

    vi.advanceTimersByTime(6 * 60 * 60 * 1000)
    expect(checkForUpdates).toHaveBeenCalledTimes(2)
  })

  it('does not poll outside a packaged app and reports the manual-check outcomes', async () => {
    const developmentUpdater = createUpdater()
    const developmentPort = new ElectronUpdaterPort({
      autoUpdater: developmentUpdater.autoUpdater,
      isPackaged: false,
      sendStatus: () => {},
      notify: { notify: () => true },
    })
    developmentPort.setup()
    await expect(developmentPort.check()).resolves.toEqual({
      updateInfo: null,
      message: 'Solo disponible en app empaquetada',
    })
    expect(developmentUpdater.autoUpdater.checkForUpdates).not.toHaveBeenCalled()

    const availableInfo = { version: '4.2.0' }
    const packagedUpdater = createUpdater(
      vi.fn().mockResolvedValue({ isUpdateAvailable: true, updateInfo: availableInfo })
    )
    const packagedPort = new ElectronUpdaterPort({
      autoUpdater: packagedUpdater.autoUpdater,
      isPackaged: true,
      sendStatus: () => {},
      notify: { notify: () => true },
    })
    await expect(packagedPort.check()).resolves.toEqual({
      updateInfo: availableInfo,
      message: 'Nueva version: 4.2.0',
    })

    packagedUpdater.autoUpdater.checkForUpdates.mockResolvedValue({
      isUpdateAvailable: false,
      updateInfo: availableInfo,
    })
    await expect(packagedPort.check()).resolves.toEqual({
      updateInfo: null,
      message: 'Ya tienes la ultima version',
    })

    packagedUpdater.autoUpdater.checkForUpdates.mockRejectedValue(new Error('sin conexión'))
    await expect(packagedPort.check()).resolves.toEqual({
      updateInfo: null,
      error: 'sin conexión',
    })
  })
})
