"use client";

import { useState, useRef, useEffect } from 'react';
import {
  Brain,
  Target,
  Zap,
  GitBranch,
  Users,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import SectionReveal from '@/components/animations/SectionReveal';
import { SectionIndex } from '@/components/ui/SectionIndex';

interface PrincipleMeta {
  key: string;
  icon: LucideIcon;
}

const principles: PrincipleMeta[] = [
  { key: 'firstPrinciples', icon: Brain },
  { key: 'outcome', icon: Target },
  { key: 'iterations', icon: Zap },
  { key: 'systems', icon: GitBranch },
  { key: 'debugging', icon: Users },
  { key: 'curiosity', icon: Lightbulb },
];

export default function Thinking() {
  const t = useTranslations('thinking');
  const locale = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const scrollToCard = (index: number) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const children = Array.from(container.children) as HTMLElement[];
    const target = children[index];
    if (target) {
      container.scrollTo({
        left: target.offsetLeft,
        behavior: 'smooth',
      });
      setActiveIndex(index);
    }
  };

  const handleScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const container = carouselRef.current;
      if (!container) return;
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

      setActiveIndex((prev) => (prev !== closestIndex ? closestIndex : prev));
    });
  };

  const renderPrincipleContent = (
    principle: PrincipleMeta,
    index: number,
    variant: 'mobile' | 'desktop'
  ) => {
    const Icon = principle.icon;

    return (
      <div>
        {/* Üst Satır: Numara + Minimal İkon */}
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs font-semibold text-[#636363] portfolio-light:text-ink-accent tracking-widest tabular-nums select-none">
            {variant === 'mobile'
              ? `0${index + 1} / 0${principles.length}`
              : `0${index + 1}`}
          </span>
          <div
            className={`rounded-xl border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center transition-all ${
              variant === 'mobile'
                ? 'w-8 h-8 text-[#CDCDCD] portfolio-light:text-ink-accent'
                : 'w-9 h-9 bg-[#232323] portfolio-light:bg-paper-tint text-[#CDCDCD]/80 portfolio-light:text-ink-accent group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink group-hover:border-[#CDCDCD]/45 portfolio-light:group-hover:border-paper-line-strong'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>

        {/* İlke Başlığı */}
        <h3
          className={`font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink mb-2.5 leading-snug ${
            variant === 'mobile' ? 'text-lg' : 'text-lg sm:text-xl'
          }`}
        >
          {t(`principles.${principle.key}.title`)}
        </h3>

        {/* İlke Açıklaması */}
        <p
          className={`text-[#CDCDCD]/65 portfolio-light:text-ink-muted ${
            variant === 'mobile'
              ? 'text-[13.5px] leading-[1.75]'
              : 'text-[14.5px] leading-[1.75]'
          }`}
        >
          {t(`principles.${principle.key}.description`)}
        </p>
      </div>
    );
  };

  return (
    <section
      id="thinking"
      className="relative md:min-h-screen flex flex-col justify-center py-20 sm:py-24 md:py-28 lg:py-32 px-4 md:px-6 bg-[#0E0E0E] portfolio-light:bg-paper content-visibility-auto"
    >
      <div className="relative z-10 max-w-[1100px] w-full mx-auto md:my-auto">
        {/* Section Header */}
        <SectionReveal delay={0}>
          <div className="mb-6 sm:mb-16">
            <SectionIndex index="05" label={t('badge')} />
            <h2 className="text-2xl sm:text-5xl md:text-[54px] font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight leading-[1.1] mb-2 sm:mb-3">
              {t('title')}
            </h2>
            <p className="text-xs sm:text-[15px] leading-relaxed sm:leading-[1.8] text-[#CDCDCD]/65 portfolio-light:text-ink-muted max-w-[680px]">
              {t('subtitle')}
            </p>
          </div>
        </SectionReveal>

        {/* MOBİL GÖRÜNÜM: Kutusuz Tam Genişlikte Çizgisel Akış (md:hidden) */}
        <div className="md:hidden">
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none py-1 items-start"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {principles.map((principle, index) => (
              <div
                key={principle.key}
                className="snap-center shrink-0 w-full pt-5 pb-2 border-t border-[#CDCDCD]/45 portfolio-light:border-paper-line-strong flex flex-col justify-between"
              >
                {renderPrincipleContent(principle, index, 'mobile')}
              </div>
            ))}
          </div>

          {/* Bottom Bar: Prev / Next + Hairline Segment Indicator */}
          <div className="flex items-center justify-between mt-5 pt-3 border-t border-[#636363]/30 portfolio-light:border-paper-line">
            <button
              type="button"
              onClick={() => scrollToCard(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              className="text-xs font-mono font-medium text-[#CDCDCD]/65 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink disabled:opacity-20 flex items-center gap-1 transition-colors py-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'tr' ? 'Önceki' : 'Prev'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              {principles.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  className={`h-[2px] transition-all duration-300 ${
                    activeIndex === idx
                      ? 'w-6 bg-[#CDCDCD] portfolio-light:bg-ink-accent'
                      : 'w-2 bg-[#636363]/45 portfolio-light:bg-paper-line-strong'
                  }`}
                  aria-label={`${locale === 'tr' ? 'İlke' : 'Principle'} 0${idx + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToCard(Math.min(principles.length - 1, activeIndex + 1))}
              disabled={activeIndex === principles.length - 1}
              className="text-xs font-mono font-medium text-[#CDCDCD]/65 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink disabled:opacity-20 flex items-center gap-1 transition-colors py-1"
            >
              <span>{locale === 'tr' ? 'Sonraki' : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* MASAÜSTÜ GÖRÜNÜM: 6 İlke — Editoryal Numaralandırılmış Grid (Kutusuz, Çizgili, Ferah) */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {principles.map((principle, index) => (
            <SectionReveal key={principle.key} delay={0.06 + index * 0.05}>
              <div className="group relative flex flex-col pt-6 border-t border-[#636363]/30 portfolio-light:border-paper-line hover:border-[#CDCDCD]/50 portfolio-light:hover:border-paper-line-strong transition-all duration-300">
                {renderPrincipleContent(principle, index, 'desktop')}
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
