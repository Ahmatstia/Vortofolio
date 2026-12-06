'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  Layers,
  X,
} from 'lucide-react';
import { Project } from '@/types';
import { getProjectPreviewFrames } from '@/lib/portfolio-logic';
import { MobileProjectWallet } from '@/components/home/MobileProjectWallet';

interface InteractiveCaseStudyStageProps {
  projects: Project[];
}

function getModalMatBg(projectId: string, category: string): string {
  if (projectId === 'pos-system') return 'bg-[#DCE8F0]';
  if (projectId === 'mymoney-app') return 'bg-[#DCE8E0]';
  if (category === 'AI / ML') return 'bg-[#F0DDD0]';
  return 'bg-[#ECE3D0]';
}

export const InteractiveCaseStudyStage: React.FC<InteractiveCaseStudyStageProps> = ({
  projects,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  // Interactive Photo Gallery Modal state
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const [previewFrameIdx, setPreviewFrameIdx] = useState<number>(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Show the 3 featured case studies in the staggered showcase (matches "Lihat Semua (4)")
  const showcaseProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length >= 3 ? featured : projects).slice(0, 3);
  }, [projects]);

  const lightboxFrames = useMemo(
    () => (previewProject ? getProjectPreviewFrames(previewProject, 6) : []),
    [previewProject]
  );

  useEffect(() => {
    if (!previewProject) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setPreviewProject(null);
      } else if (ev.key === 'ArrowRight' && lightboxFrames.length > 1) {
        setPreviewFrameIdx((prev) => (prev + 1) % lightboxFrames.length);
      } else if (ev.key === 'ArrowLeft' && lightboxFrames.length > 1) {
        setPreviewFrameIdx(
          (prev) => (prev - 1 + lightboxFrames.length) % lightboxFrames.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProject, lightboxFrames.length]);

  const openPhotoModal = (project: Project) => {
    setPreviewProject(project);
    setPreviewFrameIdx(0);
  };

  const activeLightboxSrc =
    lightboxFrames[previewFrameIdx] ?? previewProject?.image ?? '';
  const activeLightboxMat = previewProject
    ? getModalMatBg(previewProject.id, previewProject.category)
    : 'bg-[#EAE4D7]';

  return (
    <section
      id="karya-pilihan"
      aria-label="Studi Kasus Terbaru"
      className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 pt-4 pb-20 sm:pb-24"
    >
      {/* Clean Editorial Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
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

      {/* Mobile Tactile Wallet Card Pocket (zero long vertical scroll on phone!) */}
      <MobileProjectWallet
        projects={showcaseProjects}
        onOpenPhotoModal={openPhotoModal}
      />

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
                onClick={() => openPhotoModal(project)}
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

                {/* Subtle Editorial Index Number (Top-Left) */}
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#FAF8F3]/92 border border-[#DDD6C7] font-mono-tabular text-[11px] font-semibold text-[#142628]">
                  {idxStr}
                </span>

                {/* Clear Photo Modal Affordance (Bottom-Right) */}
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

      {/* Crisp Photo Gallery Lightbox Modal (Desktop & Mobile friendly) */}
      {mounted &&
        previewProject &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-lightbox-title"
            data-testid="case-lightbox-modal"
            onClick={() => setPreviewProject(null)}
            className="fixed inset-0 z-[9999] bg-[#102224]/78 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Top Modal Bar */}
              <div className="px-5 py-4 border-b border-[#DDD6C7] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#D97D54]">
                    {previewProject.client} · {previewProject.year}
                  </p>
                  <h3
                    id="case-lightbox-title"
                    className="font-display-arch text-lg sm:text-xl font-bold text-[#142628] truncate"
                  >
                    {previewProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewProject(null)}
                  aria-label="Tutup galeri foto"
                  className="w-9 h-9 rounded-lg border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Clean Tinted Media Stage (object-contain so full screenshots never clip) */}
              <div
                className={`relative w-full aspect-[16/10] ${activeLightboxMat} p-4 sm:p-6 flex items-center justify-center overflow-hidden`}
              >
                <img
                  key={activeLightboxSrc}
                  src={activeLightboxSrc}
                  alt={`${previewProject.title} — foto ${previewFrameIdx + 1}`}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-lg"
                />

                {lightboxFrames.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewFrameIdx(
                          (prev) =>
                            (prev - 1 + lightboxFrames.length) %
                            lightboxFrames.length
                        )
                      }
                      aria-label="Foto sebelumnya"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#FAF8F3]/95 border border-[#DDD6C7] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shadow cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewFrameIdx(
                          (prev) => (prev + 1) % lightboxFrames.length
                        )
                      }
                      aria-label="Foto berikutnya"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#FAF8F3]/95 border border-[#DDD6C7] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shadow cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {/* Short Caption + Frame Selector + Direct Case Study CTA */}
              <div className="px-5 py-4 border-t border-[#DDD6C7] flex flex-col gap-3 bg-[#FAF8F3]">
                <p className="text-xs sm:text-sm text-[#495C5D] leading-relaxed line-clamp-2">
                  {previewProject.shortDescription}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
                    {lightboxFrames.map((src, fIdx) => {
                      const isCurrent = fIdx === previewFrameIdx;
                      return (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setPreviewFrameIdx(fIdx)}
                          aria-pressed={isCurrent}
                          className={`px-2.5 py-1 rounded text-xs font-mono-tabular font-semibold transition-colors cursor-pointer shrink-0 ${
                            isCurrent
                              ? 'bg-[#193A3C] text-[#F4F1EA]'
                              : 'bg-[#EAE4D7] text-[#495C5D] hover:bg-[#DDD6C7]'
                          }`}
                        >
                          {String(fIdx + 1).padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    href={`/projects/${previewProject.id}`}
                    onClick={() => setPreviewProject(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-xs font-semibold hover:bg-[#112A2C] transition-colors whitespace-nowrap"
                  >
                    <span>Buka Studi Kasus Lengkap</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#E2A27E]"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
