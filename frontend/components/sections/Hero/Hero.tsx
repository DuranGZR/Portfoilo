"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import HeroHands from './HeroHands';
import type { HandScrollTarget } from './ArticulatedHand';

const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
  e.preventDefault();
  const element = document.querySelector(href);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerReducedMotionSnapshot = () => false;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export default function Hero() {
  const t = useTranslations('hero');
  const locale = useLocale();
  const cvHref = locale === 'en' ? '/cv/Duran_Gezer_CV_EN.pdf' : '/cv/Duran_Gezer_CV_TR.pdf';

  const heroRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const progressRef = useRef(0);
  const listenersRef = useRef(new Set<(p: number) => void>());

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  const scrollController = useMemo<HandScrollTarget>(
    () => ({
      getProgress: () => progressRef.current,
      subscribeScroll: (cb) => {
        listenersRef.current.add(cb);
        return () => {
          listenersRef.current.delete(cb);
        };
      },
    }),
    []
  );

  useEffect(() => {
    const hero = heroRef.current;
    const sticky = stickyRef.current;
    if (!hero || !sticky) return;

    const applyHeroScroll = (p: number) => {
      progressRef.current = p;

      // Center typography & CTAs shrink and vanish cleanly with C2 continuity as hands glide inward (p: 0 -> 0.42)
      const textT = smootherstep(clamp01(p / 0.42));
      if (centerRef.current) {
        const textScale = 1 - 0.46 * textT;
        const textOpacity = 1 - textT;
        centerRef.current.style.transform =
          p > 0.0005 ? `scale(${textScale.toFixed(4)})` : 'scale(1)';
        centerRef.current.style.opacity = textOpacity.toFixed(4);
        centerRef.current.style.visibility = p > 0.42 || textOpacity < 0.005 ? 'hidden' : 'visible';
      }

      if (scrollHintRef.current) {
        const hintOp = 1 - smootherstep(clamp01(p / 0.16));
        scrollHintRef.current.style.opacity = hintOp.toFixed(3);
      }

      // Synchronously update Left & Right ArticulatedHands in the exact same frame
      listenersRef.current.forEach((cb) => cb(p));
    };

    if (prefersReducedMotion) {
      applyHeroScroll(0);
      return;
    }

    const SMOOTH_LAMBDA = 10.0; // Velvet spring-like scroll damper over discrete mouse-wheel notches
    let targetP = 0;
    let displayP = 0;
    let rafId = 0;
    let lastTime = 0;

    const readScrollTarget = () => {
      const heroRect = hero.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const totalTravel = Math.max(1, heroRect.height - stickyRect.height);
      return heroRect.height <= stickyRect.height + 2 ? 0 : clamp01(-heroRect.top / totalTravel);
    };

    const tickSmooth = (now: number) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const diff = targetP - displayP;
      if (Math.abs(diff) <= 0.00012) {
        displayP = targetP;
        applyHeroScroll(displayP);
        rafId = 0;
        lastTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-SMOOTH_LAMBDA * dt);
      displayP += diff * alpha;
      applyHeroScroll(displayP);
      rafId = requestAnimationFrame(tickSmooth);
    };

    const handleScrollOrResize = (snap = false) => {
      targetP = readScrollTarget();
      if (snap === true) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
        displayP = targetP;
        applyHeroScroll(displayP);
        return;
      }
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tickSmooth);
      }
    };

    const onScroll = () => handleScrollOrResize(false);
    const onResize = () => handleScrollOrResize(true);

    handleScrollOrResize(true);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={heroRef}
      className={`relative bg-[#0E0E0E] ${
        prefersReducedMotion ? 'min-h-svh md:min-h-screen' : 'hero-runway'
      }`}
    >
      <div
        ref={stickyRef}
        className="hero-sticky sticky top-0 min-h-svh md:h-screen flex items-center justify-center overflow-hidden bg-[#0E0E0E]"
      >
        {/* Background: Two separate articulated hands */}
        <div className="hero-bg-media absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          <HeroHands scrollController={scrollController} />
        </div>

        {/* Hero center content */}
        <div
          ref={centerRef}
          className="hero-center-content relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-20 pointer-events-none will-change-transform"
        >
          <div className="flex flex-col items-center text-center">
            {/* Name — centered single-line between the reaching hands */}
            <h1 className="hero-name relative text-[clamp(2.9rem,10vw,4.85rem)] md:text-[clamp(4rem,6.2vw,6.75rem)] md:whitespace-nowrap font-display font-bold mb-5 leading-[0.98] tracking-tight text-[#CDCDCD]">
              Duran Gezer
            </h1>

            {/* Decorative separator */}
            <div className="hero-divider w-20 md:w-24 h-px bg-[#636363]/50 my-6 md:my-[clamp(1.2rem,1.55vw,1.75rem)]" />

            {/* Title */}
            <p className="hero-role relative text-xl sm:text-2xl md:text-[clamp(1.4rem,1.85vw,1.85rem)] font-display font-medium mb-4 md:mb-[clamp(1rem,1.25vw,1.4rem)] text-[#CDCDCD]/80">
              <span className="hero-ink">{t('title')}</span>
              <span className="hero-pen" aria-hidden="true" />
            </p>

            {/* Focus Areas */}
            <p className="hero-description relative text-sm sm:text-base md:text-[clamp(0.92rem,1.08vw,1.08rem)] text-[#CDCDCD]/65 max-w-2xl mx-auto mb-9 md:mb-[clamp(2rem,2.7vw,3rem)] leading-relaxed">
              <span className="hero-ink">{t('subtitle')}</span>
              <span className="hero-pen" aria-hidden="true" />
            </p>

            {/* CTAs */}
            <div className="hero-actions flex flex-row gap-2 sm:gap-4 justify-center flex-nowrap sm:flex-wrap pointer-events-auto">
              <motion.a
                href="#projects"
                onClick={(e) => scrollToSection(e, '#projects')}
                className="btn-primary group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {t('cta.primary')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.a>

              <motion.a
                href={cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary group backdrop-blur-sm"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FileText className="w-5 h-5 text-[#CDCDCD]" />
                {t('cta.secondary')}
              </motion.a>
            </div>

            {/* Social Links */}
            <div className="hero-socials flex gap-4 justify-center mt-10 pointer-events-auto">
              <a
                href="https://github.com/DuranGZR"
                aria-label={t('socialLinks.github')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl bg-[#232323]/60 border border-[#636363]/35 flex items-center justify-center text-[#CDCDCD]/75 hover:text-[#CDCDCD] hover:border-[#CDCDCD]/55 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CDCDCD]"
              >
                <Github className="w-5 h-5" aria-hidden="true" />
              </a>
              <a
                href="https://linkedin.com/in/durangzr"
                aria-label={t('socialLinks.linkedin')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl bg-[#232323]/60 border border-[#636363]/35 flex items-center justify-center text-[#CDCDCD]/75 hover:text-[#CDCDCD] hover:border-[#CDCDCD]/55 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CDCDCD]"
              >
                <Linkedin className="w-5 h-5" aria-hidden="true" />
              </a>
              <a
                href="mailto:contact@durangezer.com"
                aria-label={t('socialLinks.email')}
                className="w-12 h-12 rounded-2xl bg-[#232323]/60 border border-[#636363]/35 flex items-center justify-center text-[#CDCDCD]/75 hover:text-[#CDCDCD] hover:border-[#CDCDCD]/55 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CDCDCD]"
              >
                <Mail className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div ref={scrollHintRef} className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="flex flex-col items-center text-[#636363]">
            <div className="w-6 h-10 rounded-full border border-[#636363]/60 flex items-start justify-center p-2 backdrop-blur-sm">
              <div className="w-1.5 h-2.5 bg-[#CDCDCD] rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
