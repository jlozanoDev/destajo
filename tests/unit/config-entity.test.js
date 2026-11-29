import { describe, expect, it } from 'vitest'
import configModule from '../../src/domain/entities/config.js'

const {
  DEFAULT_BUG_HOTKEY,
  hotkeyLabel,
  normalizeAccelerator,
  normalizeBaseUrl,
  normalizeGitHubBaseUrl,
  normalizeGitLabBaseUrl,
} = configModule

describe('configuration domain rules', () => {
  it('normalizes a Jira base URL and defaults to https', () => {
    expect(normalizeBaseUrl('jira.example.com/')).toBe('https://jira.example.com')
    expect(normalizeBaseUrl('https://jira.example.com//')).toBe('https://jira.example.com')
    expect(normalizeBaseUrl('http://127.0.0.1:8080')).toBe('http://127.0.0.1:8080')
    expect(normalizeBaseUrl('')).toBe('')
    expect(normalizeBaseUrl(undefined)).toBe('')
  })

  it('accepts only secure GitLab URLs outside loopback', () => {
    expect(normalizeGitLabBaseUrl('gitlab.com')).toBe('https://gitlab.com')
    expect(normalizeGitLabBaseUrl('http://localhost:8080')).toBe('http://localhost:8080')
    expect(() => normalizeGitLabBaseUrl('http://gitlab.com')).toThrow(/HTTPS/)
    expect(() => normalizeGitLabBaseUrl('https://user:pass@gitlab.com')).toThrow(/credenciales/)
    expect(() => normalizeGitLabBaseUrl('not a url')).toThrow(/no es valida/)
  })

  it('maps github.com to the public API and keeps Enterprise paths', () => {
    expect(normalizeGitHubBaseUrl('')).toBe('https://api.github.com')
    expect(normalizeGitHubBaseUrl('https://github.com')).toBe('https://api.github.com')
    expect(normalizeGitHubBaseUrl('https://github.acme.com/api/v3/')).toBe(
      'https://github.acme.com/api/v3'
    )
    expect(() => normalizeGitHubBaseUrl('https://user:pass@github.acme.com')).toThrow(/credenciales/)
  })

  it('requires one modifier and one key for a valid accelerator', () => {
    expect(normalizeAccelerator('ctrl+alt+j')).toBe('Control+Alt+J')
    expect(normalizeAccelerator('Control + Alt + F9')).toBe('Control+Alt+F9')
    expect(normalizeAccelerator('j')).toBe('')
    expect(normalizeAccelerator('ctrl+ctrl+j')).toBe('')
    expect(normalizeAccelerator('ctrl+')).toBe('')
    expect(DEFAULT_BUG_HOTKEY).toBe('Control+Alt+J')
    expect(hotkeyLabel('Control+Alt+J')).toBe('Ctrl+Alt+J')
  })
})
