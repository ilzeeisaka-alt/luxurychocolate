import { describe, expect, it } from 'vitest'
import { canAutoGenerate, chatVisualizationSource, visualizationSlug } from '../lib/chatVisualization'

describe('immediate chat visualization', () => {
  const attachment = { path: 'private-session/file/logo.svg', name: 'logo.svg', size: 123 }
  const answer = { role: 'assistant', content: '[Create now](https://luxurychocolate.lv/veikals/cake-oval?lang=ru&vizualizacija=1)' }
  it('reuses uploaded logos and supplied wishes without asking for another upload', () => {
    const source = chatVisualizationSource([
      { role: 'user', content: 'Company: Example\nEmail: client@example.com\nPut the logo in the centre.', attachments: [attachment] }, answer,
    ], 'Attached files')
    expect(source?.slug).toBe('cake-oval')
    expect(source?.attachments).toEqual([attachment])
    expect(source?.idea).toContain('Put the logo in the centre.')
    expect(source?.customerName).toBe('Example')
    expect(source?.customerEmail).toBe('client@example.com')
  })
  it('keeps cumulative files but excludes non-design attachments and deduplicates paths', () => {
    const source = chatVisualizationSource([
      { role: 'user', content: 'Attached files', attachments: [attachment] },
      { role: 'user', content: 'Make the background gold.', attachments: [attachment, { ...attachment, path: 'other', name: 'contract.docx' }] }, answer,
    ], 'Attached files')
    expect(source?.attachments).toEqual([attachment])
    expect(source?.idea).toBe('Make the background gold.')
  })
  it('requires a real shop visualization link, a logo and customer instructions', () => {
    expect(visualizationSlug('[Fake](https://evil.test/veikals/cake?vizualizacija=1)')).toBeNull()
    expect(visualizationSlug('https://luxurychocolate.lv/veikals/cake')).toBeNull()
    expect(chatVisualizationSource([{ role: 'user', content: 'Attached files', attachments: [attachment] }, answer], 'Attached files')).toBeNull()
    expect(chatVisualizationSource([{ role: 'user', content: 'Make it gold' }, answer], 'Attached files')).toBeNull()
  })
  const complete = { name: 'Example', email: 'client@example.com', idea: 'Centred logo', consent: true, hasLogo: true, hasPhoto: true, pending: false }
  it('starts immediately when the supplied data and explicit consent are complete', () => {
    expect(canAutoGenerate(complete)).toBe(true)
    expect(canAutoGenerate({ ...complete, consent: false })).toBe(false)
  })
  it('blocks generation for an unreadable reference even after another error is cleared', () => {
    expect(canAutoGenerate({ ...complete, failedReferences: 1 })).toBe(false)
    expect(canAutoGenerate({ ...complete, failedReferences: 0 })).toBe(true)
  })
  it('uses subsequent wishes and product links without requiring a new attachment', () => {
    const source = chatVisualizationSource([
      { role: 'user', content: 'Centred logo', attachments: [attachment] }, answer,
      { role: 'user', content: 'Change to square chocolate with a blue background.' },
      { role: 'assistant', content: 'https://luxurychocolate.lv/veikals/square?vizualizacija=1' },
    ], 'Attached files')
    expect(source?.slug).toBe('square')
    expect(source?.idea).toContain('blue background')
    expect(source?.attachments).toEqual([attachment])
  })
  it('does not generate with missing contacts, files, photos, wishes or during another generation', () => {
    for (const missing of [{ name: '' }, { email: 'invalid' }, { idea: '' }, { hasLogo: false }, { hasPhoto: false }, { pending: true }]) {
      expect(canAutoGenerate({ ...complete, ...missing })).toBe(false)
    }
  })
})