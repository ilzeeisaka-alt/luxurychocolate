import type { ChatAttachment } from '../../supabase/functions/ai-chat/attachments'

export interface ChatVisualizationSource {
  slug: string
  idea: string
  customerName: string
  customerEmail: string
  attachments: ChatAttachment[]
}

export function visualizationSlug(content: string): string | null {
  for (const match of content.matchAll(/https:\/\/luxurychocolate\.lv\/veikals\/[^\s)]+/g)) {
    try {
      const url = new URL(match[0])
      const slug = url.pathname.split('/')[2]
      if (url.searchParams.get('vizualizacija') === '1' && slug && /^[a-z0-9-]+$/.test(slug)) return slug
    } catch { /* Ignore invalid links. */ }
  }
  return null
}

export function chatVisualizationSource(messages: { role: string; content: string; attachments?: ChatAttachment[] }[], filesMessage: string): ChatVisualizationSource | null {
  const latest = messages[messages.length - 1]
  if (latest?.role !== 'assistant') return null
  const slug = visualizationSlug(latest.content)
  if (!slug) return null
  const users = messages.filter(message => message.role === 'user')
  const attachments = Array.from(new Map(users.flatMap(message => message.attachments ?? []).map(file => [file.path, file])).values())
    .filter(file => /\.(svg|pdf|png|jpe?g|webp|gif|bmp|avif|tiff?|ico)$/i.test(file.name))
  const text = users.map(message => message.content.trim()).filter(value => value && value !== filesMessage).join('\n')
  if (!attachments.length || text.length < 3) return null
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? ''
  // Read explicit contact labels only, never invent a contact name.
  const name = text.match(/(?:^|\n)(?:Vārds(?:\s*\/\s*uzņēmums)?|Uzņēmums|Name(?:\s*\/\s*company)?|Company|Имя|Компания)\s*:\s*([^\n,;]+)/i)?.[1]?.trim() ?? ''
  return { slug, idea: text.slice(-2000), customerName: name.slice(0, 120), customerEmail: email, attachments }
}

export function canAutoGenerate(input: { name: string; email: string; idea: string; consent: boolean; hasLogo: boolean; hasPhoto: boolean; pending: boolean; failedReferences?: number }) {
  return input.consent && input.hasLogo && input.hasPhoto && !input.pending && !input.failedReferences
    && input.name.trim().length >= 2 && input.name.length <= 120
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) && input.email.length <= 254
    && input.idea.trim().length >= 3 && input.idea.length <= 2000
}