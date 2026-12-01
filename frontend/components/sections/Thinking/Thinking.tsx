"use client";

import { useState, useRef } from 'react';
import { Brain, Target, Zap, GitBranch, Users, Lightbulb, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import SectionReveal from '@/components/animations/SectionReveal';

const principles = [
  { key: "firstPrinciples", icon: Brain },
  { key: "outcome", icon: Target },
  { key: "iterations", icon: Zap },
  { key: "systems", icon: GitBranch },
  { key: "debugging", icon: Users },
  { key: "curiosity", icon: Lightbulb }
];

export default function Thinking() {
  const t = useTranslations('thinking');
  const locale = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollToCard = (index: number) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const children = Array.from(container.children) as HTMLElement[];
    const target = children[index];
    if (target) {
      const targetCenter = target.offsetLeft + target.offsetWidth / 2;
      const scrollPosition = targetCenter - container.offsetWidth / 2;
      container.scrollTo({
        left: scrollPosition,
        behavior: 'smooth'
      });
      setActiveIndex(index);
    }
  };

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const scrollCenter = container.scrollLeft + container.offsetWidth / 2;
    const children = Array.from(container.children) as HTMLElement[];
    let closestIndex = 0;
    let minDistance = Infinity;

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const distance = Math.abs(scrollCenter - childCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    if (closestIndex !== activeIndex) {
      setActiveIndex(closestIndex);
    }
  };

  return (
    <section id="thinking" className="relative md:min-h-screen flex flex-col justify-center py-20 sm:py-24 md:py-28 lg:py-32 px-4 md:px-6 bg-[#0E0E0E] portfolio-light:bg-paper content-visibility-auto">
      <div className="relative z-10 max-w-[1100px] w-full mx-auto md:my-auto">
        {/* Section Header (Hakkımda & Deneyim ile aynı tipografi) */}
        <SectionReveal delay={0}>
          <div className="mb-6 sm:mb-16">
            <div className="font-mono text-xs sm:text-xs font-medium tracking-normal text-[#636363] portfolio-light:text-ink-accent normal-case mb-1.5 sm:mb-2">
              {t('badge')}
            </div>
            <h2 className="text-2xl sm:text-5xl md:text-[54px] font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight leading-[1.1] mb-2 sm:mb-3">
              {t('title')}
            </h2>
            <p className="text-xs sm:text-[15px] leading-relaxed sm:leading-[1.8] text-[#CDCDCD]/65 portfolio-light:text-ink-muted max-w-[680px]">
              {t('subtitle')}
            </p>
          </div>
        </SectionReveal>

        {/* ========================================================
            MOBİL GÖRÜNÜM: Swipeable Kartlar (md:hidden)
           ======================================================== */}
        <div className="md:hidden">
          {/* Swipeable Snap Carousel */}
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none py-1 -mx-4 px-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {principles.map((principle, index) => {
              const Icon = principle.icon;
              const isActive = activeIndex === index;
              return (
                <div
                  key={principle.key}
                  className={`snap-center shrink-0 w-[84vw] max-w-[320px] rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between ${
                    isActive
                      ? 'bg-[#232323] portfolio-light:bg-paper-raised border-[#636363]/55 portfolio-light:border-paper-line-strong shadow-lg portfolio-light:shadow-paper'
                      : 'bg-[#232323]/60 portfolio-light:bg-paper-tint border-[#636363]/25 portfolio-light:border-paper-line opacity-70'
                  }`}
                >
                  <div>
                    {/* Top row: Number & Icon */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-semibold text-[#636363] portfolio-light:text-ink-accent tracking-widest select-none">
                        0{index + 1} / 0{principles.length}
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#0E0E0E]/60 portfolio-light:bg-paper-tint border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center text-[#CDCDCD] portfolio-light:text-ink-accent">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink mb-2 leading-snug">
                      {t(`principles.${principle.key}.title`)}
                    </h3>

                    {/* Description */}
                    <p className="text-[13px] leading-[1.7] text-[#CDCDCD]/70 portfolio-light:text-ink-muted">
                      {t(`principles.${principle.key}.description`)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Bar: Prev / Next + Dots Indicator */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#636363]/30 portfolio-light:border-paper-line px-1">
            <button
              onClick={() => scrollToCard(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              className="text-xs font-mono font-medium text-[#CDCDCD]/65 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink disabled:opacity-20 flex items-center gap-1 transition-colors px-2 py-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{locale === 'tr' ? 'Önceki' : 'Prev'}</span>
            </button>

            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {principles.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => scrollToCard(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeIndex === idx ? 'w-5 bg-[#CDCDCD] portfolio-light:bg-ink-accent' : 'w-1.5 bg-[#636363]/50 portfolio-light:bg-paper-line-strong'
                  }`}
                  aria-label={`Kart 0${idx + 1}`}
                />
              ))}
            </div>

            <button
              onClick={() => scrollToCard(Math.min(principles.length - 1, activeIndex + 1))}
              disabled={activeIndex === principles.length - 1}
              className="text-xs font-mono font-medium text-[#CDCDCD]/65 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink disabled:opacity-20 flex items-center gap-1 transition-colors px-2 py-1"
            >
              <span>{locale === 'tr' ? 'Sonraki' : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ========================================================
            MASAÜSTÜ GÖRÜNÜM: 6 İlke - Editoryal Numaralandırılmış Grid (Kutusuz, Çizgili, Ferah)
           ======================================================== */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {principles.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <SectionReveal key={principle.key} delay={0.06 + index * 0.05}>
                <div className="group relative flex flex-col pt-6 border-t border-[#636363]/30 portfolio-light:border-paper-line hover:border-[#CDCDCD]/50 portfolio-light:hover:border-paper-line-strong transition-all duration-300">
                  {/* Üst Satır: Numara (01-06) ve Minimal İkon */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold text-[#636363] portfolio-light:text-ink-accent tracking-widest select-none">
                      0{index + 1}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#232323] portfolio-light:bg-paper-tint border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center text-[#CDCDCD]/80 portfolio-light:text-ink-accent group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink group-hover:border-[#CDCDCD]/45 portfolio-light:group-hover:border-paper-line-strong transition-all">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  {/* İlke Başlığı */}
                  <h3 className="text-lg sm:text-xl font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink mb-2.5 group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink transition-colors">
                    {t(`principles.${principle.key}.title`)}
                  </h3>

                  {/* İlke Açıklaması */}
                  <p className="text-[14.5px] leading-[1.75] text-[#CDCDCD]/65 portfolio-light:text-ink-muted">
                    {t(`principles.${principle.key}.description`)}
                  </p>
                </div>
              </SectionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
