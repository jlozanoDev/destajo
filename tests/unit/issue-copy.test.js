import { describe, expect, it } from 'vitest'
import {
  buildIssueMarkdown,
  collectWantedIds,
  copyProvider,
  copySummary,
  safeFilename,
  selectCopyContent,
} from '../../src/domain/entities/issue-copy.js'

const ENTRY = 'customfield_10090'
const CONTEXT = 'customfield_10253'

/**
 * @returns {any}
 */
function createRaw() {
  return {
    issue: { key: 'CLIN-1', summary: 'Tarea de prueba', url: 'https://jira.example.com/browse/CLIN-1' },
    values: {
      [ENTRY]: '2026-01-02T03:04:05.000Z',
      [CONTEXT]: { type: 'doc', version: 1, content: [] },
      customfield_10218: null,
    },
    comments: [
      { id: '10', body: { type: 'doc', version: 1, content: [] }, author: { displayName: 'Ada' }, created: '2026-01-03T04:05:06.000Z' },
      { id: '11', body: { type: 'doc', version: 1, content: [] }, author: null, created: '2026-01-04T05:06:07.000Z' },
    ],
    attachments: [
      { id: '7', filename: 'captura.png', size: 10, url: 'https://jira.example.com/secure/7' },
    ],
    baseUrl: 'https://jira.example.com',
  }
}

describe('safe file names', () => {
  it('replaces the characters that a filesystem rejects', () => {
    expect(safeFilename('a<b>c:d"e/f\\g|h?i*j')).toBe('a_b_c_d_e_f_g_h_i_j')
  })

  it('replaces the control characters and trims the name', () => {
    expect(safeFilename('  informe\u0000.txt  ')).toBe('informe_.txt')
  })

  it('falls back to a default name when nothing is left', () => {
    expect(safeFilename('')).toBe('archivo')
    expect(safeFilename(null)).toBe('archivo')
  })
})

describe('selection of the copied content', () => {
  it('keeps only the requested fields and drops the empty ones', () => {
    const { sections } = selectCopyContent(
      { sections: [ENTRY, CONTEXT, 'customfield_10218'] },
      createRaw()
    )

    expect(sections.map((tab) => tab.id)).toEqual([ENTRY, CONTEXT])
  })

  it('keeps only the requested comments', () => {
    const { comments } = selectCopyContent({ comments: [10] }, createRaw())

    expect(comments.map((comment) => comment.id)).toEqual(['10'])
  })

  it('compares the comment identifiers as strings', () => {
    const { comments } = selectCopyContent({ comments: ['10'] }, createRaw())

    expect(comments.map((comment) => comment.id)).toEqual(['10'])
  })

  it('refuses to copy when neither a section nor a comment survives', () => {
    expect(() => selectCopyContent({}, createRaw())).toThrow(
      'No has seleccionado nada para copiar'
    )
  })

  it('resolves the provider from the selection', () => {
    expect(copyProvider({ provider: 'github' })).toBe('github')
    expect(copyProvider({ github: { repo: 'owner/repo' } })).toBe('github')
    expect(copyProvider({ github: { repoFullName: 'owner/repo' } })).toBe('github')
    expect(copyProvider({ github: {} })).toBe('gitlab')
    expect(copyProvider({})).toBe('gitlab')
  })
})

describe('collection of the wanted ids', () => {
  it('wants every attachment of the issue', () => {
    const ids = collectWantedIds([], [], createRaw())

    expect([...ids]).toEqual(['7'])
  })

  it('wants the inline media of the selected fields and comments', () => {
    const raw = createRaw()
    raw.values[CONTEXT] = {
      type: 'doc',
      version: 1,
      content: [{ type: 'media', attrs: { id: 'media-1' } }],
    }

    const ids = collectWantedIds([{ id: CONTEXT }], [], raw)

    expect([...ids]).toContain('media-1')
  })

  it('wants the attachments linked from the selected content', () => {
    const raw = createRaw()
    raw.comments[0].body = {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'text',
          text: 'ficha',
          marks: [{ type: 'link', attrs: { href: '/secure/attachment/42/ficha.pdf' } }],
        },
      ],
    }

    const ids = collectWantedIds([], [raw.comments[0]], raw)

    expect([...ids]).toContain('42')
  })
})

describe('Markdown of the copy', () => {
  it('writes the header, the url and the selected fields', () => {
    const raw = createRaw()
    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections: [{ id: ENTRY, label: 'Entrada', kind: 'datetime' }],
      comments: [],
      attachments: [],
      resolveMedia: () => '',
      diffBlock: null,
    })

    expect(markdown.split('\n\n')[0]).toBe('# CLIN-1 \u2014 Tarea de prueba')
    expect(markdown.split('\n\n')[1]).toBe('https://jira.example.com/browse/CLIN-1')
    expect(markdown).toContain('## Entrada')
  })

  it('writes the comments with the author and the date', () => {
    const raw = createRaw()
    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections: [],
      comments: [raw.comments[0]],
      attachments: [],
      resolveMedia: () => '',
      diffBlock: null,
    })

    expect(markdown).toContain('## Comentarios')
    expect(markdown).toContain('### Ada \u00B7 ')
  })

  it('falls back to "Sin autor" when the comment has no author', () => {
    const raw = createRaw()
    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections: [],
      comments: [raw.comments[1]],
      attachments: [],
      resolveMedia: () => '',
      diffBlock: null,
    })

    expect(markdown).toContain('### Sin autor \u00B7 ')
  })

  it('writes the attachments as links when they have a target', () => {
    const raw = createRaw()
    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections: [],
      comments: [],
      attachments: raw.attachments,
      resolveMedia: () => 'https://jira.example.com/secure/7',
      diffBlock: null,
    })

    expect(markdown).toContain('## Adjuntos')
    expect(markdown).toContain('- [captura.png](<https://jira.example.com/secure/7>)')
  })

  it('writes the attachments as plain names when they have no target', () => {
    const raw = createRaw()
    const markdown = buildIssueMarkdown({
      issue: raw.issue,
      values: raw.values,
      sections: [],
      comments: [],
      attachments: raw.attachments,
      resolveMedia: () => '',
      diffBlock: null,
    })

    expect(markdown).toContain('- captura.png')
  })

  it('appends the diff of the comparison at the end', () => {
    const markdown = buildIssueMarkdown({
      issue: createRaw().issue,
      values: createRaw().values,
      sections: [],
      comments: [],
      attachments: [],
      resolveMedia: () => '',
      diffBlock: '## Diff de PR \u2014 owner/repo',
    })

    expect(markdown.endsWith('## Diff de PR \u2014 owner/repo')).toBe(true)
  })
})

describe('summary of the copy', () => {
  it('counts what was copied', () => {
    expect(
      copySummary({
        sections: 2,
        comments: 1,
        attachments: 3,
        downloaded: 2,
        failed: 1,
        chars: 40,
        hadWantedIds: true,
        folder: '/tmp/x',
      })
    ).toEqual({
      sections: 2,
      comments: 1,
      attachments: 3,
      downloaded: 2,
      failed: 1,
      chars: 40,
      folder: '/tmp/x',
    })
  })

  it('leaves the folder empty when no attachment was wanted', () => {
    const summary = copySummary({
      sections: 1,
      comments: 0,
      attachments: 0,
      downloaded: 0,
      failed: 0,
      chars: 10,
      hadWantedIds: false,
      folder: '/tmp/x',
    })

    expect(summary.folder).toBe('')
  })
})
