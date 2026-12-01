"use client";

import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Github, Lightbulb, Target, Cpu, CheckCircle2, BookOpen, Wrench, Tag } from 'lucide-react';
import Link from 'next/link';
import { Project } from '@/data/projects';
import SectionReveal from '@/components/animations/SectionReveal';
import GlassCard from '@/components/ui/GlassCard';
import { useTranslations } from 'next-intl';

interface ProjectDetailProps {
  project: Project;
}

export default function ProjectDetail({ project }: ProjectDetailProps) {
  const t = useTranslations('projectDetail');

  const statusColors = {
    'completed': 'bg-[#232323] portfolio-light:bg-[#636363]/15 text-[#CDCDCD] portfolio-light:text-[#0E0E0E] border-[#636363]/45',
    'in-progress': 'bg-[#232323] portfolio-light:bg-[#636363]/15 text-[#CDCDCD] portfolio-light:text-[#0E0E0E] border-[#636363]/45',
    'planned': 'bg-[#232323] portfolio-light:bg-[#636363]/15 text-[#636363] portfolio-light:text-[#232323] border-[#636363]/35'
  };

  const statusIcons = {
    'completed': <CheckCircle2 className="w-3 h-3" />,
    'in-progress': <Cpu className="w-3 h-3 animate-pulse" />,
    'planned': <Lightbulb className="w-3 h-3" />
  };

  return (
    <div className="min-h-screen bg-[#0E0E0E] portfolio-light:bg-[#CDCDCD]">
      {/* Back Button */}
      <div className="sticky top-0 z-50 bg-[#0E0E0E]/80 portfolio-light:bg-[#CDCDCD]/85 backdrop-blur-xl border-b border-[#636363]/25">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 md:py-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 text-sm text-[#636363] hover:text-[#CDCDCD] portfolio-light:text-[#232323] portfolio-light:hover:text-[#0E0E0E] transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              {t('backToProjects')}
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-0 md:px-6 py-4 md:py-12">
        {/* Header */}
        <SectionReveal delay={0}>
          <div className="mb-6 md:mb-16 px-4 md:px-0">
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4 md:mb-6">
              <motion.span
                className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-full border backdrop-blur-sm ${statusColors[project.status]}`}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {statusIcons[project.status]}
                {t(`status.${project.status}`)}
              </motion.span>
            </div>

            <h1 className="text-2xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
              <span className="text-gradient">{project.title}</span>
            </h1>
            <p className="text-base md:text-xl lg:text-2xl text-[#CDCDCD]/75 portfolio-light:text-[#232323] mb-6 md:mb-8 max-w-3xl leading-relaxed">
              {project.oneLiner}
            </p>

            {/* Links */}
            <div className="flex flex-wrap gap-3 md:gap-4">
              {project.demo && (
                <motion.a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] text-[#0E0E0E] portfolio-light:text-[#CDCDCD] hover:bg-[#636363] hover:text-[#CDCDCD] rounded-xl text-sm md:text-base font-medium transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ExternalLink className="w-4 h-4" />
                  {t('liveDemo')}
                </motion.a>
              )}
              {project.github && (
                <motion.a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 border border-[#636363]/45 text-[#CDCDCD] portfolio-light:text-[#0E0E0E] rounded-xl text-sm md:text-base font-medium hover:bg-[#232323] portfolio-light:hover:bg-[#636363]/15 hover:border-[#CDCDCD]/60 portfolio-light:hover:border-[#0E0E0E] backdrop-blur-sm transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Github className="w-4 h-4" />
                  {t('viewCode')}
                </motion.a>
              )}
            </div>
          </div>
        </SectionReveal>

        {/* Problem Section */}
        <SectionReveal delay={0.1}>
          <section className="mb-6 md:mb-16">
            <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3 px-4 md:px-0">
              <span className="text-[#636363] font-mono text-sm md:text-base">01.</span> {t('sections.problem')}
            </h2>
            <div className="bg-[#232323]/65 portfolio-light:bg-[#636363]/12 md:rounded-2xl border-y md:border border-[#636363]/30 p-4 md:p-8">
              <p className="text-[#CDCDCD]/85 portfolio-light:text-[#232323] leading-relaxed text-base md:text-lg mb-6 md:mb-8">
                {project.problem}
              </p>
              <div>
                <h3 className="text-base md:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4 md:w-5 md:h-5 text-[#636363] portfolio-light:text-[#0E0E0E]" />
                  {t('sections.constraints')}
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                  {project.constraints.map((constraint, index) => (
                    <motion.li
                      key={index}
                      className="flex items-start gap-2 md:gap-3 text-sm md:text-base text-[#CDCDCD]/80 portfolio-light:text-[#232323] p-2 md:p-3 rounded-lg bg-[#0E0E0E]/60 portfolio-light:bg-[#CDCDCD]/65"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <span className="text-[#636363] portfolio-light:text-[#0E0E0E] mt-0.5">→</span>
                      <span>{constraint}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </SectionReveal>

        {/* Approach Section */}
        <SectionReveal delay={0.15}>
          <section className="mb-6 md:mb-16">
            <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3 px-4 md:px-0">
              <span className="text-[#636363] font-mono text-sm md:text-base">02.</span> {t('sections.approach')}
            </h2>
            <div className="space-y-0 md:space-y-6">
              <div className="bg-[#232323]/65 portfolio-light:bg-[#636363]/12 md:rounded-2xl border-y md:border border-[#636363]/30 p-4 md:p-8">
                <p className="text-[#CDCDCD]/85 portfolio-light:text-[#232323] leading-relaxed text-sm md:text-lg">
                  {project.approach}
                </p>
              </div>

              {/* Model Choice Card */}
              <div className="bg-[#232323]/80 portfolio-light:bg-[#636363]/15 md:rounded-2xl border-y md:border border-[#636363]/35 p-4 md:p-8 mt-0 md:mt-6">
                <h3 className="text-base md:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-4 md:mb-6 flex items-center gap-2">
                  <Cpu className="w-4 h-4 md:w-5 md:h-5 text-[#636363] portfolio-light:text-[#0E0E0E]" />
                  {t('sections.modelChoice')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="p-3 md:p-4 rounded-xl bg-[#0E0E0E]/70 portfolio-light:bg-[#CDCDCD]/70">
                    <span className="text-[10px] md:text-xs font-bold text-[#636363] portfolio-light:text-[#232323] uppercase tracking-wider">{t('labels.selectedModel')}</span>
                    <p className="text-lg md:text-xl font-display font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mt-1 md:mt-2">{project.modelChoice.name}</p>
                  </div>
                  <div className="p-3 md:p-4 rounded-xl bg-[#0E0E0E]/55 portfolio-light:bg-[#CDCDCD]/55">
                    <span className="text-[10px] md:text-xs font-bold text-[#636363] portfolio-light:text-[#232323] uppercase tracking-wider">{t('labels.rationale')}</span>
                    <p className="text-sm md:text-base text-[#CDCDCD]/80 portfolio-light:text-[#232323] mt-1 md:mt-2 leading-relaxed">{project.modelChoice.rationale}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </SectionReveal>

        {/* Results Section */}
        <SectionReveal delay={0.2}>
          <section className="mb-6 md:mb-16">
            <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3 px-4 md:px-0">
              <span className="text-[#636363] font-mono text-sm md:text-base">03.</span> {t('sections.results')}
            </h2>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-0 md:gap-4 mb-0 md:mb-8 border-y md:border-0 border-[#636363]/25">
              {project.evaluation.metrics.map((metric, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                  className="bg-[#232323]/65 portfolio-light:bg-[#636363]/12 p-4 md:p-6 text-center border-r border-[#636363]/25 last:border-r-0 md:border-0 md:rounded-2xl md:border md:border-[#636363]/30"
                >
                  <motion.div
                    className="text-lg md:text-3xl lg:text-4xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-1"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
                  >
                    {metric.value}
                  </motion.div>
                  <div className="text-[9px] md:text-sm text-[#636363] portfolio-light:text-[#232323] uppercase tracking-wider">{metric.name}</div>
                </motion.div>
              ))}
            </div>

            <div className="bg-[#232323]/65 portfolio-light:bg-[#636363]/12 md:rounded-2xl border-y md:border border-[#636363]/30 p-4 md:p-8 mb-0 md:mb-6">
              <h3 className="text-sm md:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-2 md:mb-3">{t('labels.evaluationApproach')}</h3>
              <p className="text-sm md:text-base text-[#CDCDCD]/80 portfolio-light:text-[#232323] leading-relaxed">
                {project.evaluation.approach}
              </p>
            </div>

            <div className="bg-[#232323]/80 portfolio-light:bg-[#636363]/15 md:rounded-2xl border-y md:border border-[#636363]/30 border-l-4 border-l-[#CDCDCD] portfolio-light:border-l-[#0E0E0E] p-4 md:p-8">
              <h3 className="text-base md:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-2 md:mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                {t('labels.outcome')}
              </h3>
              <p className="text-sm md:text-base lg:text-lg text-[#CDCDCD]/85 portfolio-light:text-[#232323] leading-relaxed">
                {project.outcome}
              </p>
            </div>
          </section>
        </SectionReveal>

        {/* Lessons Learned */}
        <SectionReveal delay={0.25}>
          <section className="mb-6 md:mb-16">
            <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3 px-4 md:px-0">
              <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-[#636363] portfolio-light:text-[#0E0E0E]" />
              {t('sections.lessons')}
            </h2>
            <div className="md:grid md:grid-cols-2 md:gap-4 divide-y md:divide-y-0 divide-[#636363]/25 border-y md:border-0 border-[#636363]/25">
              {project.learnings.map((learning, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-[#232323]/45 md:bg-[#232323]/65 portfolio-light:bg-[#636363]/12 md:rounded-2xl md:border md:border-[#636363]/30 p-4 md:p-6"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0E0E0E]/60 portfolio-light:bg-[#CDCDCD]/80 flex items-center justify-center text-[#CDCDCD] portfolio-light:text-[#0E0E0E] text-xs font-mono">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm md:text-base text-[#CDCDCD]/80 portfolio-light:text-[#232323] leading-relaxed">{learning}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </SectionReveal>

        {/* Tech Stack */}
        <SectionReveal delay={0.3}>
          <section className="mb-6 md:mb-16">
            <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3 px-4 md:px-0">
              <Wrench className="w-5 h-5 md:w-6 md:h-6 text-[#636363] portfolio-light:text-[#0E0E0E]" />
              {t('sections.techStack')}
            </h2>
            <div className="flex flex-wrap gap-2 md:gap-3 px-4 md:px-0">
              {project.techStack.map((tech, index) => (
                <motion.span
                  key={index}
                  className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm text-[#CDCDCD] portfolio-light:text-[#0E0E0E] bg-[#232323]/80 portfolio-light:bg-[#636363]/12 backdrop-blur-sm rounded-lg border border-[#636363]/30 hover:border-[#CDCDCD]/50 portfolio-light:hover:border-[#0E0E0E] transition-all cursor-default"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -2 }}
                >
                  {tech}
                </motion.span>
              ))}
            </div>
          </section>
        </SectionReveal>

        {/* Tags */}
        {project.tags.length > 0 && (
          <SectionReveal delay={0.35}>
            <section className="px-4 md:px-0">
              <h2 className="text-lg md:text-2xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E] mb-3 md:mb-6 flex items-center gap-2 md:gap-3">
                <Tag className="w-5 h-5 md:w-6 md:h-6 text-[#636363] portfolio-light:text-[#0E0E0E]" />
                {t('sections.tags')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <motion.span
                    key={index}
                    className="px-3 py-1.5 text-xs font-medium text-[#CDCDCD] portfolio-light:text-[#0E0E0E] bg-[#232323] portfolio-light:bg-[#636363]/15 backdrop-blur-sm rounded-full border border-[#636363]/35 hover:bg-[#636363]/30 transition-colors"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {tag}
                  </motion.span>
                ))}
              </div>
            </section>
          </SectionReveal>
        )}
      </div>
    </div>
  );
}

