import { describe, expect, it } from 'vitest'
import adfModule from '../../src/domain/entities/adf-mentions.js'

const { adfToText, bodyMentionsUser, cleanCommentText, collectAdfMentions, commentText } = adfModule

const me = {
  accountId: 'acc:1',
  name: 'jloz',
  key: 'jloz',
  emailAddress: 'dev@acme.com',
  displayName: 'Luis Perez',
}

describe('adfToText', () => {
  it('returns an empty string for missing nodes', () => {
    expect(adfToText(null)).toBe('')
    expect(adfToText(undefined)).toBe('')
  })

  it('returns plain strings untouched', () => {
    expect(adfToText('hola')).toBe('hola')
  })

  it('concatenates text nodes, nested content and arrays', () => {
    const doc = {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Hola ' }, { type: 'text', text: 'mundo' }],
        },
        [{ type: 'text', text: '!' }],
      ],
    }
    expect(adfToText(doc)).toBe('Hola mundo!')
  })

  it('renders mentions with their text or display name', () => {
    expect(adfToText({ type: 'mention', attrs: { text: '@Ana' } })).toBe('@Ana')
    expect(adfToText({ type: 'mention', attrs: { displayName: 'Ana' } })).toBe('Ana')
  })

  it('renders hard breaks as newlines', () => {
    expect(adfToText({ type: 'doc', content: [{ type: 'hardBreak' }] })).toBe('\n')
  })
})

describe('collectAdfMentions', () => {
  it('collects the mentions of the current account id', () => {
    const found = []
    collectAdfMentions(
      {
        type: 'doc',
        content: [
          { type: 'mention', attrs: { id: 'acc:1', text: '@Luis Perez' } },
          { type: 'mention', attrs: { id: 'other', text: '@Otro' } },
        ],
      },
      me,
      found
    )
    expect(found).toEqual(['Luis Perez'])
  })

  it('matches by display name ignoring case and the leading @', () => {
    const found = []
    collectAdfMentions(
      { type: 'doc', content: [{ type: 'mention', attrs: { id: 'xyz', text: '@luis perez' } }] },
      me,
      found
    )
    expect(found).toEqual(['luis perez'])
  })

  it('falls back to the display name when the mention has no text', () => {
    const found = []
    collectAdfMentions(
      { type: 'doc', content: [{ type: 'mention', attrs: { id: 'acc:1' } }] },
      me,
      found
    )
    expect(found).toEqual(['Luis Perez'])
  })

  it('ignores missing or non object nodes', () => {
    const found = []
    collectAdfMentions(null, me, found)
    collectAdfMentions('texto', me, found)
    expect(found).toEqual([])
  })
})

describe('bodyMentionsUser', () => {
  const mentionDoc = {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'mention', attrs: { id: 'acc:1', text: '@Luis Perez' } }],
      },
    ],
  }

  it('detects an ADF mention of the current user', () => {
    expect(bodyMentionsUser(mentionDoc, me)).toBe(true)
  })

  it('ignores an ADF mention of another user', () => {
    const other = {
      type: 'doc',
      version: 1,
      content: [{ type: 'mention', attrs: { id: 'other', text: '@Otro' } }],
    }
    expect(bodyMentionsUser(other, me)).toBe(false)
  })

  it('detects the account id inside stored text', () => {
    expect(bodyMentionsUser('mencion a accountid:acc:1 ayer', me)).toBe(true)
    expect(bodyMentionsUser('texto con acc:1 dentro', me)).toBe(true)
  })

  it('detects the legacy [~key] and @displayName forms', () => {
    expect(bodyMentionsUser('[~jloz] revisa esto', me)).toBe(true)
    expect(bodyMentionsUser('ping @jloz', me)).toBe(true)
    expect(bodyMentionsUser('@Luis Perez miralo', me)).toBe(true)
    expect(bodyMentionsUser('@LuisPerez miralo', me)).toBe(true)
  })

  it('returns false for other users, empty bodies and non text values', () => {
    expect(bodyMentionsUser('hola mundo', me)).toBe(false)
    expect(bodyMentionsUser(null, me)).toBe(false)
    expect(bodyMentionsUser(42, me)).toBe(false)
    expect(bodyMentionsUser('hola', { accountId: '', displayName: '' })).toBe(false)
  })
})

describe('cleanCommentText', () => {
  it('removes account id mentions and legacy user mentions', () => {
    expect(cleanCommentText('[~accountid:abc] hola [~beto] fin')).toBe('hola fin')
  })

  it('keeps the label of smart links', () => {
    expect(cleanCommentText('mira [el ticket|http://x/t] aqui')).toBe('mira el ticket aqui')
  })

  it('collapses whitespace and trims', () => {
    expect(cleanCommentText('  linea\n\tcon   espacios  ')).toBe('linea con espacios')
  })

  it('returns an empty string for empty input', () => {
    expect(cleanCommentText(null)).toBe('')
    expect(cleanCommentText('')).toBe('')
  })
})

describe('commentText', () => {
  it('cleans a stored text body', () => {
    expect(commentText('[~accountid:abc] hola')).toBe('hola')
  })

  it('renders an ADF body through the text extractor', () => {
    const doc = {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'mention', attrs: { id: 'acc:1', text: '@Luis Perez' } },
            { type: 'text', text: '  revisa  ' },
            { type: 'hardBreak' },
            { type: 'text', text: 'esto' },
          ],
        },
      ],
    }
    expect(commentText(doc)).toBe('@Luis Perez revisa esto')
  })

  it('returns an empty string for empty bodies', () => {
    expect(commentText(null)).toBe('')
    expect(commentText('')).toBe('')
  })
})
