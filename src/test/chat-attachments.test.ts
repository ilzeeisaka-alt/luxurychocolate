import { describe, expect, it } from 'vitest'
import { attachmentPath, ownsAttachment, validAttachmentSize, MAX_ATTACHMENT_BYTES } from '../../supabase/functions/ai-chat/attachments'
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy'

describe('Private chat attachments', () => {
  const conversation = '80767542-ee8d-46fa-90e7-1eaaf2d9f237'
  const id = '9233275f-d392-4505-8a49-a3f0c8746578'
  it('keeps each uploaded file scoped to its conversation', () => {
    const path = attachmentPath(conversation, id, '../logo.svg')
    expect(ownsAttachment(conversation, path)).toBe(true)
    expect(ownsAttachment(id, path)).toBe(false)
    expect(ownsAttachment(conversation, `${conversation}/${id}/../logo`)).toBe(false)
  })
  it('accepts the technical size boundary and rejects empty or oversized files', () => {
    expect(validAttachmentSize(MAX_ATTACHMENT_BYTES)).toBe(true)
    expect(validAttachmentSize(MAX_ATTACHMENT_BYTES + 1)).toBe(false)
    expect(validAttachmentSize(0)).toBe(false)
  })
  it('invites cumulative uploads without a file count limit or pretending to inspect files', () => {
    expect(SYSTEM_PROMPT).toContain('there is no file-count limit')
    expect(SYSTEM_PROMPT).toContain('using the paperclip button in this chat')
    expect(SYSTEM_PROMPT).toContain('You cannot inspect file contents')
  })
})