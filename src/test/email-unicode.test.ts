import { describe, expect, it } from 'vitest'
import { encodeEmailHtmlUnicode } from '../../supabase/functions/_shared/transactional-email-templates/email-unicode'

describe('chat email Unicode transport', () => {
  it('preserves Russian letters as ASCII-safe HTML entities', () => {
    const text = 'Это тест: подтверждаю отправку файла дизайна.'
    const html = encodeEmailHtmlUnicode(`<p>${text}</p>`)
    expect(html).toMatch(/^[\x00-\x7F]*$/)
    expect(new DOMParser().parseFromString(html, 'text/html').body.textContent).toBe(text)
  })

  it('preserves Latvian, other scripts and whole emoji code points', () => {
    const text = 'Ilze Eisaka — šokolāde, rūpīgi. العربية 日本語 🍫'
    const html = encodeEmailHtmlUnicode(`<p>${text}</p>`)
    expect(html).toContain('&#127851;')
    expect(new DOMParser().parseFromString(html, 'text/html').body.textContent).toBe(text)
  })

  it('retains escaped untrusted text and links without creating markup', () => {
    const html = encodeEmailHtmlUnicode('<p>&lt;script&gt;тест&lt;/script&gt; &amp; š</p><a href="mailto:info@luxurychocolate.lv">E-pasts</a>')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelector('script')).toBeNull()
    expect(doc.querySelector('p')?.textContent).toBe('<script>тест</script> & š')
    expect(doc.querySelector('a')?.getAttribute('href')).toBe('mailto:info@luxurychocolate.lv')
    expect(encodeEmailHtmlUnicode(html)).toBe(html)
  })
})