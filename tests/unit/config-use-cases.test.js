import { beforeEach, describe, expect, it } from 'vitest'
import useCases from '../../src/application/use-cases/config-use-cases.js'

const { GetConfig, SaveConfig } = useCases

/**
 * @returns {any} an in-memory config repository double
 */
function createRepository(initial = null) {
  return {
    stored: initial,
    writes: 0,
    read() {
      return this.stored
    },
    write(config) {
      this.writes += 1
      this.stored = config
    },
  }
}

/**
 * @returns {any} a shortcut port double
 */
function createShortcuts({ registerOk = true, active = '' } = {}) {
  return {
    activeAccelerator: active,
    registerOk,
    applied: [],
    restored: [],
    apply(accelerator) {
      this.applied.push(accelerator)
      if (!this.registerOk) {
        return { ok: false, accelerator: this.activeAccelerator, error: 'ocupado' }
      }
      this.activeAccelerator = accelerator
      return { ok: true, accelerator }
    },
    restore(accelerator) {
      this.restored.push(accelerator)
      this.activeAccelerator = accelerator
    },
    active() {
      return this.activeAccelerator
    },
    isActive() {
      return Boolean(this.activeAccelerator)
    },
  }
}

/**
 * @returns {any} a task shortcut port double
 */
function createTaskShortcuts({ registerOk = true, active = '' } = {}) {
  return {
    activeAccelerator: active,
    registerOk,
    applied: [],
    restored: [],
    apply(accelerator) {
      this.applied.push(accelerator)
      if (!this.registerOk) {
        return { ok: false, accelerator: this.activeAccelerator, error: 'ocupado' }
      }
      this.activeAccelerator = accelerator
      return { ok: true, accelerator }
    },
    restore(accelerator) {
      this.restored.push(accelerator)
      this.activeAccelerator = accelerator
    },
    active() {
      return this.activeAccelerator
    },
    isActive() {
      return Boolean(this.activeAccelerator)
    },
  }
}

function createEnvironment() {
  return {
    updaterCalls: 0,
    autostart: [],
    configureUpdater() {
      this.updaterCalls += 1
    },
    setStartAtLogin(enabled) {
      this.autostart.push(enabled)
    },
  }
}

describe('GetConfig', () => {
  it('returns null when nothing is stored', () => {
    const useCase = new GetConfig(
      createRepository(null),
      createShortcuts(),
      createTaskShortcuts()
    )
    expect(useCase.execute()).toBeNull()
  })

  it('maps the stored configuration and the live shortcut state', () => {
    const repository = createRepository({
      baseUrl: 'https://jira.example',
      email: 'dev@example.com',
      apiToken: 'token',
      updateUrl: '',
      gitlabUrl: '',
      gitlabToken: '',
      githubUrl: '',
      githubToken: '',
      bugHotkey: 'Control+Alt+K',
      bugStartAtLogin: true,
    })
    const shortcuts = createShortcuts({ active: 'Control+Alt+K' })
    const result = new GetConfig(
      repository,
      shortcuts,
      createTaskShortcuts()
    ).execute()

    expect(result).toMatchObject({
      baseUrl: 'https://jira.example',
      email: 'dev@example.com',
      bugHotkey: 'Control+Alt+K',
      bugStartAtLogin: true,
      bugShortcutActive: true,
    })
  })

  it('falls back to the default hotkey when the stored one is missing', () => {
    const repository = createRepository({})
    const result = new GetConfig(
      repository,
      createShortcuts(),
      createTaskShortcuts()
    ).execute()
    expect(result.bugHotkey).toBe('Control+Alt+J')
    expect(result.bugStartAtLogin).toBe(false)
  })
})

describe('SaveConfig', () => {
  let repository
  let shortcuts
  let environment
  let saveConfig

  beforeEach(() => {
    repository = createRepository({
      baseUrl: 'https://jira.example',
      email: 'dev@example.com',
      apiToken: 'token',
      updateUrl: '',
      gitlabUrl: 'https://gitlab.com',
      gitlabToken: 'gitlab-token',
      githubUrl: '',
      githubToken: '',
      bugHotkey: 'Control+Alt+J',
      bugStartAtLogin: false,
    })
    shortcuts = createShortcuts({ active: 'Control+Alt+J' })
    environment = createEnvironment()
    saveConfig = new SaveConfig({
      repository,
      shortcuts,
      taskShortcuts: createTaskShortcuts(),
      environment,
    })
  })

  it('rejects an invalid GitLab URL without writing anything', () => {
    const result = saveConfig.execute({ gitlabUrl: 'http://gitlab.com' })

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/HTTPS/)
    expect(repository.writes).toBe(0)
  })

  it('keeps the stored GitLab token when the payload carries the URL but no token', () => {
    const result = saveConfig.execute({ gitlabUrl: 'https://gitlab.com' })

    expect(result.ok).toBe(true)
    expect(repository.stored.gitlabUrl).toBe('https://gitlab.com')
    expect(repository.stored.gitlabToken).toBe('gitlab-token')
    expect(repository.stored.bugHotkey).toBe('Control+Alt+J')
  })

  it('clears the GitLab credentials when the payload leaves the URL empty', () => {
    const result = saveConfig.execute({ gitlabUrl: '', gitlabToken: '' })

    expect(result.ok).toBe(true)
    expect(repository.stored.gitlabUrl).toBe('')
    expect(repository.stored.gitlabToken).toBe('')
  })

  it('defaults the GitHub URL when a token arrives without a URL', () => {
    saveConfig.execute({ githubToken: 'gh-token' })
    expect(repository.stored.githubUrl).toBe('https://api.github.com')
    expect(repository.stored.githubToken).toBe('gh-token')
  })

  it('rejects an accelerator without modifiers', () => {
    const result = saveConfig.execute({ bugHotkey: 'j' })

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/al menos un modificador/)
    expect(repository.writes).toBe(0)
  })

  it('stores the previous hotkey and reports the conflict when registration fails', () => {
    shortcuts.registerOk = false

    const result = saveConfig.execute({ bugHotkey: 'Control+Alt+K' })

    expect(result.ok).toBe(true)
    expect(result.hotkeyError).toBe('ocupado')
    expect(repository.stored.bugHotkey).toBe('Control+Alt+J')
  })

  it('restores the previous shortcut when the write fails', () => {
    repository.write = () => {
      throw new Error('disco lleno')
    }

    const result = saveConfig.execute({ bugHotkey: 'Control+Alt+K' })

    expect(result.ok).toBe(false)
    expect(result.error).toBe('disco lleno')
    expect(shortcuts.restored).toEqual(['Control+Alt+J'])
  })

  it('refreshes the updater feed and the autostart preference', () => {
    const result = saveConfig.execute({ bugStartAtLogin: true })

    expect(result.ok).toBe(true)
    expect(environment.updaterCalls).toBe(1)
    expect(environment.autostart).toEqual([true])
  })
})
