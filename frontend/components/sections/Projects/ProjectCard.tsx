"use client";

import { motion } from 'framer-motion';
import { Github, Calendar, TrendingUp, ArrowUpRight, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

interface ProjectCardProps {
  id: string;
  translationKey: string;
  thumbnail?: string;
  metrics: {
    labelKey: string;
    value: string;
  }[];
  tags: string[];
  index: number;
  github?: string;
}

export default function ProjectCard({
  id,
  translationKey,
  thumbnail,
  metrics,
  tags,
  index,
  github
}: ProjectCardProps) {
  const t = useTranslations('projects');

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.1, 0.25, 1]
      }}
      className="group h-full"
    >
      <Link href={`/projects/${id}`} className="block h-full">
        {/* Mobile: Compact horizontal list item */}
        <motion.div
          className="md:hidden flex items-center gap-3 p-3 rounded-xl bg-[#232323]/65 border border-[#636363]/35"
          whileTap={{ scale: 0.98 }}
        >
          {/* Left: Metric badge */}
          <div className="w-12 h-12 rounded-lg bg-[#0E0E0E]/60 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-[#CDCDCD]">{metrics[0]?.value}</span>
          </div>
          
          {/* Middle: Title & Tags */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-[#CDCDCD] truncate">
              {t(`items.${translationKey}.title`)}
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              {tags.slice(0, 2).map((tag, idx) => (
                <span key={idx} className="text-[10px] text-[#636363]">
                  {tag}{idx === 0 && tags.length > 1 ? ' •' : ''}
                </span>
              ))}
            </div>
          </div>
          
          {/* Right: Arrow */}
          <ChevronRight className="w-4 h-4 text-[#636363] shrink-0" />
        </motion.div>

        {/* Desktop: Full card */}
        <motion.div
          className="hidden md:flex h-full p-6 rounded-2xl bg-[#232323]/65 border border-[#636363]/35 overflow-hidden relative flex-col cursor-pointer"
          whileHover={{
            y: -4,
            borderColor: 'rgba(205, 205, 205, 0.4)',
            backgroundColor: 'rgba(35, 35, 35, 0.9)'
          }}
          transition={{ duration: 0.3 }}
        >
          {/* Subtle hover glow */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-[#CDCDCD]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />

          {/* Header */}
          <div className="relative z-10 flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-3.5 h-3.5 text-[#636363]" />
                <span className="text-xs text-[#636363]">{t(`items.${translationKey}.period`)}</span>
              </div>
              <h3 className="text-lg font-display font-bold text-[#CDCDCD] group-hover:text-[#CDCDCD] transition-colors duration-300">
                {t(`items.${translationKey}.title`)}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {github && (
                <motion.button
                  type="button"
                  className="w-9 h-9 rounded-full border border-[#636363]/45 flex items-center justify-center text-[#CDCDCD]/65 hover:bg-[#CDCDCD] hover:border-[#CDCDCD] hover:text-[#0E0E0E] transition-all duration-300"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(github, '_blank', 'noopener,noreferrer');
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Github className="w-4 h-4" />
                </motion.button>
              )}
              <motion.div
                className="w-9 h-9 rounded-full border border-[#636363]/45 flex items-center justify-center text-[#CDCDCD]/65 group-hover:bg-[#CDCDCD] group-hover:border-[#CDCDCD] group-hover:text-[#0E0E0E] transition-all duration-300"
                whileHover={{ rotate: 45 }}
              >
                <ArrowUpRight className="w-4 h-4" />
              </motion.div>
            </div>
          </div>

          {/* Tagline */}
          <p className="relative z-10 text-sm text-[#CDCDCD]/65 mb-4 leading-relaxed line-clamp-2">
            {t(`items.${translationKey}.tagline`)}
          </p>

          {/* Impact */}
          <div className="relative z-10 mb-4 p-3 rounded-lg bg-[#0E0E0E]/60 border-l-2 border-[#636363]">
            <div className="flex items-start gap-2">
              <TrendingUp className="w-4 h-4 text-[#CDCDCD] mt-0.5 flex-shrink-0" />
              <p className="text-xs text-[#CDCDCD]/75 leading-relaxed line-clamp-2">
                {t(`items.${translationKey}.impact`)}
              </p>
            </div>
          </div>

          {/* Metrics */}
          <div className="relative z-10 grid grid-cols-2 gap-3 mb-4">
            {metrics.map((metric, idx) => (
              <div
                key={idx}
                className="text-center p-2.5 rounded-lg bg-[#0E0E0E]/50"
              >
                <div className="text-lg font-display font-bold text-[#CDCDCD]">
                  {metric.value}
                </div>
                <div className="text-[10px] text-[#636363] uppercase tracking-wider">
                  {t(`metrics.${metric.labelKey}`)}
                </div>
              </div>
            ))}
          </div>

          {/* Tags */}
          <div className="relative z-10 flex flex-wrap gap-2 mt-auto">
            {tags.slice(0, 4).map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 text-[10px] font-medium text-[#CDCDCD]/80 bg-[#0E0E0E]/50 rounded-md border border-[#636363]/35 hover:bg-[#636363]/25 hover:border-[#CDCDCD]/45 transition-colors"
              >
                {tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="px-2.5 py-1 text-[10px] text-[#636363]">
                +{tags.length - 4}
              </span>
            )}
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

