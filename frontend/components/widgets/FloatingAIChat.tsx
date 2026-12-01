"use client";

import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'framer-motion';
import {
  X,
  Send,
  Loader2,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { getPageScale } from '@/lib/page-scale';
import { useChat } from '@/components/ai/ChatProvider';
import ChatFeedback from '@/components/ai/ChatFeedback';
import ChatMessageContent from '@/components/ui/ChatMessageContent';
import VisorPodMascot, { type MascotMood } from '@/components/widgets/Mascot/VisorPodMascot';
import {
  playSyllableBlip,
  playWakeChime,
  playSendBlip,
} from '@/components/widgets/Mascot/botVoice';

const UI_COPY = {
  tr: {
    greeting: "Merhaba, ben Duran Gezer'in yapay zeka asistanıyım.",
    welcomeSpeech:
      "Hoş geldiniz. Duran Gezer'in projeleri, eğitimi, teknik yetkinlikleri veya özgeçmişi hakkında sorularınızı paylaşabilirsiniz.",
    statusIdle: 'Yanıta hazır',
    statusReading: 'Yazıyorsunuz…',
    statusThinking: 'Yanıt hazırlanıyor...',
    statusSpeaking: 'Yanıtlıyor…',
    statusHappy: 'Hazır',
    statusError: 'Yanıt alınamadı',
    inputPlaceholder: 'Duran Gezer hakkında bir soru yazın…',
    send: 'Gönder',
    clearChat: 'Sohbeti sıfırla',
    muteToggle: 'Maskot sesini aç/kapat',
    closeChat: 'Sohbeti kapat',
    closeGreeting: 'Mesajı kapat',
    openChat: 'AI Asistan ile görüşün',
  },
  en: {
    greeting: "Hello. I am Duran Gezer's AI assistant.",
    welcomeSpeech:
      "Welcome. You may inquire about Duran Gezer's projects, education, technical capabilities, or resume.",
    statusIdle: 'Ready to assist',
    statusReading: 'Typing…',
    statusThinking: 'Preparing response...',
    statusSpeaking: 'Responding…',
    statusHappy: 'Ready',
    statusError: 'No response',
    inputPlaceholder: 'Enter a question about Duran Gezer…',
    send: 'Send',
    clearChat: 'Reset chat',
    muteToggle: 'Toggle mascot sounds',
    closeChat: 'Close chat',
    closeGreeting: 'Dismiss message',
    openChat: 'Consult AI Assistant',
  },
} as const;

const POD_WIDTH = 74;
const POD_HEIGHT = 74;
const subscribeToNothing = () => () => {};

function computeBottomRightCoords(
  vw: number,
  vh: number
): { x: number; y: number } {
  const isMobile = window.innerWidth < 640;
  const marginX = isMobile ? 14 : 24;
  const marginBottom = isMobile ? 16 : 24;

  return {
    x: vw - POD_WIDTH - marginX,
    y: vh - POD_HEIGHT - marginBottom,
  };
}

export default function FloatingAIChat() {
  const rawLocale = useLocale();
  const locale = rawLocale === 'en' ? 'en' : 'tr';
  const copy = UI_COPY[locale];
  const prefersReducedMotion = useReducedMotion();

  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [hasEntered, setHasEntered] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [isPodOrBubbleHovered, setIsPodOrBubbleHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Conversation & live lip-sync states
  const {messages, isLoading, isResetting, error, send, clear} = useChat();
  const stickToBottom = useRef(true);
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechEnergy, setSpeechEnergy] = useState(0);
  const [speechTick, setSpeechTick] = useState(0);
  const [speech, setSpeech] = useState<{id: string; cursor: number} | null>(null);
  const seenReplyRef = useRef<string | null>(null);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestReply = messages.filter(message => message.role === 'assistant').at(-1);
  const speechTargetId = latestReply?.id || 'welcome';
  const speechTargetText = latestReply?.content || copy.welcomeSpeech;
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [typingProgress, setTypingProgress] = useState(0.5);
  const [transientMood, setTransientMood] = useState<'greeting' | 'happy' | 'error' | null>(null);
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const fixedFrameRef = useRef<HTMLDivElement>(null);
  const closedPodRef = useRef<HTMLDivElement>(null);
  const stageLiftRef = useRef<HTMLDivElement>(null);
  const isInputFocusedRef = useRef(false);
  const lockedScrollYRef = useRef<number | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transientMoodTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bubbleAutoHideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMutedRef = useRef(false);

  // Persist voice mute preference
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const muted = localStorage.getItem('dg_mascot_muted') === '1';
        setIsMuted(muted);
        isMutedRef.current = muted;
      } catch { /* Keep the default voice when storage is unavailable. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      try { localStorage.setItem('dg_mascot_muted', next ? '1' : '0'); } catch { /* Preference applies to this visit. */ }
      if (!next) {
        playWakeChime();
      }
      return next;
    });
  };

  const flashMood = useCallback((mood: 'greeting' | 'happy' | 'error', durationMs = 1100) => {
    if (transientMoodTimeoutRef.current) {
      clearTimeout(transientMoodTimeoutRef.current);
    }
    setTransientMood(mood);
    transientMoodTimeoutRef.current = setTimeout(() => {
      setTransientMood(null);
    }, durationMs);
  }, []);

  // Track exact inner viewport dimensions without thrashing during mobile keyboard open
  useEffect(() => {
    const updateViewport = () => {
      if (isInputFocusedRef.current && window.innerWidth < 640) {
        return;
      }
      const vv = window.visualViewport;
      const scale = getPageScale();
      const w =
        fixedFrameRef.current?.clientWidth ||
        document.documentElement.clientWidth / scale ||
        window.innerWidth / scale;
      const h = Math.round((vv ? vv.offsetTop + vv.height : window.innerHeight) / scale);
      setViewport((prev) =>
        prev.w === w && Math.abs(prev.h - h) < 2 ? prev : { w, h }
      );
    };

    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });
    window.visualViewport?.addEventListener('resize', updateViewport);

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
    };
  }, []);

  // Broadcast bottom-right position so BackToTop never overlaps
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('mascot-corner-change', {
        detail: { corner: 'bottom-right' },
      })
    );
  }, []);

  // Dock calmly in the bottom-right corner without any flying/writing opening choreography.
  useEffect(() => {
    const enterTimer = setTimeout(() => {
      setHasEntered(true);
      flashMood('greeting', 1800);
    }, 350);
    const firstBubbleTimer = setTimeout(() => {
      setShowBubble(true);
    }, 2050);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(firstBubbleTimer);
    };
  }, [flashMood]);

  const isPodVisible = hasEntered && viewport.w > 0 && !isOpen;

  // Auto-hide greeting bubble softly
  useEffect(() => {
    if (!showBubble || isPodOrBubbleHovered || isOpen) {
      if (bubbleAutoHideTimeoutRef.current) {
        clearTimeout(bubbleAutoHideTimeoutRef.current);
      }
      return;
    }

    bubbleAutoHideTimeoutRef.current = setTimeout(() => {
      setShowBubble(false);
    }, 7500);

    return () => {
      if (bubbleAutoHideTimeoutRef.current) {
        clearTimeout(bubbleAutoHideTimeoutRef.current);
      }
    };
  }, [showBubble, isPodOrBubbleHovered, isOpen]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (transientMoodTimeoutRef.current) clearTimeout(transientMoodTimeoutRef.current);
      if (bubbleAutoHideTimeoutRef.current) clearTimeout(bubbleAutoHideTimeoutRef.current);
    };
  }, []);

  const syncVisualViewport = useCallback(() => {
    if (typeof window === 'undefined') return;

    // Keep background page strictly at its exact scroll position while mobile keyboard is active
    if (isInputFocusedRef.current && lockedScrollYRef.current !== null && window.innerWidth < 640) {
      if (Math.abs(window.scrollY - lockedScrollYRef.current) >= 1 || window.scrollX !== 0) {
        window.scrollTo({
          top: lockedScrollYRef.current,
          left: 0,
          behavior: 'instant' as ScrollBehavior,
        });
      }
    }

    const frameEl = fixedFrameRef.current;
    const stageEl = stageLiftRef.current;
    const vv = window.visualViewport;
    const scale = getPageScale();

    const frameW = frameEl?.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    const frameH =
      frameEl?.getBoundingClientRect().height ||
      document.documentElement.clientHeight ||
      window.innerHeight;

    const isMobileTouch =
      frameW * scale < 640 || window.matchMedia('(pointer: coarse)').matches;

    if (!isMobileTouch) {
      if (stageEl) {
        stageEl.style.transform = 'translate3d(0, 0, 0)';
      }
      if (messagesContainerRef.current) {
        messagesContainerRef.current.style.maxHeight = '265px';
      }
      setIsKeyboardVisible(false);
      return;
    }

    const vvBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const visibleH = vv ? vv.height : window.innerHeight;
    const occludedBottom = Math.max(0, Math.round(frameH - vvBottom));

    const keyboardActive =
      occludedBottom > 110 ||
      (isInputFocusedRef.current && visibleH < frameH - 95);

    const baseBottom = 16;
    const desiredGap = keyboardActive ? 10 : 14;
    const liftPx =
      occludedBottom > 0
        ? Math.max(0, occludedBottom + desiredGap - baseBottom)
        : 0;

    if (stageEl) {
      stageEl.style.transform =
        liftPx > 0 ? `translate3d(0, -${liftPx / scale}px, 0)` : 'translate3d(0, 0, 0)';
    }

    if (messagesContainerRef.current) {
      const maxH = Math.max(
        84,
        Math.min(230, Math.round(visibleH / scale - (keyboardActive ? 124 : 210)))
      );
      messagesContainerRef.current.style.maxHeight = `${maxH}px`;
      if (keyboardActive) {
        messagesContainerRef.current.scrollTop =
          messagesContainerRef.current.scrollHeight;
      }
    }

    setIsKeyboardVisible((prev) => (prev !== keyboardActive ? keyboardActive : prev));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      isInputFocusedRef.current = false;
      lockedScrollYRef.current = null;
      document.documentElement.style.scrollBehavior = '';
      return;
    }

    let rafId: number | null = null;
    const handleViewportUpdate = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncVisualViewport();
      });
    };

    syncVisualViewport();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', handleViewportUpdate);
    vv?.addEventListener('scroll', handleViewportUpdate);
    window.addEventListener('resize', handleViewportUpdate, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      vv?.removeEventListener('resize', handleViewportUpdate);
      vv?.removeEventListener('scroll', handleViewportUpdate);
      window.removeEventListener('resize', handleViewportUpdate);
    };
  }, [isOpen, syncVisualViewport]);

  // Freeze background page scroll/shift on mobile while virtual keyboard input is focused
  useEffect(() => {
    if (!isOpen || !isInputFocused) return;
    if (typeof window === 'undefined' || window.innerWidth >= 640) return;

    if (lockedScrollYRef.current === null) {
      lockedScrollYRef.current = window.scrollY;
    }
    const savedY = lockedScrollYRef.current;
    document.documentElement.style.scrollBehavior = 'auto';

    const lockWindowScroll = () => {
      if (lockedScrollYRef.current === null) return;
      if (Math.abs(window.scrollY - lockedScrollYRef.current) >= 1 || window.scrollX !== 0) {
        window.scrollTo({
          top: lockedScrollYRef.current,
          left: 0,
          behavior: 'instant' as ScrollBehavior,
        });
      }
      syncVisualViewport();
    };

    const handleDocumentTouchStart = (e: TouchEvent) => {
      const target = e.target as Node | null;
      if (target && stageLiftRef.current && !stageLiftRef.current.contains(target)) {
        inputRef.current?.blur();
      }
    };

    const handleStageTouchMove = (e: TouchEvent) => {
      const target = e.target as Node | null;
      const msgBox = messagesContainerRef.current;
      if (
        target &&
        msgBox &&
        msgBox.contains(target) &&
        msgBox.scrollHeight > msgBox.clientHeight
      ) {
        return;
      }
      e.preventDefault();
    };

    const stageEl = stageLiftRef.current;
    window.addEventListener('scroll', lockWindowScroll, { passive: true });
    document.addEventListener('touchstart', handleDocumentTouchStart, { passive: true });
    stageEl?.addEventListener('touchmove', handleStageTouchMove, { passive: false });

    return () => {
      window.removeEventListener('scroll', lockWindowScroll);
      document.removeEventListener('touchstart', handleDocumentTouchStart);
      stageEl?.removeEventListener('touchmove', handleStageTouchMove);
      if (Math.abs(window.scrollY - savedY) >= 1 || window.scrollX !== 0) {
        window.scrollTo({
          top: savedY,
          left: 0,
          behavior: 'instant' as ScrollBehavior,
        });
      }
      lockedScrollYRef.current = null;
      document.documentElement.style.scrollBehavior = '';
    };
  }, [isOpen, isInputFocused, syncVisualViewport]);

  // Keep conversation scrolled smoothly to latest bubble
  useEffect(() => {
    if (isOpen && messagesContainerRef.current && stickToBottom.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [messages, speech, isLoading, isOpen, isKeyboardVisible, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setIsInputFocused(false);
        setIsKeyboardVisible(false);
        requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-portfolio-chat] button[aria-label="' + copy.openChat + '"]')?.focus());
      }
    };
    document.addEventListener('keydown', onKey);
    const timer = window.innerWidth >= 640 ? setTimeout(() => inputRef.current?.focus({preventScroll:true}), 200) : null;
    return () => {document.removeEventListener('keydown', onKey); if (timer) clearTimeout(timer);};
  }, [isOpen, copy.openChat]);

  // Animate only the mascot's presentation; shared history retains the complete answer.
  useEffect(() => {
    const fresh = seenReplyRef.current !== speechTargetId;
    if (isOpen || latestReply) seenReplyRef.current = speechTargetId;
    const frame = requestAnimationFrame(() => {
      setSpeech(null); setIsSpeaking(false); setSpeechEnergy(0);
      if (!fresh || !isOpen || prefersReducedMotion || isLoading) return;
      const step = Math.max(1, Math.min(3, Math.ceil(speechTargetText.length / 130)));
      let cursor = 0;
      const reveal = () => {
        const chunk = speechTargetText.slice(cursor, cursor + step);
        cursor = Math.min(cursor + step, speechTargetText.length);
        const last = chunk.at(-1) || '';
        const finished = cursor === speechTargetText.length;
        const vowel = chunk.match(/[aeıioöuüAEIİOÖUÜ]/)?.[0];
        setSpeech({id: speechTargetId, cursor});
        setIsSpeaking(!finished);
        setSpeechEnergy(finished ? 0 : vowel ? 0.8 : 0.3);
        setSpeechTick(value => value + 1);
        if (vowel && !isMutedRef.current) playSyllableBlip(vowel.charCodeAt(0), speechTargetText.includes('?'));
        if (finished) {speechTimerRef.current = null; return;}
        const delay = /[.!?\n]/.test(last) ? 210 : /[,;:]/.test(last) ? 125 : last === ' ' ? 28 : 24;
        speechTimerRef.current = setTimeout(reveal, delay);
      };
      reveal();
    });
    return () => {cancelAnimationFrame(frame); if (speechTimerRef.current) clearTimeout(speechTimerRef.current);};
  }, [speechTargetId, speechTargetText, isOpen, prefersReducedMotion, isLoading, latestReply]);

  const finishSpeech = () => {
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    speechTimerRef.current = null;
    setSpeech(null); setIsSpeaking(false); setSpeechEnergy(0);
  };

  const sendPrompt = useCallback((rawText: string) => {
    if (!rawText.trim() || isLoading || isResetting) return;
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    setSpeech(null); setIsSpeaking(false); setSpeechEnergy(0);
    stickToBottom.current = true;
    if (!isMutedRef.current) playSendBlip();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsUserTyping(false); setInput('');
    void send(rawText);
  }, [isLoading, isResetting, send]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);

    if (!val.trim()) {
      setIsUserTyping(false);
      setTypingProgress(0.5);
      return;
    }

    setIsUserTyping(true);
    const len = val.length;
    const progress = len <= 32 ? len / 32 : 0.72 + Math.sin(len * 0.45) * 0.22;
    setTypingProgress(progress);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      setIsUserTyping(false);
    }, 1300);
  };

  const handleOpenChat = () => {
    setShowBubble(false);
    if (!isMutedRef.current) {
      playWakeChime();
    }
    setIsOpen(true);
  };

  const handleCloseChat = () => {
    finishSpeech();
    inputRef.current?.blur();
    setIsOpen(false);
    setIsInputFocused(false);
    setIsKeyboardVisible(false);
  };

  const handleDismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowBubble(false);
  };

  const handleResetChat = () => {
    finishSpeech(); setInput(''); void clear();
  };

  const activeMood: MascotMood = error ? 'error' : isLoading ? 'thinking' : isSpeaking ? 'speaking' : isUserTyping ? 'user-typing' : transientMood || 'idle';
  const statusText = error ? copy.statusError : isLoading ? copy.statusThinking : isSpeaking ? copy.statusSpeaking : isUserTyping ? copy.statusReading : copy.statusIdle;

  const isRightSide = true;
  const podFacing: 'left' | 'right' = 'left';
  const currentLine = copy.greeting;
  const isBubbleVisible = showBubble || isPodOrBubbleHovered;
  const targetCoords =
    viewport.w > 0
      ? computeBottomRightCoords(viewport.w, viewport.h)
      : null;

  const isMobileViewport = viewport.w > 0 && window.innerWidth < 640;
  const messagesFade = messages.length > 2
    ? 'var(--hero-chat-message-mask, linear-gradient(to bottom, transparent 0%, black 16%, black 100%))'
    : undefined;

  // Show only recent exchanges in the frameless air stream so screen stays clean, while keeping scrollability
  const lastAssistantIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  })();

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={fixedFrameRef}
      data-portfolio-chat
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
    >
      {/* 1. CLOSED DOCKED STATE: Fixed Bottom-Right Mascot + Tiny 1-Line Bubble */}
      {isPodVisible && targetCoords && (
        <motion.div
          ref={closedPodRef}
          initial={prefersReducedMotion ? false : {
            x: targetCoords.x,
            y: targetCoords.y,
            opacity: 0,
            scale: 0.94,
          }}
          animate={{
            x: targetCoords.x,
            y: targetCoords.y,
            opacity: 1,
            scale: 1,
          }}
          transition={{
            opacity: { duration: 0.4, ease: 'easeOut' },
            scale: { duration: 0.4, ease: 'easeOut' },
          }}
          style={{
            width: POD_WIDTH,
            height: POD_HEIGHT,
            willChange: 'transform',
          }}
          onMouseEnter={() => setIsPodOrBubbleHovered(true)}
          onMouseLeave={() => setIsPodOrBubbleHovered(false)}
          className="absolute top-0 left-0 z-10 pointer-events-auto"
        >
          <AnimatePresence mode="wait">
            {isBubbleVisible && (
              <motion.div
                key="bottom-right-greeting"
                initial={{
                  opacity: 0,
                  x: isRightSide ? 10 : -10,
                  scale: 0.92,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  x: isRightSide ? 8 : -8,
                  scale: 0.94,
                }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                onClick={handleOpenChat}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenChat();
                  }
                }}
                style={{
                  boxShadow:
                    'var(--hero-chat-shadow, 0 4px 12px rgba(14, 14, 14, 0.35))',
                }}
                className={`chat-greeting chat-accent-surface group/bubble absolute top-1/2 -translate-y-1/2 ${
                  isRightSide ? 'right-full mr-3' : 'left-full ml-3'
                } w-max max-w-[185px] sm:max-w-[215px] bg-[#232323]/95 hover:bg-[#232323] backdrop-blur-xl border border-[#636363]/55 hover:border-[#CDCDCD]/65 rounded-xl px-3 py-2 transition-colors cursor-pointer`}
              >
                <span
                  aria-hidden="true"
                  className={`chat-tail absolute top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#232323] ${
                    isRightSide
                      ? '-right-[5px] border-t border-r border-[#636363]/55'
                      : '-left-[5px] border-b border-l border-[#636363]/55'
                  }`}
                />

                <button
                  type="button"
                  onClick={handleDismissBubble}
                  aria-label={copy.closeGreeting}
                  className="opacity-0 group-hover/bubble:opacity-100 absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0E0E0E] border border-[#636363]/60 flex items-center justify-center text-[#CDCDCD]/80 hover:text-[#CDCDCD] transition-opacity"
                >
                  <X className="w-2.5 h-2.5" />
                </button>

                <p className="text-[11.5px] sm:text-[12px] font-medium text-[#CDCDCD] leading-[1.35]">
                  {currentLine}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="hero-mascot-stage relative">
            <VisorPodMascot
              size="lg"
              mood={activeMood}
              facing={podFacing}
              enableCursorTracking={true}
              showShadow={true}
              onClick={handleOpenChat}
              ariaLabel={copy.openChat}
            />
          </div>
        </motion.div>
      )}

      {/* 2. OPEN CONVERSATION STATE: STİL 1 — FRAMELESS FLOATING COMPANION STAGE! */}
      <AnimatePresence>
        {isOpen && (
          <div
            ref={stageLiftRef}
            style={{
              bottom: isMobileViewport ? 16 : 24,
              transition: 'transform 0.14s cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
            }}
            className={`absolute left-3 right-3 ${
              isRightSide
                ? 'sm:left-auto sm:right-6'
                : 'sm:left-6 sm:right-auto'
            } sm:w-[372px] z-20 pointer-events-none`}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`relative w-full flex flex-col ${
                isRightSide ? 'items-end' : 'items-start'
              } ${isKeyboardVisible ? 'gap-2' : 'gap-2.5'} pointer-events-none`}
            >
            {/* A. Floating Mini Status & Controls Pill */}
            <div
              className="chat-status chat-accent-surface pointer-events-auto inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#232323]/92 backdrop-blur-xl border border-[#636363]/50 shadow-[0_8px_24px_rgba(14,14,14,0.65)]"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  activeMood === 'error'
                    ? 'bg-[#636363]'
                    : activeMood === 'speaking' ||
                        activeMood === 'thinking' ||
                        activeMood === 'user-typing'
                      ? 'bg-[#CDCDCD] portfolio-light:bg-ink-accent'
                      : 'bg-[#636363] portfolio-light:bg-ink-accent'
                }`}
              />
              <span className="chat-status-copy text-[11px] font-medium text-[#CDCDCD]/85 pr-1 select-none">
                {statusText}
              </span>

              <div className="h-3 w-px bg-[#636363]/40" />

              <button
                type="button"
                onClick={toggleMute}
                title={copy.muteToggle}
                aria-label={copy.muteToggle}
                className={`p-1 rounded-full transition-colors ${
                  isMuted
                    ? 'text-[#636363] hover:text-[#CDCDCD]'
                    : 'text-[#CDCDCD] hover:text-[#CDCDCD] bg-[#636363]/25'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
              </button>

              <button
                type="button"
                onClick={handleResetChat}
                disabled={isResetting}
                title={copy.clearChat}
                aria-label={copy.clearChat}
                className="p-1 rounded-full text-[#CDCDCD]/70 hover:text-[#CDCDCD] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={handleCloseChat}
                title={copy.closeChat}
                aria-label={copy.closeChat}
                className="p-1 rounded-full text-[#CDCDCD]/70 hover:text-[#CDCDCD] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* B. Open-Air Floating Speech Bubbles Stream (Top-Faded, Zero Scrollbar!) */}
            <div
              ref={messagesContainerRef}
              role="region"
              aria-label={locale === 'tr' ? 'Sohbet mesajları' : 'Conversation messages'}
              onScroll={(event) => {const el=event.currentTarget; stickToBottom.current = el.scrollHeight-el.scrollTop-el.clientHeight < 64;}}
              style={{
                maxHeight: isMobileViewport ? '200px' : '265px',
                maskImage: messagesFade,
                WebkitMaskImage: messagesFade,
              }}
              className="pointer-events-auto w-full min-h-0 overflow-y-auto overscroll-contain mascot-no-scrollbar flex flex-col gap-2.5 pt-2 pb-1.5 px-1"
            >
              {messages.length === 0 && <div className="chat-assistant-copy px-3"><ChatMessageContent content={speech?.id === 'welcome' ? copy.welcomeSpeech.slice(0, speech.cursor) : copy.welcomeSpeech} isStreaming={isSpeaking && speech?.id === 'welcome'} /></div>}
              {messages.map((message, idx) => {
                const isUser = message.role === 'user';
                const isLatestAssistant = !isUser && idx === lastAssistantIdx;

                return (
                  <motion.div
                    key={message.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex w-full shrink-0 ${
                      isUser
                        ? isRightSide
                          ? 'justify-start'
                          : 'justify-end'
                        : isRightSide
                          ? 'justify-end'
                          : 'justify-start'
                    }`}
                  >
                    <div
                      onClick={isSpeaking && speech?.id === message.id ? finishSpeech : undefined}
                      data-speaking={isSpeaking && speech?.id === message.id ? 'true' : undefined}
                      style={
                        isUser
                          ? {
                              boxShadow: 'var(--hero-chat-shadow, 0 10px 26px rgba(14, 14, 14, 0.55))',
                            }
                          : {
                              boxShadow:
                                'var(--hero-chat-shadow, 0 14px 36px rgba(14, 14, 14, 0.76), 0 0 24px rgba(99, 99, 99, 0.16), inset 0 1px 0 rgba(205, 205, 205, 0.16))',
                            }
                      }
                      className={`relative max-w-[88%] px-4 py-2.5 rounded-2xl text-[12.5px] sm:text-[13px] leading-[1.48] ${
                        isUser
                          ? 'chat-user-bubble bg-[#CDCDCD] text-[#0E0E0E] font-medium backdrop-blur-xl'
                          : 'chat-accent-surface bg-[#232323]/96 text-[#CDCDCD] border border-[#636363]/55 backdrop-blur-2xl'
                      }`}
                    >
                      {/* Speech Pointer Tail Connecting Latest Bubble Directly To Mascot Below! */}
                      {isLatestAssistant && !isLoading && (
                        <span
                          aria-hidden="true"
                          className={`absolute -bottom-[5px] ${
                            isRightSide ? 'right-8' : 'left-8'
                          } chat-tail w-2.5 h-2.5 rotate-45 bg-[#232323] border-b border-r border-[#636363]/55`}
                        />
                      )}

                      <ChatMessageContent
                        className={isUser ? undefined : 'chat-assistant-copy'}
                        content={speech?.id === message.id ? message.content.slice(0, speech.cursor) : message.content}
                        isStreaming={isSpeaking && speech?.id === message.id}
                        isUser={isUser}
                      />
                    </div>
                  </motion.div>
                );
              })}

              {/* Floating Thought Bubble While Waiting For AI */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex w-full ${
                    isRightSide ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    style={{
                      boxShadow:
                        'var(--hero-chat-shadow, 0 12px 28px rgba(14, 14, 14, 0.7), inset 0 1px 0 rgba(205, 205, 205, 0.16))',
                    }}
                    className="chat-accent-surface relative bg-[#232323]/96 border border-[#636363]/55 backdrop-blur-2xl px-4 py-3 rounded-2xl flex items-center gap-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-[5px] ${
                        isRightSide ? 'right-7' : 'left-7'
                      } chat-tail w-2.5 h-2.5 rotate-45 bg-[#232323] border-b border-r border-[#636363]/55`}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-[#CDCDCD] rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-[#CDCDCD] rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-[#CDCDCD] rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </motion.div>
              )}
            </div>

            <div className="pointer-events-auto px-3">
              <p id="floating-chat-help" className="text-xs chat-assistant-copy">{input.length}/2000</p>
              {isSpeaking && <button type="button" onClick={finishSpeech} className="text-xs chat-assistant-copy underline underline-offset-2">{locale === 'tr' ? 'Tamamını göster' : 'Show full answer'}</button>}
              <ChatFeedback compact />
            </div>
            {/* C. Bottom Companion Stage: Full-Size Open-Air Visor Pod + Single-Piece Floating Input Capsule */}
            <div
              className={`pointer-events-auto w-full flex shrink-0 items-center gap-2.5 ${
                isRightSide ? 'flex-row' : 'flex-row-reverse'
              }`}
            >
              {/* Single-Piece Luminous Glass Input Capsule (Zero Double Focus Ring!) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                style={{
                  boxShadow:
                    'var(--hero-chat-shadow, 0 14px 36px rgba(14, 14, 14, 0.78), 0 0 22px rgba(99, 99, 99, 0.14), inset 0 1px 0 rgba(205, 205, 205, 0.16))',
                }}
                className="chat-accent-surface flex-1 min-w-0 flex items-center gap-1.5 bg-[#232323]/96 backdrop-blur-2xl border border-[#636363]/55 focus-within:border-[#CDCDCD]/75 rounded-2xl pl-3.5 pr-1.5 py-1.5 transition-colors"
              >
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={2000}
                  aria-describedby="floating-chat-help"
                  enterKeyHint="send"
                  value={input}
                  onChange={handleInputChange}
                  onTouchStart={() => {
                    if (typeof window !== 'undefined' && window.innerWidth < 640) {
                      lockedScrollYRef.current = window.scrollY;
                      document.documentElement.style.scrollBehavior = 'auto';
                    }
                  }}
                  onFocus={() => {
                    if (
                      typeof window !== 'undefined' &&
                      window.innerWidth < 640 &&
                      lockedScrollYRef.current === null
                    ) {
                      lockedScrollYRef.current = window.scrollY;
                      document.documentElement.style.scrollBehavior = 'auto';
                    }
                    isInputFocusedRef.current = true;
                    setIsInputFocused(true);
                    syncVisualViewport();
                    setTimeout(syncVisualViewport, 60);
                    setTimeout(syncVisualViewport, 160);
                    setTimeout(syncVisualViewport, 320);
                  }}
                  onBlur={() => {
                    setIsUserTyping(false);
                    isInputFocusedRef.current = false;
                    setIsInputFocused(false);
                    setTimeout(syncVisualViewport, 80);
                    setTimeout(syncVisualViewport, 240);
                  }}
                  placeholder={copy.inputPlaceholder}
                  aria-label={copy.inputPlaceholder}
                  disabled={isLoading || isResetting}
                  className="flex-1 min-w-0 bg-transparent border-none text-base sm:text-[13px] text-[#CDCDCD] placeholder-[#CDCDCD]/50 disabled:opacity-50 py-1"
                />
                <button
                  type="submit"
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerDown={(e) => e.preventDefault()}
                  disabled={!input.trim() || isLoading || isResetting}
                  aria-label={copy.send}
                  className="w-8 h-8 rounded-xl bg-[#CDCDCD] text-[#0E0E0E] flex items-center justify-center hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0 shadow-xs"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </button>
              </form>

              {/* Full-Size Open-Air 3D Visor Pod Talking Directly To You! */}
              <div className="shrink-0">
                <VisorPodMascot
                  size={isKeyboardVisible ? 'md' : isMobileViewport ? 'lg' : 'xl'}
                  mood={activeMood}
                  facing={podFacing}
                  typingProgress={typingProgress}
                  speechEnergy={speechEnergy}
                  speechTick={speechTick}
                  enableCursorTracking
                  showShadow
                  onClick={() => {
                    if (!isMutedRef.current) playWakeChime();
                    flashMood('happy', 1000);
                  }}
                  ariaLabel={copy.openChat}
                />
              </div>
            </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
