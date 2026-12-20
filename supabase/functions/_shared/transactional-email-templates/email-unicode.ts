/** Preserve Unicode in HTML through mail transports that split UTF-8 bytes.
 * Run after React has escaped and rendered the HTML, never on template props.
 * Numeric entities render as the original letters, including astral characters.
 */
export function encodeEmailHtmlUnicode(html: string): string {
  return html.replace(/[^\x00-\x7F]/gu, character => `&#${character.codePointAt(0)};`)
}