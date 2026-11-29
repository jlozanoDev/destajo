import { describe, expect, it } from 'vitest'
import bugModule from '../../src/domain/entities/bug.js'
import issueModule from '../../src/domain/entities/issue.js'

const {
  BUG_ID_PATTERN,
  BUG_IMAGE_PATTERN,
  MAX_BUG_DETAILS,
  MAX_BUG_LINKS,
  MAX_BUG_TITLE,
  bugImageExtension,
  bugImageMime,
  bugLinkLabel,
  bugStateLabel,
  bugToMarkdown,
  classifyLink,
  normalizeBugLinks,
  normalizeBugNote,
} = bugModule

const { issueKeyFromText } = issueModule

const VALID_ID = 'b-20261128120000-abcd'

describe('bug domain rules', () => {
  it('classifies a link by its origin', () => {
    expect(classifyLink('https://acme.slack.com/archives/C123/p123')).toEqual({
      url: 'https://acme.slack.com/archives/C123/p123',
      kind: 'slack',
    })
    expect(classifyLink('https://jira.example.com/browse/CLIN-530')).toEqual({
      url: 'https://jira.example.com/browse/CLIN-530',
      kind: 'jira',
    })
    expect(classifyLink('https://example.com/docs')).toEqual({
      url: 'https://example.com/docs',
      kind: 'web',
    })
    expect(classifyLink('not-a-url')).toEqual({ url: 'not-a-url', kind: 'otro' })
    expect(classifyLink('')).toBeNull()
  })

  it('normalizes, deduplicates and limits the links', () => {
    const links = normalizeBugLinks([
      'https://example.com/a',
      'https://example.com/a',
      { url: 'https://example.com/b' },
      '',
    ])

    expect(links).toHaveLength(2)
    expect(links[1]).toEqual({ url: 'https://example.com/b', kind: 'web' })
    expect(normalizeBugLinks('not-an-array')).toEqual([])
    expect(
      normalizeBugLinks(Array.from({ length: 25 }, (_item, index) => `https://e.com/${index}`))
    ).toHaveLength(MAX_BUG_LINKS)
  })

  it('trusts the folder name over the identifier stored in the note', () => {
    const note = normalizeBugNote(
      { id: '../escaped', title: 'Titulo', state: 'unknown' },
      VALID_ID
    )

    expect(note.id).toBe(VALID_ID)
    expect(note.state).toBe('new')
    expect(BUG_ID_PATTERN.test(note.id)).toBe(true)
  })

  it('drops images that do not follow the naming pattern and truncates long text', () => {
    const note = normalizeBugNote(
      {
        title: 'x'.repeat(MAX_BUG_TITLE + 50),
        details: 'y'.repeat(MAX_BUG_DETAILS + 50),
        images: ['img-1.png', '../secret.png', 'img-2.exe'],
      },
      VALID_ID
    )

    expect(note.title).toHaveLength(MAX_BUG_TITLE)
    expect(note.details).toHaveLength(MAX_BUG_DETAILS)
    expect(note.images).toEqual(['img-1.png'])
    expect(BUG_IMAGE_PATTERN.test('img-1.png')).toBe(true)
  })

  it('normalizes the issue keys of the note', () => {
    const note = normalizeBugNote(
      { issueKey: 'clin-530', jiraKey: 'https://jira.example.com/browse/CLIN-531' },
      VALID_ID
    )

    expect(note.issueKey).toBe('CLIN-530')
    expect(note.jiraKey).toBe('CLIN-531')
    expect(issueKeyFromText('nope')).toBe('')
  })

  it('maps image mime types and extensions', () => {
    expect(bugImageExtension('image/png')).toBe('png')
    expect(bugImageExtension('IMAGE/JPEG')).toBe('jpg')
    expect(bugImageExtension('application/pdf')).toBe('')
    expect(bugImageMime('webp')).toBe('image/webp')
    expect(bugImageMime('exe')).toBe('')
  })

  it('labels the state and the links', () => {
    expect(bugStateLabel('new')).toBe('Nueva')
    expect(bugStateLabel('created')).toBe('Creada')
    expect(bugStateLabel('archived')).toBe('Archivada')
    expect(bugLinkLabel('slack')).toBe('Slack')
    expect(bugLinkLabel('jira')).toBe('Jira')
    expect(bugLinkLabel('web')).toBe('Web')
    expect(bugLinkLabel('otro')).toBe('Enlace')
  })

  it('renders a bug as Markdown', () => {
    const markdown = bugToMarkdown(
      {
        id: VALID_ID,
        title: 'Pantalla rota',
        details: 'Falla al abrir el modal',
        links: [{ url: 'https://example.com/x', kind: 'web' }],
        images: ['img-1.png'],
        state: 'created',
        jiraKey: 'CLIN-530',
        createdAt: '2026-11-28T10:00:00.000Z',
        createdJiraAt: '2026-11-28T11:00:00.000Z',
      },
      ['C:/bugs/img-1.png']
    )

    expect(markdown).toContain('# Pantalla rota')
    expect(markdown).toContain('- Estado: Creada')
    expect(markdown).toContain('- Creada en Jira: CLIN-530')
    expect(markdown).toContain('## Detalles')
    expect(markdown).toContain('## Enlaces')
    expect(markdown).toContain('- Web: https://example.com/x')
    expect(markdown).toContain('- C:/bugs/img-1.png')
  })
})
