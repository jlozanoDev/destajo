import { expect, test, _electron as electron } from '@playwright/test'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * Isolated Electron profile, same as app.spec.js: never reads the developer
 * profile and never reaches a real Jira instance.
 */
async function launchApp() {
  const userDataDir = await mkdtemp(join(tmpdir(), 'destajo-e2e-'))
  const appDataDir = await mkdtemp(join(tmpdir(), 'destajo-e2e-appdata-'))
  await writeFile(join(userDataDir, '.renamed-from-notijira'), 'e2e', 'utf-8')
  const app = await electron.launch({
    args: ['out/main/index.js', `--user-data-dir=${userDataDir}`],
    env: { ...process.env, APPDATA: appDataDir },
  })
  const page = await app.firstWindow()
  await page.waitForLoadState('domcontentloaded')
  return { app, page, userDataDir, appDataDir }
}

/**
 * Opens the task capture window the same way production does (the built HTML
 * plus its preload) and then pushes `task-capture:shown`, which is exactly what
 * the main process sends every time the window is shown. That second push is
 * what used to run initSelect2() on an already-initialized DOM and break the
 * dropdown, so the test reproduces the real lifecycle instead of a single boot.
 */
async function openTaskCaptureWindow(app) {
  const root = process.cwd()
  const windowPromise = app.waitForEvent('window')
  await app.evaluate(
    async ({ BrowserWindow }, { htmlPath, preloadPath }) => {
      const win = new BrowserWindow({
        width: 720,
        height: 850,
        show: true,
        webPreferences: {
          preload: preloadPath,
          contextIsolation: true,
          nodeIntegration: false,
        },
      })
      globalThis.__captureWin = win
      await win.loadFile(htmlPath)
    },
    {
      htmlPath: join(root, 'out', 'renderer', 'task-capture', 'index.html'),
      preloadPath: join(root, 'out', 'preload', 'task-capture.js'),
    }
  )
  const capture = await windowPromise
  await capture.waitForLoadState('domcontentloaded')

  // Reproduce the production "window shown again" push. Before the guard this
  // re-ran setupSelect2() and bound the click handler twice, so opening the
  // dropdown toggled it open then immediately closed.
  await app.evaluate(() => {
    globalThis.__captureWin.webContents.send('task-capture:shown')
  })

  return capture
}

test.describe('task capture ds-select2', () => {
  /** @type {import('@playwright/test').ElectronApplication | null} */
  let app = null
  /** @type {import('@playwright/test').Page | null} */
  let page = null
  let userDataDir = null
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
      if (dir) await rm(dir, { recursive: true, force: true })
    }
    userDataDir = null
    appDataDir = null
  })

  test('the task dropdown opens and stays open after the shown push', async () => {
    await page.evaluate(() => window.api.createTask({ title: 'Tarea e2e select2' }))

    const capture = await openTaskCaptureWindow(app)

    // Wait for loadTasks() to populate the native select.
    await expect
      .poll(async () =>
        capture.evaluate(() =>
          Array.from(document.querySelectorAll('#taskSelect option')).map(
            (option) => option.textContent
          )
        )
      )
      .toContain('Tarea e2e select2')

    const wrapper = '.ds-select2-wrapper:has(#taskSelect)'
    await capture.click(`${wrapper} .ds-select2`)

    // The real regression: with a duplicate click handler the toggle opens and
    // closes in the same tick, so the `open` class never survives.
    await expect(capture.locator(`${wrapper} .ds-select2`)).toHaveClass(/open/)
    await expect(capture.locator(`${wrapper} .ds-select2-options`)).toBeVisible()

    const optionTexts = await capture.$$eval(
      `${wrapper} .ds-select2-option`,
      (nodes) => nodes.map((node) => node.textContent)
    )
    expect(optionTexts).toContain('Tarea e2e select2')
    expect(optionTexts).toContain('＋ Crear tarea nueva')
  })

  test('choosing a task from the dropdown selects it in the native select', async () => {
    await page.evaluate(() => window.api.createTask({ title: 'Tarea elegible' }))

    const capture = await openTaskCaptureWindow(app)

    await expect
      .poll(async () =>
        capture.evaluate(() =>
          Array.from(document.querySelectorAll('#taskSelect option')).map(
            (option) => option.textContent
          )
        )
      )
      .toContain('Tarea elegible')

    const wrapper = '.ds-select2-wrapper:has(#taskSelect)'
    await capture.click(`${wrapper} .ds-select2`)
    await capture.click(
      `${wrapper} .ds-select2-option:has-text("Tarea elegible")`
    )

    // Selecting must collapse the dropdown, not reopen it.
    await expect(capture.locator(`${wrapper} .ds-select2`)).not.toHaveClass(/open/)
    await expect(capture.locator(`${wrapper} .ds-select2-options`)).toBeHidden()

    const selected = await capture.evaluate(() => {
      const select = document.getElementById('taskSelect')
      return {
        value: select.value,
        selectedText: select.options[select.selectedIndex]?.textContent,
      }
    })

    expect(selected.selectedText).toBe('Tarea elegible')
    expect(selected.value).not.toBe('')
  })

  test('the code type dropdown lists every option', async () => {
    await page.evaluate(() => window.api.createTask({ title: 'Tarea con panel' }))

    const capture = await openTaskCaptureWindow(app)

    // The code type field lives inside #capturePanel, which stays hidden until
    // a task is bound, so pick one first to reveal it.
    const taskWrapper = '.ds-select2-wrapper:has(#taskSelect)'
    await expect
      .poll(async () =>
        capture.evaluate(() =>
          Array.from(document.querySelectorAll('#taskSelect option')).map(
            (option) => option.textContent
          )
        )
      )
      .toContain('Tarea con panel')
    await capture.click(`${taskWrapper} .ds-select2`)
    await capture.click(
      `${taskWrapper} .ds-select2-option:has-text("Tarea con panel")`
    )
    await expect(capture.locator('#capturePanel')).toBeVisible()

    const wrapper = '.ds-select2-wrapper:has(#codeTypeInput)'
    await capture.click(`${wrapper} .ds-select2`)

    const optionTexts = await capture.$$eval(
      `${wrapper} .ds-select2-option`,
      (nodes) => nodes.map((node) => node.textContent)
    )

    expect(optionTexts).toEqual(['Texto plano', 'Traza (stack trace)', 'PHP', 'JavaScript'])
  })
})
