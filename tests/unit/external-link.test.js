import { describe, expect, it } from 'vitest'
import { isSafeExternalUrl } from '../../src/domain/entities/external-link.js'

describe('external link entity', () => {
  it('accepts HTTP and HTTPS URLs case-insensitively', () => {
    expect(isSafeExternalUrl('http://example.com')).toBe(true)
    expect(isSafeExternalUrl('https://example.com/path')).toBe(true)
    expect(isSafeExternalUrl('HTTPS://example.com')).toBe(true)
  })

  it('rejects non-HTTP strings and non-string values', () => {
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeExternalUrl(' file:///tmp/example')).toBe(false)
    expect(isSafeExternalUrl('https:example.com')).toBe(false)
    expect(isSafeExternalUrl('')).toBe(false)
    expect(isSafeExternalUrl(null)).toBe(false)
    expect(isSafeExternalUrl({ toString: () => 'https://example.com' })).toBe(false)
  })
})
