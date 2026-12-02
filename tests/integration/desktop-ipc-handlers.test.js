import { describe, expect, it } from 'vitest'
import { ElectronShellPort } from '../../src/frameworks/electron/electron-shell-port.js'
import { registerClipboardHandlers } from '../../src/interface-adapters/ipc/clipboard-handlers.js'
import { registerNotificationHandlers } from '../../src/interface-adapters/ipc/notification-handlers.js'
import { registerShellHandlers } from '../../src/interface-adapters/ipc/shell-handlers.js'
import { registerUpdaterHandlers } from '../../src/interface-adapters/ipc/updater-handlers.js'

function createIpcMain() {
  const handlers = new Map()
  return {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    channels() {
      return [...handlers.keys()].sort()
    },
    async invoke(channel, payload) {
      const handler = handlers.get(channel)
      if (!handler) throw new Error(`sin handler registrado para ${channel}`)
      return handler({}, payload)
    },
  }
}

describe('desktop service IPC adapters', () => {
  it('registers clipboard reading and writing and returns false for invalid input or write failures', async () => {
    const ipcMain = createIpcMain()
    const writes = []
    let lastRead = ''
    registerClipboardHandlers({
      ipcMain,
      clipboard: {
        writeText(text) {
          writes.push(text)
        },
        readText() {
          return lastRead
        },
      },
    })

    expect(ipcMain.channels()).toEqual(['clipboard:readText', 'clipboard:writeText'])
    await expect(ipcMain.invoke('clipboard:writeText', 'texto')).resolves.toBe(true)
    await expect(ipcMain.invoke('clipboard:writeText', 42)).resolves.toBe(false)
    expect(writes).toEqual(['texto'])
    await expect(ipcMain.invoke('clipboard:readText')).resolves.toBe('')

    lastRead = 'texto leído'
    await expect(ipcMain.invoke('clipboard:readText')).resolves.toBe('texto leído')

    const failingIpc = createIpcMain()
    registerClipboardHandlers({
      ipcMain: failingIpc,
      clipboard: { writeText: () => { throw new Error('sin portapapeles') } },
    })
    await expect(failingIpc.invoke('clipboard:writeText', 'texto')).resolves.toBe(false)
  })

  it('opens only safe external URLs and contains shell failures', async () => {
    const ipcMain = createIpcMain()
    const opened = []
    registerShellHandlers({
      ipcMain,
      shell: new ElectronShellPort({
        shell: { openExternal: async (url) => { opened.push(url) } },
      }),
    })

    expect(ipcMain.channels()).toEqual(['shell:openExternal'])
    await expect(ipcMain.invoke('shell:openExternal', 'https://example.com')).resolves.toBe(true)
    await expect(ipcMain.invoke('shell:openExternal', 'file:///tmp/example')).resolves.toBe(false)
    expect(opened).toEqual(['https://example.com'])

    const failingIpc = createIpcMain()
    registerShellHandlers({
      ipcMain: failingIpc,
      shell: new ElectronShellPort({
        shell: { openExternal: async () => { throw new Error('no se pudo abrir') } },
      }),
    })
    await expect(failingIpc.invoke('shell:openExternal', 'https://example.com')).resolves.toBe(false)
  })

  it('passes notification payloads to the notifier and returns its boolean result', async () => {
    const ipcMain = createIpcMain()
    const received = []
    registerNotificationHandlers({
      ipcMain,
      notifier: {
        notify(payload) {
          received.push(payload)
          return true
        },
      },
    })

    expect(ipcMain.channels()).toEqual(['notify'])
    await expect(
      ipcMain.invoke('notify', { title: 'Aviso', body: 'Texto', url: 'https://example.com' })
    ).resolves.toBe(true)
    await expect(ipcMain.invoke('notify', null)).resolves.toBe(true)
    expect(received).toEqual([
      { title: 'Aviso', body: 'Texto', url: 'https://example.com' },
      { title: undefined, body: undefined, url: undefined },
    ])

    const failingIpc = createIpcMain()
    registerNotificationHandlers({
      ipcMain: failingIpc,
      notifier: { notify: () => { throw new Error('notificación no disponible') } },
    })
    await expect(failingIpc.invoke('notify', {})).resolves.toBe(false)
  })

  it('returns updater results and converts rejected checks into an IPC result', async () => {
    const ipcMain = createIpcMain()
    const expected = { updateInfo: null, message: 'Ya tienes la ultima version' }
    registerUpdaterHandlers({ ipcMain, updater: { check: async () => expected } })

    expect(ipcMain.channels()).toEqual(['updater:check'])
    await expect(ipcMain.invoke('updater:check')).resolves.toBe(expected)

    const failingIpc = createIpcMain()
    registerUpdaterHandlers({
      ipcMain: failingIpc,
      updater: { check: async () => { throw new Error('offline') } },
    })
    await expect(failingIpc.invoke('updater:check')).resolves.toEqual({
      updateInfo: null,
      error: 'offline',
    })
  })
})
