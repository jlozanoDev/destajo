import { expect, test, _electron as electron } from '@playwright/test'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * The Electron app keeps its configuration and its bug inbox under the
 * userData folder, and it migrates the legacy NotiJira folder from appData on
 * the first run. The profile is isolated here and the migration marker is
 * written upfront, so the suite never reads the profile of the developer and
 * never reaches a real Jira instance.
 *
 * @returns {Promise<{ app: import('@playwright/test').ElectronApplication, page: import('@playwright/test').Page, userDataDir: string, appDataDir: string }>}
 */
async function launchApp() {
  const userDataDir = await mkdtemp(join(tmpdir(), 'destajo-e2e-'))
  const appDataDir = await mkdtemp(join(tmpdir(), 'destajo-e2e-appdata-'))
  // The marker tells the app that the legacy folder was already handled.
  await writeFile(join(userDataDir, '.renamed-from-notijira'), 'e2e', 'utf-8')
  const app = await electron.launch({
    args: ['out/main/index.js', `--user-data-dir=${userDataDir}`],
    env: { ...process.env, APPDATA: appDataDir },
  })
  const page = await app.firstWindow()
  await page.waitForLoadState('domcontentloaded')
  return { app, page, userDataDir, appDataDir }
}

test.describe('desTajo desktop app', () => {
  /** @type {import('@playwright/test').ElectronApplication | null} */
  let app = null
  /** @type {import('@playwright/test').Page | null} */
  let page = null
  /** @type {string | null} */
  let userDataDir = null
  /** @type {string | null} */
  let appDataDir = null

  test.beforeEach(async () => {
    const launched = await launchApp()
    app = launched.app
    page = launched.page
    userDataDir = launched.userDataDir
    appDataDir = launched.appDataDir
  })

  test.afterEach(async () => {
    if (app) {
      await app.close()
      app = null
    }
    for (const dir of [userDataDir, appDataDir]) {
      if (dir) {
        await rm(dir, { recursive: true, force: true })
      }
    }
    userDataDir = null
    appDataDir = null
  })

  test('opens the main window with the desTajo title', async () => {
    await expect(page).toHaveTitle('desTajo')
    await expect(page.locator('.topbar')).toBeVisible()
    await expect(page.locator('#emptyState')).toBeVisible()
  })

  test('exposes the contracted bridge without Node.js access', async () => {
    const bridge = await page.evaluate(() => ({
      hasApi: typeof window.api === 'object' && window.api !== null,
      methods: Object.keys(window.api).sort(),
      hasRequire: typeof window.require !== 'undefined',
      hasProcess: typeof window.process !== 'undefined',
      hasIpcRenderer: typeof window.ipcRenderer !== 'undefined',
    }))

    expect(bridge.hasApi).toBe(true)
    expect(bridge.methods).toContain('getConfig')
    expect(bridge.methods).toContain('getNotifications')
    expect(bridge.methods).toContain('listBugs')
    expect(bridge.methods).toContain('openExternal')
    expect(bridge.hasRequire).toBe(false)
    expect(bridge.hasProcess).toBe(false)
    expect(bridge.hasIpcRenderer).toBe(false)
  })

  test('starts without the configuration of the developer', async () => {
    const config = await page.evaluate(() => window.api.getConfig())
    const bugs = await page.evaluate(() => window.api.listBugs())

    // The assertion never prints the configuration: it could hold a token.
    expect(config === null).toBe(true)
    expect(bugs.ok).toBe(true)
    expect(bugs.items).toEqual([])
  })

  test('applies the Tailwind theme tokens to the shell', async () => {
    const styles = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      const topbar = getComputedStyle(document.querySelector('.topbar'))
      return {
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        bodyColor: getComputedStyle(document.body).color,
        primary: root.getPropertyValue('--color-primary').trim(),
        topbarDisplay: topbar.display,
        topbarPaddingLeft: topbar.paddingLeft,
        topbarPaddingTop: topbar.paddingTop,
      }
    })

    expect(styles.bodyBackground).toBe('rgb(11, 15, 13)')
    expect(styles.bodyColor).toBe('rgb(228, 243, 233)')
    expect(styles.primary).toBe('#6ee787')
    expect(styles.topbarDisplay).toBe('flex')
    expect(styles.topbarPaddingTop).toBe('12px')
    // The window opens at 1100px, so the `lg` breakpoint is active.
    expect(styles.topbarPaddingLeft).toBe('20px')
  })

  test('tightens the shell spacing on a narrow window', async () => {
    await app.evaluate(async ({ BrowserWindow }) => {
      const main = BrowserWindow.getAllWindows()[0]
      main.setSize(900, 600)
    })

    const narrow = await page.evaluate(() => {
      const topbar = getComputedStyle(document.querySelector('.topbar'))
      const content = getComputedStyle(document.querySelector('.content'))
      return {
        topbarPaddingLeft: topbar.paddingLeft,
        contentPaddingLeft: content.paddingLeft,
      }
    })

    expect(narrow.topbarPaddingLeft).toBe('16px')
    expect(narrow.contentPaddingLeft).toBe('16px')
  })

  test('opens the settings modal when there is no configuration', async () => {
    // Without a profile the app opens the settings on its own.
    await expect(page.locator('#modal')).toBeVisible()
    await expect(page.locator('#baseUrl')).toBeVisible()
    await expect(page.locator('#email')).toBeVisible()

    await page.click('#settingsBackBtn')
    await expect(page.locator('#modal')).toBeHidden()

    await page.click('#settingsBtn')
    await expect(page.locator('#modal')).toBeVisible()

    await page.click('#settingsBackBtn')
    await expect(page.locator('#modal')).toBeHidden()
  })

  test('captures a bug in the capture window and lists it in the inbox', async () => {
    // The settings modal opens on its own when there is no configuration.
    await page.click('#settingsBackBtn')
    await expect(page.locator('#modal')).toBeHidden()

    await page.click('#bugsBtn')
    await expect(page.locator('#bugsModal')).toBeVisible()

    await page.click('#bugNewBtn')
    const capture = await app.waitForEvent('window')
    await capture.waitForLoadState('domcontentloaded')
    await expect(capture).toHaveTitle('Capturar incidencia')
    await capture.fill('#titleInput', 'Error de prueba E2E')
    await capture.click('#saveBtn')

    // The capture window is reused: saving hides it instead of destroying it.
    await expect
      .poll(async () =>
        app.evaluate(async ({ BrowserWindow }) =>
          BrowserWindow.getAllWindows().some(
            (win) => win.getTitle() === 'Capturar incidencia' && win.isVisible()
          )
        )
      )
      .toBe(false)

    const bugs = await page.evaluate(() => window.api.listBugs())
    expect(bugs.ok).toBe(true)
    expect(bugs.items.map((item) => item.title)).toContain('Error de prueba E2E')

    await page.click('#bugsCloseBtn')
    await page.click('#bugsBtn')
    await expect(page.locator('#bugList .bug-item').first()).toContainText(
      'Error de prueba E2E'
    )
  })

  test('keeps the captured bug inside the isolated user data folder', async () => {
    const userData = await app.evaluate(async ({ app: electronApp }) =>
      electronApp.getPath('userData')
    )

    expect(userData).toContain('destajo-e2e-')
    expect(userData).toBe(userDataDir)
  })
})
