import { describe, expect, it } from 'vitest'
import notificationModule from '../../src/domain/entities/notification.js'

const {
  MENTION_FRESHNESS_MS,
  isWithinFreshnessWindow,
  mentionNotificationsForIssue,
  notificationId,
  sortNotificationsNewestFirst,
} = notificationModule

const me = { accountId: 'acc:1', displayName: 'Luis Perez' }
const baseUrl = 'http://jira.test'

const mentionBody = {
  type: 'doc',
  version: 1,
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'mention', attrs: { id: 'acc:1', text: '@Luis Perez' } }],
    },
  ],
}

describe('notificationId', () => {
  it('builds the issue and comment identifier', () => {
    expect(notificationId('10', 'c1')).toBe('10:c1')
    expect(notificationId(10, 5)).toBe('10:5')
  })

  it('marks the per-issue fallback with the mention suffix', () => {
    expect(notificationId('10', 'mention')).toBe('10:mention')
  })
})

describe('isWithinFreshnessWindow', () => {
  const now = Date.parse('2026-01-02T12:00:00.000Z')

  it('accepts a notification created inside the last 24 hours', () => {
    expect(isWithinFreshnessWindow('2026-01-02T11:00:00.000Z', now)).toBe(true)
  })

  it('accepts the exact 24 hour boundary', () => {
    expect(isWithinFreshnessWindow('2026-01-01T12:00:00.000Z', now)).toBe(true)
  })

  it('rejects a notification older than 24 hours', () => {
    expect(isWithinFreshnessWindow('2026-01-01T11:59:59.999Z', now)).toBe(false)
  })

  it('rejects an empty or missing date', () => {
    expect(isWithinFreshnessWindow('', now)).toBe(false)
    expect(isWithinFreshnessWindow(null, now)).toBe(false)
    expect(isWithinFreshnessWindow('no-fecha', now)).toBe(false)
  })

  it('exposes the 24 hour window as a constant', () => {
    expect(MENTION_FRESHNESS_MS).toBe(24 * 60 * 60 * 1000)
  })
})

describe('mentionNotificationsForIssue', () => {
  const issue = {
    key: 'AAA-1',
    id: '10',
    fields: { summary: 'Primera', updated: '2026-01-01T00:00:00.000Z' },
  }
  const now = Date.parse('2026-01-02T12:00:00.000Z')

  it('builds one notification per mentioning comment', () => {
    const comments = [
      {
        id: 'c1',
        author: { displayName: 'Ana' },
        created: '2026-01-02T11:00:00.000Z',
        body: mentionBody,
      },
    ]

    const items = mentionNotificationsForIssue(issue, comments, me, baseUrl, now)

    expect(items).toHaveLength(1)
    expect(items[0]).toEqual({
      id: '10:c1',
      subject: 'AAA-1 · Primera',
      issueKey: 'AAA-1',
      textBody: 'Ana te menciono: @Luis Perez',
      author: { displayName: 'Ana' },
      created: '2026-01-02T11:00:00.000Z',
      reason: 'mencion',
      read: false,
      webUrl: 'http://jira.test/browse/AAA-1?focusedCommentId=c1',
    })
  })

  it('marks notifications older than the freshness window as read', () => {
    const comments = [
      {
        id: 'c1',
        author: { displayName: 'Ana' },
        created: '2025-12-30T00:00:00.000Z',
        body: mentionBody,
      },
    ]

    const items = mentionNotificationsForIssue(issue, comments, me, baseUrl, now)
    expect(items[0].read).toBe(true)
  })

  it('falls back to the issue updated date when the comment has none', () => {
    const comments = [
      { id: 'c2', author: null, created: '', body: mentionBody },
    ]

    const items = mentionNotificationsForIssue(issue, comments, me, baseUrl, now)
    expect(items[0].created).toBe('2026-01-01T00:00:00.000Z')
    expect(items[0].author).toBe(null)
    expect(items[0].textBody).toBe('Te mencionaron: @Luis Perez')
  })

  it('produces the per-issue fallback when no comment mentions the user', () => {
    const comments = [
      {
        id: 'c1',
        author: { displayName: 'Ana' },
        created: '2026-01-02T11:00:00.000Z',
        body: { type: 'doc', version: 1, content: [] },
      },
    ]

    const items = mentionNotificationsForIssue(issue, comments, me, baseUrl, now)

    expect(items).toHaveLength(1)
    expect(items[0]).toEqual({
      id: '10:mention',
      subject: 'AAA-1 · Primera',
      issueKey: 'AAA-1',
      textBody: 'Te mencionaron en un comentario de este issue.',
      author: null,
      created: '2026-01-01T00:00:00.000Z',
      reason: 'mencion',
      read: true,
      webUrl: 'http://jira.test/browse/AAA-1',
    })
  })

  it('caps the quoted comment text at 300 characters', () => {
    const longBody = 'accountid:acc:1 ' + 'x'.repeat(400)
    const comments = [
      {
        id: 'c1',
        author: { displayName: 'Ana' },
        created: '2026-01-02T11:00:00.000Z',
        body: longBody,
      },
    ]

    const items = mentionNotificationsForIssue(issue, comments, me, baseUrl, now)
    const prefix = 'Ana te menciono: '
    expect(items[0].textBody).toBe(prefix + longBody.slice(0, 300))
    expect(items[0].textBody).toHaveLength(prefix.length + 300)
  })
})

describe('sortNotificationsNewestFirst', () => {
  it('sorts the notifications newest first', () => {
    const items = [
      { id: 'a', created: '2026-01-01T00:00:00.000Z' },
      { id: 'b', created: '2026-01-03T00:00:00.000Z' },
      { id: 'c', created: '2026-01-02T00:00:00.000Z' },
    ]

    const sorted = sortNotificationsNewestFirst(items)
    expect(sorted.map((item) => item.id)).toEqual(['b', 'c', 'a'])
  })
})
