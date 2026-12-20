export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024 * 1024
export interface ChatAttachment { path: string; name: string; size: number; url?: string }
export function validAttachmentSize(size: number) {
  return Number.isSafeInteger(size) && size > 0 && size <= MAX_ATTACHMENT_BYTES
}
export function attachmentPath(conversationId: string, id: string, name: string) {
  return `${conversationId}/${id}/${name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-180) || 'file'}`
}
export function ownsAttachment(conversationId: string, path: string) {
  return new RegExp(`^${conversationId}/[0-9a-f-]{36}/[a-zA-Z0-9._-]{1,180}$`).test(path)
    && !path.split('/').includes('..')
}