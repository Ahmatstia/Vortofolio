'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Project } from '@/types';
import { getProjectPreviewFrames } from '@/lib/portfolio-logic';

interface ProjectPhotoModalProps {
  project: Project | null;
  onClose: () => void;
}

function getModalMatBg(projectId: string, category: string): string {
  if (projectId === 'pos-system') return 'bg-[#DCE8F0]';
  if (projectId === 'mymoney-app') return 'bg-[#DCE8E0]';
  if (category === 'AI / ML') return 'bg-[#F0DDD0]';
  return 'bg-[#ECE3D0]';
}

export const ProjectPhotoModal: React.FC<ProjectPhotoModalProps> = ({
  project,
  onClose,
}) => {
  const [mounted, setMounted] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setFrameIdx(0);
  }, [project?.id]);

  const frames = useMemo(
    () => (project ? getProjectPreviewFrames(project, 6) : []),
    [project]
  );

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
      } else if (ev.key === 'ArrowRight' && frames.length > 1) {
        setFrameIdx((prev) => (prev + 1) % frames.length);
      } else if (ev.key === 'ArrowLeft' && frames.length > 1) {
        setFrameIdx((prev) => (prev - 1 + frames.length) % frames.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, frames.length, onClose]);

  if (!mounted || !project) return null;

  const activeSrc = frames[frameIdx] ?? project.image;
  const matBg = getModalMatBg(project.id, project.category);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-lightbox-title"
      data-testid="case-lightbox-modal"
      onClick={onClose}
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
              {project.client} · {project.year}
            </p>
            <h3
              id="case-lightbox-title"
              className="font-display-arch text-lg sm:text-xl font-bold text-[#142628] truncate"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri foto"
            className="w-9 h-9 rounded-lg border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Clean Tinted Media Stage */}
        <div
          className={`relative w-full aspect-[16/10] ${matBg} p-4 sm:p-6 flex items-center justify-center overflow-hidden`}
        >
          <img
            key={activeSrc}
            src={activeSrc}
            alt={`${project.title} — foto ${frameIdx + 1}`}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-lg"
          />

          {frames.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setFrameIdx((prev) => (prev - 1 + frames.length) % frames.length)
                }
                aria-label="Foto sebelumnya"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#FAF8F3]/95 border border-[#DDD6C7] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setFrameIdx((prev) => (prev + 1) % frames.length)}
                aria-label="Foto berikutnya"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#FAF8F3]/95 border border-[#DDD6C7] text-[#142628] hover:border-[#193A3C] flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Caption, Frame Selector & Direct Case Study Link */}
        <div className="px-5 py-4 border-t border-[#DDD6C7] flex flex-col gap-3 bg-[#FAF8F3]">
          <p className="text-xs sm:text-sm text-[#495C5D] leading-relaxed line-clamp-2">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
              {frames.map((src, fIdx) => {
                const isCurrent = fIdx === frameIdx;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setFrameIdx(fIdx)}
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
              href={`/projects/${project.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-xs font-semibold hover:bg-[#112A2C] transition-colors whitespace-nowrap"
            >
              <span>Buka Studi Kasus Lengkap</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E2A27E]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
