"use client";

import { motion } from 'framer-motion';
import { Loader2, ArrowRight, RotateCcw, ArrowUpRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import SectionReveal from '@/components/animations/SectionReveal';
import { SectionIndex } from '@/components/ui/SectionIndex';
import ChatMessageContent from '@/components/ui/ChatMessageContent';
import { useChat } from '@/components/ai/ChatProvider';
import ChatFeedback from '@/components/ai/ChatFeedback';

const SAMPLE_QUESTION_KEYS = ['q1', 'q2', 'q3', 'q4'] as const;

export default function AIAssistant() {
  const t = useTranslations('aiAssistant');
  const locale = useLocale();
  const { messages, isLoading, isResetting, send, clear } = useChat();
  const stickToBottom = useRef(true);
  const [input, setInput] = useState('');
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const inputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | null = null;

    const checkService = async () => {
      if (document.visibilityState === 'hidden') return;
      controller?.abort();
      const current = new AbortController();
      controller = current;
      const timeout = setTimeout(() => current.abort(), 5000);
      try {
        const response = await fetch(`${API_URL}/health`, { signal: current.signal, cache: 'no-store' });
        const available = response.ok && (await response.json()).status === 'healthy';
        if (!disposed && controller === current) setServiceStatus(available ? 'available' : 'unavailable');
      } catch {
        if (!disposed && controller === current) setServiceStatus('unavailable');
      } finally {
        clearTimeout(timeout);
      }
    };

    void checkService();
    const interval = setInterval(checkService, 60000);
    document.addEventListener('visibilitychange', checkService);
    return () => {
      disposed = true;
      controller?.abort();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', checkService);
    };
  }, [API_URL]);

  useEffect(() => {
    if (chatContainerRef.current && stickToBottom.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
  }, [messages, isLoading]);

  const sendMessage = (text: string) => {
    if (!text.trim() || isLoading || isResetting) return;
    stickToBottom.current = true;
    setInput('');
    void send(text).then(() => {
      if (
        document.activeElement === document.body ||
        document.querySelector('#ai-assistant')?.contains(document.activeElement)
      ) {
        inputRef.current?.focus({ preventScroll: true });
      }
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setInput('');
    void clear();
  };

  const isTr = locale === 'tr';

  return (
    <section
      id="ai-assistant"
      className="relative py-24 sm:py-28 lg:py-32 px-4 md:px-6 bg-[#0E0E0E] portfolio-light:bg-paper content-visibility-auto"
    >
      <div className="relative z-10 max-w-[1100px] w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-start">
          {/* Sol Sütun: Başlık + Aktif Sohbet + Sade Giriş Alanı */}
          <SectionReveal delay={0}>
            <div className="min-w-0">
              <div className="mb-6 sm:mb-8">
                <SectionIndex
                  index="06"
                  label={t('badge')}
                  status={
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#636363] portfolio-light:text-ink-accent">
                      <span
                        aria-hidden="true"
                        className={`size-2 shrink-0 rounded-full ${
                          serviceStatus === 'available'
                            ? 'bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E]'
                            : serviceStatus === 'unavailable'
                              ? 'bg-[#636363] portfolio-light:bg-[#636363]'
                              : 'bg-[#636363]/50 portfolio-light:bg-ink-muted'
                        }`}
                      />
                      <span role="status" data-service-status={serviceStatus}>
                        {t(`serviceStatus.${serviceStatus}`)}
                      </span>
                    </span>
                  }
                />
                <h2 className="text-2xl sm:text-5xl md:text-[52px] font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight leading-[1.1] mb-2 sm:mb-3">
                  {t('title')}
                </h2>
                <p className="text-xs sm:text-[15px] leading-relaxed sm:leading-[1.8] text-[#CDCDCD]/65 portfolio-light:text-ink-muted max-w-[560px]">
                  {t('subtitle')}
                </p>
              </div>

              {/* Sohbet Geçmişi (Yalnızca mesaj varken görünür) */}
              {messages.length > 0 && (
                <div className="mb-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#636363]/30 portfolio-light:border-paper-line">
                    <span className="font-mono text-xs text-[#636363] portfolio-light:text-ink-accent normal-case tracking-normal">
                      {isTr ? 'Sohbet Geçmişi' : 'Conversation'}
                    </span>
                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={isResetting}
                      className="flex items-center gap-1.5 text-xs font-mono text-[#CDCDCD]/60 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>{isTr ? 'Temizle' : 'Clear'}</span>
                    </button>
                  </div>

                  <div
                    ref={chatContainerRef}
                    role="region"
                    aria-label={isTr ? 'Sohbet mesajları' : 'Conversation messages'}
                    onScroll={(event) => {
                      const el = event.currentTarget;
                      stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
                    }}
                    className="space-y-4 max-h-[380px] overflow-y-auto pr-1"
                  >
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] px-4 py-3 rounded-2xl text-[14.5px] leading-relaxed ${
                            message.role === 'user'
                              ? 'bg-[#CDCDCD] portfolio-light:bg-paper-selected border border-[#636363]/35 portfolio-light:border-paper-line text-[#0E0E0E] portfolio-light:text-ink rounded-tr-sm'
                              : 'bg-[#232323] portfolio-light:bg-paper-raised border border-[#636363]/35 portfolio-light:border-paper-line text-[#CDCDCD] portfolio-light:text-ink rounded-tl-sm'
                          }`}
                        >
                          <ChatMessageContent
                            className={message.role === 'assistant' ? 'chat-assistant-copy' : undefined}
                            content={message.content}
                            isUser={message.role === 'user'}
                          />
                        </div>
                      </div>
                    ))}

                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-2xl rounded-tl-sm bg-[#232323] portfolio-light:bg-paper-raised border border-[#636363]/35 portfolio-light:border-paper-line max-w-[200px]"
                      >
                        <Loader2
                          className="w-3.5 h-3.5 text-[#CDCDCD] portfolio-light:text-ink-accent animate-spin"
                          aria-hidden="true"
                        />
                        <span className="text-xs font-mono text-[#CDCDCD]/65 portfolio-light:text-ink-muted tracking-wider">
                          {isTr ? 'Düşünüyor...' : 'Thinking...'}
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Sade ve Şık Tek Satır Giriş Alanı */}
              <form onSubmit={handleSubmit} className="relative">
                <div className="relative flex items-center rounded-2xl bg-[#232323]/60 portfolio-light:bg-paper-raised border border-[#636363]/40 portfolio-light:border-paper-line hover:border-[#CDCDCD]/45 portfolio-light:hover:border-paper-line-strong focus-within:border-[#CDCDCD]/65 portfolio-light:focus-within:border-paper-line-strong focus-within:bg-[#232323] portfolio-light:focus-within:bg-paper-tint transition-all p-2 sm:p-2.5">
                  <input
                    ref={inputRef}
                    type="text"
                    maxLength={2000}
                    enterKeyHint="send"
                    aria-label={isTr ? 'Duran hakkında sorunuz' : 'Your question about Duran'}
                    aria-describedby="ai-input-help"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      isTr
                        ? "Aklınızdaki soruyu yazın ve Enter'a basın..."
                        : 'Ask anything and press Enter...'
                    }
                    disabled={isLoading || isResetting}
                    style={{ outline: 'none', boxShadow: 'none' }}
                    className="flex-1 min-w-0 bg-transparent px-4 py-2 text-base sm:text-[15px] text-[#CDCDCD] portfolio-light:text-ink placeholder:text-[#636363] portfolio-light:placeholder:text-ink-muted outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 ring-0 border-none shadow-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || isResetting || !input.trim()}
                    aria-label={t('sendButton')}
                    className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] text-[#0E0E0E] portfolio-light:text-[#CDCDCD] font-semibold text-xs sm:text-sm hover:opacity-90 active:scale-95 transition-all disabled:opacity-25 disabled:cursor-not-allowed flex items-center gap-2 shrink-0 shadow-sm cursor-pointer"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#0E0E0E] portfolio-light:text-[#CDCDCD]" />
                    ) : (
                      <>
                        <span className="hidden sm:inline">{isTr ? 'Sor' : 'Ask'}</span>
                        <ArrowRight className="w-4 h-4 text-[#0E0E0E] portfolio-light:text-[#CDCDCD]" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div id="ai-input-help">
                <span className="sr-only">
                  {isTr
                    ? `En fazla 2000 karakter. Şu an ${input.length} karakter.`
                    : `Maximum 2000 characters. Currently ${input.length}.`}
                </span>
                {input.length > 1500 && (
                  <p aria-live="polite" className="mt-2 font-mono text-xs tabular-nums text-[#636363] portfolio-light:text-ink-muted">
                    {input.length}/2000
                  </p>
                )}
              </div>

              <ChatFeedback />
            </div>
          </SectionReveal>

          {/* Sağ Sütun: Numaralı Örnek Sorular Dizini (01–04 Çizgisel Liste) */}
          <SectionReveal delay={0.15}>
            <div className="w-full lg:pt-2">
              <div className="flex items-center justify-between font-mono text-xs text-[#636363] portfolio-light:text-ink-muted mb-3">
                <span>{isTr ? 'Örnek Sorular' : 'Sample Questions'}</span>
                <span className="tabular-nums">0{SAMPLE_QUESTION_KEYS.length}</span>
              </div>

              <div className="divide-y divide-[#636363]/25 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line">
                {SAMPLE_QUESTION_KEYS.map((key, idx) => {
                  const question = t(`sampleQuestions.${key}`);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isLoading || isResetting}
                      onClick={() => sendMessage(question)}
                      className="group w-full text-left py-3.5 sm:py-4 px-1 flex items-center justify-between gap-3 hover:bg-[#232323]/45 portfolio-light:hover:bg-paper-raised/70 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E]"
                    >
                      <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs font-semibold text-[#636363] portfolio-light:text-ink-accent tabular-nums shrink-0"
                        >
                          0{idx + 1}
                        </span>
                        <span className="text-sm sm:text-[14.5px] leading-snug text-[#CDCDCD]/85 portfolio-light:text-ink-muted group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink transition-colors">
                          {question}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#636363] portfolio-light:text-ink-muted group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
