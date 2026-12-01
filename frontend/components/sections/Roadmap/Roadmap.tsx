"use client";

import { motion } from 'framer-motion';
import { Target, Clock, Circle, CheckCircle, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import SectionReveal from '@/components/animations/SectionReveal';

const milestones = [
  { key: "now", status: "active", progress: { completed: 2, total: 4 } },
  { key: "6months", status: "upcoming" },
  { key: "1year", status: "future" },
  { key: "2years", status: "future" }
];

export default function Roadmap() {
  const t = useTranslations('roadmap');

  return (
    <section id="roadmap" className="relative py-12 md:py-24 px-4 md:px-6 bg-[#0E0E0E] portfolio-light:bg-[#CDCDCD] content-visibility-auto">
      {/* Simple gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E0E0E] via-[#232323]/25 to-[#0E0E0E] portfolio-light:from-[#CDCDCD] portfolio-light:via-[#636363]/10 portfolio-light:to-[#CDCDCD]" />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Section Header */}
        <SectionReveal className="text-center mb-6 md:mb-16">
          <span className="inline-block text-[10px] md:text-xs font-medium tracking-[0.15em] uppercase text-[#CDCDCD] portfolio-light:text-[#0E0E0E] px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-[#636363]/40 bg-[#232323]/70 portfolio-light:bg-[#636363]/12 mb-3 md:mb-6">
            {t('badge')}
          </span>
          <h2 className="text-xl md:text-4xl lg:text-5xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-2 md:mb-4">
            {t('title')}
          </h2>
          <p className="text-xs md:text-base text-[#636363] portfolio-light:text-[#232323] max-w-xl mx-auto hidden md:block">
            {t('subtitle')}
          </p>
        </SectionReveal>

        {/* ===== MOBILE LAYOUT - Compact Timeline ===== */}
        <div className="md:hidden relative pl-6">
          {/* Vertical Line */}
          <div className="absolute left-[11px] top-0 bottom-8 w-0.5 bg-gradient-to-b from-[#CDCDCD] via-[#636363] to-[#232323] portfolio-light:from-[#0E0E0E] portfolio-light:via-[#636363] portfolio-light:to-[#CDCDCD]" />

          <div className="space-y-4">
            {milestones.map((milestone, index) => {
              const isActive = milestone.status === 'active';
              const goals = t.raw(`milestones.${milestone.key}.goals`) as string[];
              const focus = milestone.status !== 'active' ? t(`milestones.${milestone.key}.focus`) : null;

              return (
                <motion.div
                  key={milestone.key}
                  className="relative"
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* Timeline Node */}
                  <div className="absolute -left-6 top-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                      isActive 
                        ? 'bg-[#232323] border-[#CDCDCD] portfolio-light:bg-[#0E0E0E] portfolio-light:border-[#0E0E0E]' 
                        : milestone.status === 'upcoming' 
                          ? 'bg-[#232323] border-[#636363] portfolio-light:bg-[#CDCDCD] portfolio-light:border-[#636363]' 
                          : 'bg-[#0E0E0E] border-[#636363]/45 portfolio-light:bg-[#CDCDCD] portfolio-light:border-[#636363]/45'
                    }`}>
                      {isActive ? (
                        <Target className="w-3 h-3 text-[#CDCDCD]" />
                      ) : milestone.status === 'upcoming' ? (
                        <Clock className="w-3 h-3 text-[#636363]" />
                      ) : (
                        <Circle className="w-3 h-3 text-[#636363]/70" />
                      )}
                    </div>
                    {isActive && (
                      <div className="absolute inset-0 rounded-full bg-[#636363]/30 animate-ping" />
                    )}
                  </div>

                  {/* Content Card */}
                  <div className={`ml-2 p-3 rounded-xl border ${
                    isActive 
                      ? 'bg-[#232323] border-[#CDCDCD]/40 portfolio-light:bg-[#636363]/16 portfolio-light:border-[#0E0E0E]/40' 
                      : 'bg-[#232323]/60 border-[#636363]/30 portfolio-light:bg-[#636363]/10 portfolio-light:border-[#636363]/30'
                  }`}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isActive 
                          ? 'bg-[#CDCDCD] text-[#0E0E0E] portfolio-light:bg-[#0E0E0E] portfolio-light:text-[#CDCDCD]' 
                          : 'bg-[#0E0E0E]/60 text-[#636363] portfolio-light:bg-[#CDCDCD] portfolio-light:text-[#232323]'
                      }`}>
                        {t(`milestones.${milestone.key}.period`)}
                      </span>
                      {isActive && (
                        <span className="flex items-center gap-1 text-[10px] text-[#CDCDCD] portfolio-light:text-[#0E0E0E]">
                          <span className="w-1.5 h-1.5 bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] rounded-full animate-pulse" />
                          {t('active')}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-sm font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-2">
                      {t(`milestones.${milestone.key}.title`)}
                    </h3>

                    {/* Goals - Compact */}
                    <div className="space-y-1 mb-2">
                      {goals.slice(0, 2).map((goal: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-[#CDCDCD]/75 portfolio-light:text-[#232323]">
                          <ArrowRight className="w-3 h-3 text-[#636363] mt-0.5 flex-shrink-0" />
                          <span className="line-clamp-1">{goal}</span>
                        </div>
                      ))}
                      {goals.length > 2 && (
                        <span className="text-[10px] text-[#636363] ml-4">+{goals.length - 2} daha</span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {milestone.progress && (
                      <div className="pt-2 border-t border-[#636363]/25">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-[#636363] portfolio-light:text-[#232323] flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                            İlerleme
                          </span>
                          <span className="text-[#CDCDCD] portfolio-light:text-[#0E0E0E] font-medium">
                            {milestone.progress.completed}/{milestone.progress.total}
                          </span>
                        </div>
                        <div className="h-1 bg-[#0E0E0E] portfolio-light:bg-[#636363]/25 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] rounded-full"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(milestone.progress.completed / milestone.progress.total) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3, duration: 0.5 }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Focus */}
                    {focus && (
                      <p className="text-[10px] text-[#636363] portfolio-light:text-[#232323] italic mt-2 line-clamp-1">"{focus}"</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Note */}
          <div className="mt-4 text-center">
            <p className="text-[10px] text-[#636363]">
              {t('bottomNote')}
            </p>
          </div>
        </div>

        {/* ===== DESKTOP LAYOUT - Original Timeline ===== */}
        <div className="hidden md:block relative">
          {/* Vertical Line */}
          <div className="absolute left-6 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#CDCDCD] via-[#636363] to-[#232323] portfolio-light:from-[#0E0E0E] portfolio-light:via-[#636363] portfolio-light:to-[#CDCDCD]" />

          {/* Milestones */}
          <div className="space-y-12">
            {milestones.map((milestone, index) => {
              const isActive = milestone.status === 'active';
              const isLeft = index % 2 === 0;
              const goals = t.raw(`milestones.${milestone.key}.goals`) as string[];
              const focus = milestone.status !== 'active' ? t(`milestones.${milestone.key}.focus`) : null;

              return (
                <SectionReveal
                  key={milestone.key}
                  delay={0.1 + index * 0.15}
                  direction={isLeft ? 'left' : 'right'}
                >
                  <div className={`relative flex items-start gap-6 ${isLeft ? 'md:flex-row-reverse md:text-right' : 'md:flex-row'
                    }`}>

                    {/* Timeline Node */}
                    <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                      <motion.div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border-4 ${isActive
                          ? 'bg-[#232323] border-[#CDCDCD] portfolio-light:bg-[#0E0E0E] portfolio-light:border-[#0E0E0E] shadow-lg'
                          : milestone.status === 'upcoming'
                            ? 'bg-[#232323] border-[#636363] portfolio-light:bg-[#CDCDCD] portfolio-light:border-[#636363]'
                            : 'bg-[#0E0E0E] border-[#636363]/45 portfolio-light:bg-[#CDCDCD] portfolio-light:border-[#636363]/45'
                          }`}
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 + index * 0.1, type: "spring" }}
                      >
                        {isActive ? (
                          <Target className="w-5 h-5 text-[#CDCDCD]" />
                        ) : milestone.status === 'upcoming' ? (
                          <Clock className="w-5 h-5 text-[#636363]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#636363]/70" />
                        )}
                      </motion.div>

                      {/* Pulse effect for active */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-full bg-[#636363]/30 animate-ping" />
                      )}
                    </div>

                    {/* Content Card */}
                    <div className={`ml-20 md:ml-0 md:w-[calc(50%-40px)] ${isLeft ? 'md:mr-auto' : 'md:ml-auto'
                      }`}>
                      <motion.div
                        className={`p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 text-left ${isActive
                          ? 'bg-[#232323] border-[#CDCDCD]/40 portfolio-light:bg-[#636363]/15 portfolio-light:border-[#0E0E0E]/40 shadow-lg'
                          : 'bg-[#232323]/65 border-[#636363]/30 hover:border-[#636363]/60 portfolio-light:bg-[#636363]/10 portfolio-light:border-[#636363]/30'
                          }`}
                        initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        {/* Period Badge */}
                        <div className="flex items-center justify-between mb-4">
                          <span className={`text-xs font-mono font-medium px-3 py-1.5 rounded-full ${isActive
                            ? 'bg-[#CDCDCD] text-[#0E0E0E] portfolio-light:bg-[#0E0E0E] portfolio-light:text-[#CDCDCD]'
                            : 'bg-[#0E0E0E]/60 text-[#636363] portfolio-light:bg-[#CDCDCD] portfolio-light:text-[#232323]'
                            }`}>
                            {t(`milestones.${milestone.key}.period`)}
                          </span>
                          {isActive && (
                            <span className="text-xs text-[#CDCDCD] portfolio-light:text-[#0E0E0E] flex items-center gap-1.5">
                              <span className="w-2 h-2 bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] rounded-full animate-pulse" />
                              {t('active')}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-lg font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-4">
                          {t(`milestones.${milestone.key}.title`)}
                        </h3>

                        {/* Goals */}
                        <ul className="space-y-2 mb-4">
                          {goals.map((goal: string, idx: number) => (
                            <motion.li
                              key={idx}
                              className="flex items-start gap-2 text-sm text-[#CDCDCD]/75 portfolio-light:text-[#232323]"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ delay: 0.4 + index * 0.1 + idx * 0.05 }}
                            >
                              <ArrowRight className="w-4 h-4 text-[#636363] mt-0.5 flex-shrink-0" />
                              <span>{goal}</span>
                            </motion.li>
                          ))}
                        </ul>

                        {/* Progress or Focus */}
                        {milestone.progress && (
                          <div className="pt-4 border-t border-[#636363]/25">
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                              <span className="text-[#636363] portfolio-light:text-[#232323]">
                                <strong className="text-[#CDCDCD] portfolio-light:text-[#0E0E0E]">{milestone.progress.completed}</strong>/{milestone.progress.total} {t('completed')}
                              </span>
                            </div>
                            {/* Progress Bar */}
                            <div className="mt-2 h-1.5 bg-[#0E0E0E] portfolio-light:bg-[#636363]/25 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] rounded-full"
                                initial={{ width: 0 }}
                                whileInView={{ width: `${(milestone.progress.completed / milestone.progress.total) * 100}%` }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                              />
                            </div>
                          </div>
                        )}
                        {focus && (
                          <div className="pt-4 border-t border-[#636363]/25">
                            <p className="text-sm text-[#636363] portfolio-light:text-[#232323] italic">"{focus}"</p>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </SectionReveal>
              );
            })}
          </div>
        </div>

        {/* Bottom Note */}
        <SectionReveal delay={0.8}>
          <div className="mt-16 text-center">
            <p className="text-sm text-[#636363] max-w-lg mx-auto">
              {t('bottomNote')}
            </p>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
