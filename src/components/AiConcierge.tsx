import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { LangCode } from '../lib/bookingStore';
import { STUDIO_INFO, type TranslationBundle } from '../i18n/translations';
import type { ConfirmedBookingView } from './BookingSection';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdBooking?: ConfirmedBookingView | null;
  isError?: boolean;
  retryText?: string;
}

interface AiConciergeProps {
  lang: LangCode;
  t: TranslationBundle;
  onGoToBooking: () => void;
  onBookingCreated: () => void;
}

function renderFormattedText(text: string): React.ReactNode {
  // Safely split bold markers (**text**) without raw HTML injection
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('**') && seg.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#FCE7A2]">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{seg}</React.Fragment>;
  });
}

export const AiConcierge: React.FC<AiConciergeProps> = ({
  lang,
  t,
  onGoToBooking,
  onBookingCreated,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: t.chat.welcomeMessage,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Sync initial welcome message when language changes if user hasn't started chatting yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'model', text: t.chat.welcomeMessage }];
      }
      return prev;
    });
  }, [t.chat.welcomeMessage]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload: { role: 'user' | 'model'; text: string }[] = [];
    for (let i = 0; i < messages.length; i += 1) {
      const m = messages[i];
      if (m.id === 'welcome' || m.isError) continue;
      if (m.role === 'user') {
        const next = messages[i + 1];
        if (!next || next.isError || next.role !== 'model') continue;
      }
      historyPayload.push({ role: m.role, text: m.text });
    }

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          uiLanguage: lang,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json()
        : { error: t.chat.errorFallback };

      if (!res.ok) {
        const errorText =
          res.status === 429 || data.code === 'QUOTA_EXCEEDED'
            ? t.chat.quotaExceeded
            : res.status >= 500
              ? t.chat.errorFallback
              : data.error || t.chat.errorFallback;
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'model',
            text: errorText,
            isError: true,
            retryText: trimmed,
          },
        ]);
        return;
      }

      if (data.createdBooking) {
        onBookingCreated();
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply || t.chat.errorFallback,
          createdBooking: data.createdBooking || null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'model',
          text: t.chat.errorFallback,
          isError: true,
          retryText: trimmed,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#16120D] border border-[#D4A94A]/55 text-[#DFB456] hover:border-[#FBF0CC] hover:bg-[#1E1912] shadow-[0_12px_30px_rgba(0,0,0,0.8)] transition-colors cursor-pointer"
          aria-label={t.chat.launcherLabel}
          title={t.chat.launcherLabel}
        >
          <Sparkles className="w-5 h-5" />
          <span
            className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#DFB456] border border-[#0B0907]"
            aria-hidden="true"
          />
        </button>
      ) : (
        <div
          className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[80vh] rounded-xl border border-[#D4AF37]/35 bg-[#0B0B0B] shadow-[0_24px_60px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
          role="dialog"
          aria-label={t.chat.title}
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 border-b border-[#D4AF37]/20 bg-[#111111] flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="font-display text-lg font-semibold text-[#FCE7A2] truncate">
                {t.chat.title}
              </div>
              <div className="text-[11px] font-mono text-[#B69347] truncate">
                {t.chat.subtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-md border border-[#D4AF37]/25 text-[#E8C56E] hover:bg-[#D4AF37]/15 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 text-sm"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#D4AF37] text-[#070707] font-medium'
                      : msg.isError
                        ? 'bg-amber-950/40 border border-amber-400/40 text-amber-200'
                        : 'bg-[#141414] border border-[#D4AF37]/20 text-[#E8C56E]'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                  {msg.isError && msg.retryText && (
                    <div className="mt-2">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => sendMessage(msg.retryText!)}
                        className="px-2.5 py-1 rounded border border-amber-300/40 bg-amber-900/40 hover:bg-amber-800/50 text-xs font-medium text-amber-100 cursor-pointer disabled:opacity-50"
                      >
                        {t.chat.retryBtn}
                      </button>
                    </div>
                  )}
                </div>

                {msg.createdBooking && (
                  <div className="mt-2 max-w-[88%] rounded-lg border border-[#D4AF37]/40 bg-[#121212] p-3 text-xs space-y-1">
                    <div className="font-semibold text-[#FCE7A2] flex items-center gap-1.5">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {msg.createdBooking.referenceCode} · {msg.createdBooking.serviceName}
                    </div>
                    <div className="font-mono text-[#B69347] tabular-nums">
                      {msg.createdBooking.date} · {msg.createdBooking.time} · $
                      {msg.createdBooking.price}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="rounded-lg px-3.5 py-2.5 bg-[#141414] border border-[#D4AF37]/20 text-xs font-mono text-[#B69347]">
                  {t.chat.thinking}
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts & utility shortcuts */}
          <div className="px-3.5 py-2 border-t border-[#D4AF37]/15 bg-[#0D0D0D] space-y-2 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {t.chat.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                  className="px-2.5 py-1 rounded border border-[#D4AF37]/25 bg-[#141414] hover:border-[#D4AF37]/60 text-[11px] text-[#E8C56E] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onGoToBooking();
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border border-[#D4AF37]/25 text-[11px] font-medium text-[#FCE7A2] hover:bg-[#D4AF37]/10 whitespace-nowrap cursor-pointer"
              >
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                {t.chat.openBookingBtn}
              </button>
              <a
                href={STUDIO_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border border-[#D4AF37]/25 text-[11px] font-medium text-[#FCE7A2] hover:bg-[#D4AF37]/10 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                {t.chat.openWhatsappBtn}
              </a>
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#D4AF37]/20 bg-[#080808] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.inputPlaceholder}
              className="flex-1 px-3 py-2 rounded-md bg-[#121212] border border-[#D4AF37]/25 text-xs sm:text-sm text-[#FCE7A2] placeholder:text-[#B69347]/50 focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md btn-gold-primary shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              aria-label={t.chat.sendBtn}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
