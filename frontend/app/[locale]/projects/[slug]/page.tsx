import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, getMessages } from 'next-intl/server';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ExternalLink, Github } from 'lucide-react';
import ProjectCoverLightbox from '@/components/project/ProjectCoverLightbox';
import { resolveTechBadge } from '@/lib/project-tech-icons';

interface ProjectHighlight {
  label: string;
  value: string;
}

interface ProjectDetailItem {
  title?: string;
  tagline?: string;
  gallerySummary?: string;
  category?: string;
  period?: string;
  image?: string;
  github?: string;
  demo?: string;
  highlights?: ProjectHighlight[];
  overview?: string;
  architectureSteps?: string[];
  features?: string[];
  tags?: string[];
}

interface DossierMessages {
  projects?: {
    items?: Record<string, ProjectDetailItem>;
  };
}

const SLUG_TO_KEY: Record<string, string> = {
  'aliaga-ai': 'aliagaAI',
  'ai-dream-interpreter': 'aiDreamInterpreter',
  'kayip-qr': 'kayipQR',
  wedo: 'weDo',
  askdocs: 'askDocs',
  noktiq: 'noktiq',
  aliagaai: 'aliagaAI',
  kayipqr: 'kayipQR',
};

const ALL_SLUGS = [
  'aliaga-ai',
  'ai-dream-interpreter',
  'kayip-qr',
  'wedo',
  'askdocs',
  'noktiq',
];

