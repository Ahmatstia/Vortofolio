'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Expand,
  Images,
  Layers,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Project } from '@/types';
import { getProjectPreviewFrames } from '@/lib/portfolio-logic';
import { MobileProjectWallet } from '@/components/home/MobileProjectWallet';
import { ProjectPhotoModal } from '@/components/modals/ProjectPhotoModal';
import { ProjectCard } from '@/components/ui/ProjectCard';
import {
  MobileProjectViewMode,
  MobileProjectViewToggle,
} from '@/components/ui/MobileProjectViewToggle';

interface InteractiveCaseStudyStageProps {
  projects: Project[];
}

export const InteractiveCaseStudyStage: React.FC<InteractiveCaseStudyStageProps> = React.memo(
  function InteractiveCaseStudyStage({ projects }) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const [mobileViewMode, setMobileViewMode] =
    useState<MobileProjectViewMode>('wallet');

  const showcaseProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length >= 3 ? featured : projects).slice(0, 3);
  }, [projects]);

  return (
    <section
      id="karya-pilihan"
      aria-label="Studi Kasus Terbaru"
      className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20 sm:pb-24"
    >
      {/* Clean Editorial Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-12">
        <div>
          <p className="text-xs font-semibold text-[#D97D54] mb-1.5">
            Karya Pilihan
          </p>
          <h2 className="font-display-arch text-3xl sm:text-4xl font-bold text-[#142628] leading-tight">
            Studi Kasus Terbaru
          </h2>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#193A3C] hover:text-[#D97D54] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <span>Lihat Semua ({projects.length})</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Mobile View Mode Toggle + Switchable Wallet / List */}
      <div className="md:hidden space-y-4">
        <MobileProjectViewToggle
          mode={mobileViewMode}
          onChange={setMobileViewMode}
          testIdPrefix="home-mobile-mode"
        />

        <AnimatePresence mode="wait">
          {mobileViewMode === 'wallet' ? (
            <motion.div
              key="home-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <MobileProjectWallet
                projects={showcaseProjects}
                onOpenPhotoModal={(p) => setPreviewProject(p)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="home-list"
              data-testid="home-mobile-list"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5"
            >
              {showcaseProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  variant="detailed"
                  onOpenPhotoModal={(p) => setPreviewProject(p)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop 3-Column Staggered Gallery Showcase (Center card subtly offset) */}
      <div
        data-testid="interactive-case-stage"
        className="hidden md:grid md:grid-cols-3 gap-6 lg:gap-7 items-start"
      >
        {showcaseProjects.map((project, idx) => {
          const idxStr = String(idx + 1).padStart(2, '0');
          const frames = getProjectPreviewFrames(project, 6);
          const imgFailed = failedImages[project.image];
          const isCenterCard = idx === 1;

          return (
            <article
              key={project.id}
              data-testid={`case-card-${project.id}`}
              className={`group rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-3.5 sm:p-4 shadow-[0_12px_32px_-20px_rgba(20,38,40,0.18)] hover:border-[#193A3C]/45 hover:-translate-y-1 transition-all duration-200 flex flex-col ${
                isCenterCard ? 'md:mt-10' : ''
              }`}
            >
              {/* Clickable Photo Frame -> Opens Photo Gallery Modal */}
              <button
                type="button"
                data-testid={`case-preview-${project.id}`}
                onClick={() => setPreviewProject(project)}
                aria-label={`Buka galeri foto ${project.title}`}
                className="relative w-full aspect-[16/11] rounded-xl overflow-hidden bg-[#EAE4D7] border border-[#DDD6C7]/70 cursor-pointer block text-left"
              >
                {!imgFailed ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [project.image]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <Layers className="w-6 h-6 text-[#193A3C]" strokeWidth={1.6} />
                    <span className="font-display-arch text-sm font-bold text-[#142628]">
                      {project.title}
                    </span>
                  </div>
                )}

                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#FAF8F3]/92 border border-[#DDD6C7] font-mono-tabular text-[11px] font-semibold text-[#142628]">
                  {idxStr}
                </span>

                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#173235]/88 text-[#F4F1EA] text-[11px] font-medium shadow-sm group-hover:bg-[#193A3C] transition-colors">
                  {frames.length > 1 ? (
                    <>
                      <Images className="w-3.5 h-3.5 text-[#E2A27E]" aria-hidden="true" />
                      <span>Lihat Foto ({frames.length})</span>
                    </>
                  ) : (
                    <>
                      <Expand className="w-3 h-3 text-[#E2A27E]" aria-hidden="true" />
                      <span>Perbesar</span>
                    </>
                  )}
                </span>
              </button>

              {/* Clean Minimal Card Footer */}
              <div className="pt-4 px-1 pb-1 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6D7D7E]">
                  <p className="truncate font-medium text-[#495C5D]">
                    {project.client}{' '}
                    <span aria-hidden="true" className="text-[#C9C0AE] mx-1">
                      —
                    </span>
                    <span className="font-mono-tabular text-[#193A3C]">
                      {project.year}
                    </span>
                  </p>
                </div>

                <Link
                  href={`/projects/${project.id}`}
                  data-testid={`case-detail-${project.id}`}
                  className="group/link flex items-start justify-between gap-2"
                >
                  <h3 className="font-display-arch text-lg sm:text-[19px] font-bold text-[#142628] group-hover/link:text-[#193A3C] leading-snug transition-colors">
                    {project.title}
                  </h3>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#6D7D7E] group-hover/link:text-[#D97D54] shrink-0 mt-1 transition-colors"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <ProjectPhotoModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </section>
  );
});
