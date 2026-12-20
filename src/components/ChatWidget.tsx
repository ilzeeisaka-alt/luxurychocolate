import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MessageCircle, X, Send, Loader2, Paperclip } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { validAttachmentSize } from "../../supabase/functions/ai-chat/attachments";
import type { ChatAttachment } from "../../supabase/functions/ai-chat/attachments";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { getChatWidgetStrings } from "@/i18n/chatWidget";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ProductVisualization from "@/components/ProductVisualization";
import { chatVisualizationSource, type ChatVisualizationSource } from "@/lib/chatVisualization";
import { pickI18n } from "@/i18n/useCurrentLang";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/ai-chat`;
const TOKEN_KEY = "lc_chat_token";

function getSessionToken(): string {
  let token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
}

function ChatVisualizationPage({ source, lang, onDraft }: { source: ChatVisualizationSource; lang: string; onDraft: (draft: { name: string; email: string; idea: string }) => void }) {
  const { data, isError } = useQuery({
    queryKey: ['chat-visualization-product', source.slug],
    queryFn: async () => {
      const { data: product, error } = await supabase.from('products').select('id, name, name_i18n').eq('slug', source.slug).eq('published', true).single();
      if (error) throw error;
      const { data: images, error: imageError } = await supabase.from('product_images').select('url').eq('product_id', product.id).order('is_primary', { ascending: false }).order('sort_order').limit(1);
      if (imageError) throw imageError;
      return { product, imageUrl: images?.[0]?.url ?? null };
    },
  });
  const loadFiles = async () => {
    const files: File[] = [];
    for (const attachment of source.attachments) {
      const response = await fetch(FUNCTION_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
        body: JSON.stringify({ action: 'download', sessionToken: getSessionToken(), lang, path: attachment.path }),
      });
      if (!response.ok) throw new Error('Private attachment unavailable');
      const { url } = await response.json();
      const download = await fetch(url);
      if (!download.ok) throw new Error('Private attachment unavailable');
      files.push(new File([await download.blob()], attachment.name));
    }
    return files;
  };
  if (isError) return <p role="alert" className="text-sm text-destructive">{getChatWidgetStrings(lang).fileError}</p>;
  if (!data) return null;
  return <ProductVisualization productId={data.product.id} productName={pickI18n(data.product.name_i18n as Record<string, unknown>, lang, data.product.name)} imageUrl={data.imageUrl} chatSource={source} loadChatFiles={loadFiles} onChatDraft={onDraft} />;
}

export default function ChatWidget() {
  const lang = useCurrentLang();
  const t = getChatWidgetStrings(lang);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [navigationHeight, setNavigationHeight] = useState(56);
  const [visualization, setVisualization] = useState<ChatVisualizationSource | null>(null);
  const visualizationDraft = useRef<{ name: string; email: string; idea: string } | null>(null);

  useEffect(() => {
    let navigation: Element | null = null;
    const observer = new ResizeObserver(() => {
      if (navigation) setNavigationHeight(navigation.getBoundingClientRect().bottom);
    });
    const attach = () => {
      const next = document.getElementById("luxury-navigation")?.firstElementChild ?? null;
      if (next === navigation) return;
      observer.disconnect();
      navigation = next;
      if (navigation) {
        setNavigationHeight(navigation.getBoundingClientRect().bottom);
        observer.observe(navigation);
      }
    };
    attach();
    const mutations = new MutationObserver(attach);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, []);

  // Load saved conversation the first time the widget is opened.
  useEffect(() => {
    if (!open || historyLoaded) return;
    setHistoryLoaded(true);
    fetch(FUNCTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
      },
      body: JSON.stringify({ action: "history", sessionToken: getSessionToken(), lang }),
    })
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d: { messages?: ChatMessage[] }) => {
        if (Array.isArray(d.messages)) setMessages(d.messages);
      })
      .catch(() => {});
  }, [open, historyLoaded, lang]);

  // Keep the latest message in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, busy]);

  // Keep the input focused while chatting.
  useEffect(() => {
    if (open && !busy) inputRef.current?.focus();
  }, [open, busy]);

  const send = async () => {
    const text = input.trim() || (files.length ? t.filesMessage : "");
    if (!text || busy) return;
    setFileError("");
    setBusy(true);

    const attachments: ChatAttachment[] = [];
    try {
      for (const file of files) {
        if (!validAttachmentSize(file.size)) throw new Error("Invalid size");
        const response = await fetch(FUNCTION_URL, {
          method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
          body: JSON.stringify({ action: "upload", sessionToken: getSessionToken(), lang, file: { name: file.name, size: file.size } }),
        });
        if (!response.ok) throw new Error("Upload preparation failed");
        const prepared: { path: string; token: string } = await response.json();
        const { error } = await supabase.storage.from("chat-attachments").uploadToSignedUrl(prepared.path, prepared.token, file, { contentType: "application/octet-stream" });
        if (error) throw error;
        attachments.push({ path: prepared.path, name: file.name, size: file.size });
      }
    } catch {
      setFileError(t.fileError);
      setBusy(false);
      return;
    }
    setInput("");
    setFiles([]);
    setMessages((prev) => [...prev, { role: "user", content: text, attachments }, { role: "assistant", content: "" }]);

    try {
      // A signed-in customer owns the order placed from this chat and sees its documents in their account.
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          action: "message",
          sessionToken: getSessionToken(),
          lang,
          message: text,
          attachments,
        }),
      });

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let failed = false;
      let assistantText = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const evt = JSON.parse(line.slice(6)) as { type: string; text?: string };
            if (evt.type === "delta" && evt.text) {
              const delta = evt.text;
              assistantText += delta;
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last?.role === "assistant") {
                  next[next.length - 1] = { ...last, content: last.content + delta };
                }
                return next;
              });
            } else if (evt.type === "error") {
              failed = true;
            }
          } catch {
            // ignore malformed keep-alive lines
          }
        }
      }

      if (failed) throw new Error("stream error");
      const source = chatVisualizationSource([...messages, { role: 'user', content: text, attachments }, { role: 'assistant', content: assistantText }], t.filesMessage);
      if (source && JSON.stringify(source) !== JSON.stringify(visualization)) {
        const draft = visualizationDraft.current;
        setVisualization({ ...source, customerName: draft?.name || source.customerName, customerEmail: draft?.email || source.customerEmail,
          idea: draft && visualization && draft.idea !== visualization.idea ? `${draft.idea}\n${source.idea}`.slice(-2000) : source.idea });
      }
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant" && !last.content) {
          next[next.length - 1] = { ...last, content: t.error };
        }
        return next;
      });
    } finally {
      setBusy(false);
    }
  };

  const downloadAttachment = async (file: ChatAttachment) => {
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    try {
      const response = await fetch(FUNCTION_URL, {
        method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
        body: JSON.stringify({ action: "download", sessionToken: getSessionToken(), lang, path: file.path }),
      });
      if (!response.ok) throw new Error("Download failed");
      const data: { url: string } = await response.json();
      if (tab) tab.location.href = data.url;
      else window.location.assign(data.url);
    } catch { tab?.close(); setFileError(t.fileError); }
  };

  return (
    <>
      {visualization && <div className="fixed right-3 bottom-3 z-30 max-w-[calc(100vw-1.5rem)] print:hidden"><ChatVisualizationPage key={JSON.stringify(visualization)} source={visualization} lang={lang} onDraft={draft => { visualizationDraft.current = draft; }} /></div>}
      {/* Assistant entry directly below navigation */}
      {!open && (
        <Button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.title}
          aria-expanded={false}
          style={{ top: navigationHeight + 12 }}
          className="fixed right-3 z-30 h-11 max-w-[calc(100vw-1.5rem)] gap-2 rounded-md px-4 shadow-lg print:hidden sm:right-5"
        >
          <MessageCircle className="h-5 w-5" />
          <span>{t.title}</span>
        </Button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          role="dialog"
          aria-label={t.title}
          style={{ top: navigationHeight + 12, maxHeight: `calc(100dvh - ${navigationHeight + 24}px)` }}
          className="fixed right-3 z-30 flex h-[560px] w-[min(380px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl print:hidden sm:right-5"
        >
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div>
              <p className="text-sm font-semibold">{t.title}</p>
              <p className="text-xs opacity-80">{t.subtitle}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="h-8 w-8 shrink-0 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-background px-3 py-4">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-sm text-foreground">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{t.greeting}</ReactMarkdown>
            </div>

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
                >
                  {m.content}
                  {m.attachments?.map((file, index) => <div key={index} className="mt-1 break-all text-xs"><a href={file.url ?? "#"} onClick={event => { event.preventDefault(); void downloadAttachment(file); }} className="underline">{file.name}</a></div>)}
                </div>
              ) : (
                <div
                  key={i}
                  className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-sm text-foreground"
                >
                  {m.content ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                  ) : (
                    busy && i === messages.length - 1 && (
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        {t.typing}
                      </span>
                    )
                  )}
                </div>
              ),
            )}
          </div>

          <div className="border-t border-border bg-card p-3">
            <p className="mb-2 text-xs text-muted-foreground">{t.fileHint}</p>
            {files.length > 0 && <div className="mb-2 max-h-24 overflow-y-auto">{files.map((file, index) => <div key={index} className="flex items-center gap-2 text-xs"><span className="min-w-0 flex-1 truncate">{file.name}</span><button type="button" disabled={busy} aria-label={`${t.removeFile}: ${file.name}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}><X className="h-4 w-4" /></button></div>)}</div>}
            {fileError && <p role="alert" className="mb-2 text-xs text-destructive">{fileError}</p>}
            <input ref={fileRef} type="file" multiple className="hidden" aria-label={t.attach} onChange={event => {
              const selected = Array.from(event.target.files ?? []);
              if (selected.some(file => !validAttachmentSize(file.size))) setFileError(t.fileError);
              else { setFiles(current => [...current, ...selected]); setFileError(""); }
              event.target.value = "";
            }} />
            <div className="flex items-end gap-2">
            <Button type="button" variant="outline" size="icon" disabled={busy} aria-label={t.attach} onClick={() => fileRef.current?.click()}><Paperclip className="h-4 w-4" /></Button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder={t.placeholder}
              rows={1}
              maxLength={2000}
              className="max-h-28 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button
              size="icon"
              type="button"
              onClick={() => void send()}
              disabled={busy || (!input.trim() && !files.length)}
              aria-label={t.send}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