export async function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const projectKey = SLUG_TO_KEY[slug];
  if (!projectKey) return { title: 'Project Not Found' };

  const messages = (await getMessages({ locale })) as DossierMessages;
  const project = messages?.projects?.items?.[projectKey];

  return {
    title: project?.title ? `${project.title} | Duran Gezer` : 'Project',
    description: project?.tagline || 'Project Details',
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const projectKey = SLUG_TO_KEY[slug];

  if (!projectKey) {
    notFound();
  }

  const messages = (await getMessages({ locale })) as DossierMessages;
  const t = await getTranslations({ locale, namespace: 'projects' });
  const items = messages?.projects?.items || {};
  const project = items[projectKey];

  if (!project) {
    notFound();
  }

  const features = project.features || [];
  const tags = project.tags || [];
  const architectureSteps = project.architectureSteps || [];
  const highlights = project.highlights || [];
  const isTr = locale === 'tr';

  const normalizedIdx = ALL_SLUGS.indexOf(
    ALL_SLUGS.find((s) => SLUG_TO_KEY[s] === projectKey) || slug
  );
  const safeIndex = normalizedIdx >= 0 ? normalizedIdx : 0;

  const prevSlug = ALL_SLUGS[(safeIndex - 1 + ALL_SLUGS.length) % ALL_SLUGS.length];
  const nextSlug = ALL_SLUGS[(safeIndex + 1) % ALL_SLUGS.length];
  const prevProject = items[SLUG_TO_KEY[prevSlug]];
  const nextProject = items[SLUG_TO_KEY[nextSlug]];

  return (
    <main
      data-portfolio-page
      className="portfolio-project min-h-screen bg-[#0E0E0E] portfolio-light:bg-paper text-[#CDCDCD] portfolio-light:text-ink pt-28 pb-24 px-4 sm:px-6 [overflow-wrap:anywhere]"
    >
      <div className="max-w-5xl mx-auto">
        {/* Back Breadcrumb */}
        <Link
          href={`/${locale}#projects`}
          className="inline-flex items-center gap-2 text-sm text-[#636363] portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink mb-9 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('backToProjects')}</span>
        </Link>

        {/* Dossier Header */}
        <header className="mb-10 sm:mb-12">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#636363] portfolio-light:text-ink-muted mb-4">
            <span className="text-[#CDCDCD]/80 portfolio-light:text-ink-accent font-medium">
              {project.category || 'Engineering'}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="tabular-nums">{project.period || '2025'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-tight leading-[1.12] max-w-4xl">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[#CDCDCD]/75 portfolio-light:text-ink-muted max-w-3xl leading-relaxed mt-5">
            {project.tagline}
          </p>

          {(project.github || project.demo) && (
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-7">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] text-[#0E0E0E] portfolio-light:text-[#CDCDCD] text-xs sm:text-sm font-medium hover:opacity-90 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>{t('viewCode')}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#636363]/45 portfolio-light:border-paper-line-strong bg-[#151515] portfolio-light:bg-paper-raised text-xs sm:text-sm font-medium text-[#CDCDCD] portfolio-light:text-ink hover:border-[#CDCDCD]/65 portfolio-light:hover:border-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <span>{t('liveDemo')}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </header>

        {/* Flush Neoclassical Engraved Cover Frame + Interactive Zoom Lightbox */}
        <ProjectCoverLightbox
          src={project.image || '/projects/aliagaai.png'}
          alt={project.title || slug}
          title={project.title || slug}
          category={project.category}
          period={project.period}
          inspectLabel={isTr ? 'Tam Ekran İncele' : 'Inspect Artwork'}
          closeLabel={isTr ? 'Görseli kapat' : 'Close viewer'}
          zoomInLabel={isTr ? 'Yakınlaştır' : 'Zoom In'}
          zoomOutLabel={isTr ? 'Sığdır' : 'Fit View'}
        />

        {/* Engineering Specification Matrix */}
        {highlights.length > 0 && (
          <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#636363]/25 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line mb-12 sm:mb-16">
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="py-5 sm:py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0"
              >
                <dt className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#636363] portfolio-light:text-ink-muted mb-2">
                  <span className="tabular-nums opacity-75" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    /
                  </span>
                  <span>{item.label}</span>
                </dt>
                <dd className="text-sm sm:text-base font-medium leading-relaxed text-[#CDCDCD] portfolio-light:text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Main Case Content + Modular Stack Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,0.9fr)] gap-12 lg:gap-14 mb-16">
          <div className="min-w-0 space-y-12">
            {/* 01 // Overview */}
            <section aria-labelledby="project-overview">
              <div className="flex items-center gap-2.5 mb-5">
                <span
                  className="font-mono text-xs tabular-nums text-[#636363] portfolio-light:text-ink-accent font-semibold"
                  aria-hidden="true"
                >
                  01
                </span>
                <span className="text-[#636363]/45 font-mono text-xs" aria-hidden="true">
                  /
                </span>
                <h2
                  id="project-overview"
                  className="text-xl sm:text-2xl font-display font-medium tracking-tight"
                >
                  {t('overview')}
                </h2>
              </div>
              <p className="text-[15px] sm:text-base text-[#CDCDCD]/75 portfolio-light:text-ink-muted leading-[1.85] whitespace-pre-line">
                {project.overview || project.tagline}
              </p>
            </section>

            {/* 02 // Architecture & Pipeline */}
            {architectureSteps.length > 0 && (
              <section
                aria-labelledby="project-architecture"
                className="pt-8 border-t border-[#636363]/30 portfolio-light:border-paper-line"
              >
                <div className="flex items-center gap-2.5 mb-5">
                  <span
                    className="font-mono text-xs tabular-nums text-[#636363] portfolio-light:text-ink-accent font-semibold"
                    aria-hidden="true"
                  >
                    02
                  </span>
                  <span className="text-[#636363]/45 font-mono text-xs" aria-hidden="true">
                    /
                  </span>
                  <h2
                    id="project-architecture"
                    className="text-xl sm:text-2xl font-display font-medium tracking-tight"
                  >
                    {t('architecture')}
                  </h2>
                </div>
                <ol className="divide-y divide-[#636363]/30 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line">
                  {architectureSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-4 sm:gap-6 py-5">
                      <span
                        className="text-xs font-mono tabular-nums text-[#636363] portfolio-light:text-ink-accent font-semibold shrink-0 pt-1"
                        aria-hidden="true"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="text-sm sm:text-[15px] text-[#CDCDCD]/75 portfolio-light:text-ink-muted leading-[1.8]">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 03 // Key Capabilities */}
            {features.length > 0 && (
              <section
                aria-labelledby="project-features"
                className="pt-8 border-t border-[#636363]/30 portfolio-light:border-paper-line"
              >
                <div className="flex items-center gap-2.5 mb-5">
                  <span
                    className="font-mono text-xs tabular-nums text-[#636363] portfolio-light:text-ink-accent font-semibold"
                    aria-hidden="true"
                  >
                    {architectureSteps.length > 0 ? '03' : '02'}
                  </span>
                  <span className="text-[#636363]/45 font-mono text-xs" aria-hidden="true">
                    /
                  </span>
                  <h2
                    id="project-features"
                    className="text-xl sm:text-2xl font-display font-medium tracking-tight"
                  >
                    {t('keyFeatures')}
                  </h2>
                </div>
                <ol className="divide-y divide-[#636363]/25 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line">
                  {features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-4 sm:gap-6 py-4">
                      <span
                        className="text-xs font-mono tabular-nums text-[#636363] portfolio-light:text-ink-accent font-semibold shrink-0 pt-1"
                        aria-hidden="true"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="text-sm sm:text-[15px] text-[#CDCDCD]/75 portfolio-light:text-ink-muted leading-[1.8]">
                        {feature}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* Sticky Tech Stack + Repository Dossier */}
          <aside className="lg:sticky lg:top-28 lg:self-start space-y-8 border-t lg:border-t-0 border-[#636363]/30 portfolio-light:border-paper-line pt-8 lg:pt-0">
            <section aria-labelledby="project-technologies">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2
                  id="project-technologies"
                  className="text-xs font-mono uppercase tracking-[0.16em] text-[#CDCDCD] portfolio-light:text-ink font-semibold"
                >
                  {t('techStack')}
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#636363] portfolio-light:text-ink-muted">
                  {String(tags.length).padStart(2, '0')}
                </span>
              </div>

              <ul className="divide-y divide-[#636363]/25 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line">
                {tags.map((tag, idx) => {
                  const badge = resolveTechBadge(tag);
                  return (
                    <li
                      key={idx}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[#232323] portfolio-light:bg-paper-raised border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center shrink-0">
                          {badge.iconSrc ? (
                            <img
                              src={badge.iconSrc}
                              alt=""
                              aria-hidden="true"
                              className="w-4 h-4 object-contain opacity-90 select-none pointer-events-none"
                              draggable={false}
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="font-mono text-[10px] font-semibold tracking-tight text-[#CDCDCD]/85 portfolio-light:text-ink select-none"
                            >
                              {badge.monogram}
                            </span>
                          )}
                        </span>
                        <span className="text-sm text-[#CDCDCD]/85 portfolio-light:text-ink-muted truncate">
                          {tag}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] tabular-nums text-[#636363] portfolio-light:text-ink-muted shrink-0"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {project.github && (
              <section
                aria-labelledby="project-repository"
                className="p-4 sm:p-5 rounded-xl bg-[#141414] portfolio-light:bg-paper-raised border border-[#636363]/35 portfolio-light:border-paper-line"
              >
                <h2
                  id="project-repository"
                  className="text-xs font-mono uppercase tracking-[0.14em] font-semibold text-[#CDCDCD] portfolio-light:text-ink mb-2.5"
                >
                  {isTr ? 'Kaynak kod & dokümantasyon' : 'Source code & documentation'}
                </h2>
                <p className="text-xs sm:text-sm text-[#CDCDCD]/65 portfolio-light:text-ink-muted leading-relaxed mb-4">
                  {isTr
                    ? 'Kurulum adımları, kullanım örnekleri ve teknik dokümantasyon GitHub deposunda.'
                    : 'Setup instructions, usage examples, and technical documentation are in the GitHub repository.'}
                </p>
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#CDCDCD] portfolio-light:text-ink underline underline-offset-4 decoration-[#636363]/60 portfolio-light:decoration-ink/35 hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isTr ? "GitHub’da incele" : 'Explore on GitHub'}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </section>
            )}
          </aside>
        </div>

        {/* Prev / Next Case Dossier Summary Cards */}
        <nav
          aria-label={isTr ? 'Diğer projeler' : 'More projects'}
          className="pt-10 border-t border-[#636363]/30 portfolio-light:border-paper-line grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
        >
          <Link
            href={`/${locale}/projects/${prevSlug}`}
            className="group rounded-xl border border-[#636363]/35 portfolio-light:border-paper-line bg-[#141414]/70 portfolio-light:bg-paper-raised/65 hover:border-[#CDCDCD]/55 portfolio-light:hover:border-paper-line-strong p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#636363] portfolio-light:text-ink-muted mb-3">
                <span className="inline-flex items-center gap-1.5">
                  <ArrowLeft
                    className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                  <span>{isTr ? 'Önceki Proje' : 'Previous Project'}</span>
                </span>
                {prevProject?.period && (
                  <span className="tabular-nums opacity-75">{prevProject.period}</span>
                )}
              </div>

              {prevProject?.category && (
                <p className="font-mono text-[11px] text-[#CDCDCD]/60 portfolio-light:text-ink-accent mb-1.5 truncate">
                  {prevProject.category}
                </p>
              )}

              <h3 className="text-base sm:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink group-hover:underline underline-offset-4 leading-snug">
                {prevProject?.title || prevSlug}
              </h3>
            </div>

            {(prevProject?.gallerySummary || prevProject?.tagline) && (
              <p className="mt-3 text-xs sm:text-sm text-[#CDCDCD]/65 portfolio-light:text-ink-muted leading-relaxed line-clamp-2">
                {prevProject?.gallerySummary || prevProject?.tagline}
              </p>
            )}
          </Link>

          <Link
            href={`/${locale}/projects/${nextSlug}`}
            className="group rounded-xl border border-[#636363]/35 portfolio-light:border-paper-line bg-[#141414]/70 portfolio-light:bg-paper-raised/65 hover:border-[#CDCDCD]/55 portfolio-light:hover:border-paper-line-strong p-5 sm:p-6 flex flex-col justify-between sm:text-right transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <div>
              <div className="flex items-center justify-between sm:flex-row-reverse gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#636363] portfolio-light:text-ink-muted mb-3">
                <span className="inline-flex items-center gap-1.5">
                  <span>{isTr ? 'Sonraki Proje' : 'Next Project'}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </span>
                {nextProject?.period && (
                  <span className="tabular-nums opacity-75">{nextProject.period}</span>
                )}
              </div>

              {nextProject?.category && (
                <p className="font-mono text-[11px] text-[#CDCDCD]/60 portfolio-light:text-ink-accent mb-1.5 truncate">
                  {nextProject.category}
                </p>
              )}

              <h3 className="text-base sm:text-lg font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink group-hover:underline underline-offset-4 leading-snug">
                {nextProject?.title || nextSlug}
              </h3>
            </div>

            {(nextProject?.gallerySummary || nextProject?.tagline) && (
              <p className="mt-3 text-xs sm:text-sm text-[#CDCDCD]/65 portfolio-light:text-ink-muted leading-relaxed line-clamp-2">
                {nextProject?.gallerySummary || nextProject?.tagline}
              </p>
            )}
          </Link>
        </nav>
      </div>
    </main>
  );
}
