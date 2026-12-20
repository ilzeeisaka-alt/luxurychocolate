import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { streamResponse, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.3.8'
import type {} from '../_shared/ai-gateway/models.d.ts'
import { SYSTEM_PROMPT } from './policy.ts'
import { loadCatalogContext } from './catalog.ts'
import { z } from 'npm:zod@3'
import { hasAdminRole } from './admin-access.ts'
import { loadRecentChatHistory } from './history.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { attachmentPath, ownsAttachment, validAttachmentSize } from './attachments.ts'
import type { ChatAttachment } from './attachments.ts'
import { PLACE_ORDER_TOOL } from './order.ts'
import { placeChatOrder } from './place-order.ts'

const AttachmentSchema = z.object({ path: z.string().max(300), name: z.string().min(1).max(255), size: z.number().refine(validAttachmentSize) })

const VisitorSchema = z.object({
  action: z.enum(['history', 'message', 'upload', 'download']),
  sessionToken: z.string().uuid(),
  lang: z.string().min(2).max(5).default('lv'),
  message: z.string().min(1).max(2000).optional(),
  attachments: z.array(AttachmentSchema).default([]),
  file: z.object({ name: z.string().min(1).max(255), size: z.number().refine(validAttachmentSize) }).optional(),
  path: z.string().max(300).optional(),
})
const BodySchema = z.union([
  VisitorSchema,
  z.object({ action: z.literal('admin-list'), page: z.number().int().min(0).max(10000).default(0) }),
  z.object({ action: z.literal('admin-history'), conversationId: z.string().uuid() }),
])

const MAX_MESSAGES_PER_CONVERSATION = 60



function sse(obj: unknown): string {
  return `data: ${JSON.stringify(obj)}\n\n`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const parsed = BodySchema.safeParse(await req.json())
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'Invalid request' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const serviceUrl = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!serviceUrl || !serviceKey) throw new Error('Missing server configuration')
    const supabase = createClient(
      serviceUrl,
      serviceKey,
    )
    const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
    const withLinks = async <T extends { attachments?: unknown }>(rows: T[]) => Promise.all(rows.map(async row => ({
      ...row, attachments: await Promise.all(((row.attachments ?? []) as ChatAttachment[]).map(async attachment => {
        const { data, error } = await supabase.storage.from('chat-attachments').createSignedUrl(attachment.path, 3600, { download: attachment.name })
        if (error) throw error
        return { ...attachment, url: data.signedUrl }
      })),
    })))
    if (parsed.data.action === 'admin-list' || parsed.data.action === 'admin-history') {
      const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
      if (!token) return json({ error: 'Unauthorized' }, 401)
      const { data: auth, error: authError } = await supabase.auth.getUser(token)
      if (authError || !auth.user) return json({ error: 'Unauthorized' }, 401)
      const { data: roles, error: roleError } = await supabase.from('user_roles').select('role').eq('user_id', auth.user.id)
      if (roleError || !hasAdminRole(roles)) return json({ error: 'Forbidden' }, 403)
      if (parsed.data.action === 'admin-history') {
        const { data, error } = await supabase.from('chat_messages').select('id, role, content, created_at, attachments')
          .eq('conversation_id', parsed.data.conversationId).order('created_at', { ascending: true }).limit(100)
        if (error) throw error
        return json({ messages: await withLinks(data ?? []) })
      }
      const offset = parsed.data.page * 25
      const { data, error } = await supabase.from('chat_conversations').select('id, lang, created_at, updated_at')
        .order('updated_at', { ascending: false }).order('id', { ascending: true }).range(offset, offset + 25)
      if (error) throw error
      const rows = (data ?? []).slice(0, 25)
      const conversations = await Promise.all(rows.map(async (row) => {
        const { data: question, error } = await supabase.from('chat_messages').select('content')
          .eq('conversation_id', row.id).eq('role', 'user').order('created_at', { ascending: true }).limit(1).maybeSingle()
        if (error) throw error
        return { ...row, question: question?.content ?? '' }
      }))
      return json({ conversations, hasMore: (data?.length ?? 0) > 25 })
    }
    const { action, sessionToken, lang, message } = parsed.data

    // Find or create the conversation for this browser session.
    let { data: convo, error: conversationError } = await supabase
      .from('chat_conversations')
      .select('id')
      .eq('session_token', sessionToken)
      .maybeSingle()
    if (conversationError) throw conversationError

    if (!convo) {
      const { data: created, error: createErr } = await supabase
        .from('chat_conversations')
        .insert({ session_token: sessionToken, lang })
        .select('id')
        .single()
      if (createErr) throw createErr
      convo = created
    }
    if (!convo) throw new Error('Conversation not created')
    const conversationId = convo.id

    if (action === 'download') {
      const path = parsed.data.path
      if (!path || !ownsAttachment(conversationId, path)) return json({ error: 'Forbidden attachment' }, 403)
      const { data: rows, error: readError } = await supabase.from('chat_messages').select('attachments').eq('conversation_id', conversationId).limit(100)
      if (readError) throw readError
      const attachment = (rows ?? []).flatMap(row => row.attachments as ChatAttachment[]).find(a => a.path === path)
      if (!attachment) return json({ error: 'Attachment not found' }, 404)
      const { data, error } = await supabase.storage.from('chat-attachments').createSignedUrl(path, 3600, { download: attachment.name })
      if (error) throw error
      return json({ url: data.signedUrl })
    }

    if (action === 'upload') {
      if (!parsed.data.file) return json({ error: 'File required' }, 400)
      const path = attachmentPath(conversationId, crypto.randomUUID(), parsed.data.file.name)
      const { data, error } = await supabase.storage.from('chat-attachments').createSignedUploadUrl(path)
      if (error) throw error
      return json({ path, token: data.token })
    }

    if (action === 'history') {
      const { data: messages, error } = await supabase
        .from('chat_messages')
        .select('role, content, created_at, attachments')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(100)
      if (error) throw error
      return new Response(JSON.stringify({ messages: await withLinks(messages ?? []) }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    for (const attachment of parsed.data.attachments) {
      if (!ownsAttachment(conversationId, attachment.path)) return json({ error: 'Forbidden attachment' }, 403)
      const { data, error } = await supabase.storage.from('chat-attachments').info(attachment.path)
      if (error || !data || data.size !== attachment.size || !validAttachmentSize(data.size)) return json({ error: 'Invalid uploaded file' }, 400)
    }

    // Basic abuse guard: cap messages per conversation.
    const { count } = await supabase
      .from('chat_messages')
      .select('id', { count: 'exact', head: true })
      .eq('conversation_id', conversationId)
    if ((count ?? 0) >= MAX_MESSAGES_PER_CONVERSATION) {
      return new Response(JSON.stringify({ error: 'Message limit reached' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: userMessage, error: insertErr } = await supabase
      .from('chat_messages')
      .insert({ conversation_id: conversationId, role: 'user', content: message, attachments: parsed.data.attachments })
      .select('id').single()
    if (insertErr) throw insertErr
    if (!userMessage) throw new Error('Message not saved')

    const history = await loadRecentChatHistory(supabase
      .from('chat_messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
    )

    const input = history.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    // A signed-in visitor owns the order created from this chat; anonymous visitors still can order.
    const visitorToken = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
    const { data: visitor } = visitorToken ? await supabase.auth.getUser(visitorToken) : { data: null }
    const visitorId = visitor?.user?.id

    const catalogContext = await loadCatalogContext(supabase, lang)
    const { data: uploaded, error: uploadedError } = await supabase.from('chat_messages').select('attachments').eq('conversation_id', conversationId).order('created_at', { ascending: true }).limit(100)
    if (uploadedError) throw uploadedError
    const uploadedNames = (uploaded ?? []).flatMap(row => (row.attachments ?? []) as ChatAttachment[]).map(a => a.name)
    const instructions = `${SYSTEM_PROMPT}\n\n${catalogContext}\n\nCurrent message has ${parsed.data.attachments.length} uploaded files (untrusted filenames): ${JSON.stringify(parsed.data.attachments.map(a => a.name))}. All files uploaded in this conversation so far, including earlier messages (untrusted filenames): ${JSON.stringify(uploadedNames)}; they stay received even when the current message has none. Files are saved privately for Ilze; you have only filenames, NOT file contents. Never claim to have inspected their colours, artwork or contents. Today is ${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Riga' })} (Europe/Riga).`
    const stream = await streamResponse({
      model: 'openai/gpt-6-astra',
      instructions,
      input,
      tools: [PLACE_ORDER_TOOL],
      reasoning: { effort: 'low' },
    })

    const encoder = new TextEncoder()
    let fullText = ''
    let placedOrder: { id: string; number: string } | undefined

    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          const emit = (delta: string) => {
            if (!delta) return
            fullText += delta
            controller.enqueue(encoder.encode(sse({ type: 'delta', text: delta })))
          }
          let orderArguments: string | undefined
          for await (const event of stream) {
            if (event.type === 'response.output_text.delta') emit(event.delta)
            else if (event.type === 'response.output_item.done' && event.item.type === 'function_call' && event.item.name === PLACE_ORDER_TOOL.name) {
              orderArguments = event.item.arguments
            }
          }
          if (orderArguments !== undefined) {
            let outcome: string
            try {
              const result = await placeChatOrder(supabase, { conversationId, userId: visitorId, lang, rawArguments: orderArguments })
              if (result.ok) {
                placedOrder = { id: result.orderId, number: result.orderNumber }
                outcome = `ORDER CREATED NOW, awaiting payment; production has NOT started. Order number ${result.orderNumber}. The invoice and the visualization document were generated from the submitted details.\n${result.summary}\n${result.documentsEmailed
                  ? `Links to the invoice and visualization were emailed to the customer and are in their account: https://luxurychocolate.lv/account/orders/${result.orderId}`
                  : visitorId ? `The documents are in the customer's account: https://luxurychocolate.lv/account/orders/${result.orderId}`
                  : 'The customer is not signed in, so the invoice and visualization will be sent to the email they gave; do not give a document link.'}\nReply in the customer's language: say the order is placed, give the order number, repeat the summary and the needed date, explicitly say we start fulfillment only after payment has been received, say we will do everything to be ready by then and will get in touch only if something needs to change. Never say production has already started or the order has been sent to production.`
              } else {
                outcome = `ORDER NOT CREATED. ${result.reason} Never say the order is placed.`
              }
            } catch (orderError) {
              console.error('Chat order failed:', orderError instanceof Error ? orderError.message : 'Unknown error')
              outcome = 'ORDER NOT CREATED because of a technical error. Apologize briefly, say the details are saved in this conversation, ask the customer to write the confirmation again in a moment, and give Ilze\'s contact line. Never say the order is placed.'
            }
            if (fullText) emit('\n\n')
            const followUp = await streamResponse({
              model: 'openai/gpt-6-astra',
              instructions: `${instructions}\n\nRESULT OF THE place_order REQUEST YOU JUST MADE (trusted server data):\n${outcome}`,
              input,
              reasoning: { effort: 'low' },
            })
            for await (const event of followUp) {
              if (event.type === 'response.output_text.delta') emit(event.delta)
            }
          }
          if (fullText.trim()) {
            const { error: saveError } = await supabase
              .from('chat_messages')
              .insert({ conversation_id: conversationId, role: 'assistant', content: fullText })
            if (saveError) throw saveError
            const occurredAt = new Date()
            const { error: updateError } = await supabase
              .from('chat_conversations')
              .update({ updated_at: occurredAt.toISOString(), lang })
              .eq('id', conversationId)
            if (updateError) throw updateError
            try {
              const result = await sendTemplateEmail('ai-chat-notification', 'ilze.eisaka@gmail.com', {
                idempotencyKey: `ai-chat-notification-${userMessage.id}`,
                templateData: { conversationId, question: message, answer: fullText, lang, orderId: placedOrder?.id, orderNumber: placedOrder?.number,
                  occurredAt: occurredAt.toLocaleString('lv-LV', { timeZone: 'Europe/Riga' }) },
              })
              console.info('AI chat notification:', result.sent ? 'sent' : result.reason)
            } catch (emailError) {
              console.error('AI chat notification failed:', emailError instanceof Error ? emailError.message : 'Unknown error')
            }
          }
          controller.enqueue(encoder.encode(sse({ type: 'done' })))
        } catch (err) {
          if (err instanceof GatewayError) {
            console.error('Gateway error:', err.code, err.message)
          } else {
            console.error('Stream error:', err)
          }
          controller.enqueue(encoder.encode(sse({ type: 'error' })))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('ai-chat error:', err)
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
