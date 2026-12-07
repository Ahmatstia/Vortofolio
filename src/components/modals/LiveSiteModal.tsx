'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, VideoOff, ExternalLink } from 'lucide-react';
import { Project } from '@/types';
import { extractYouTubeId } from '@/lib/portfolio-logic';

interface LiveSiteModalProps {
  project: Project | null;
  mode: 'live' | 'casestudy';
  isOpen: boolean;
  onClose: () => void;
}

export const LiveSiteModal: React.FC<LiveSiteModalProps> = ({
  project,
  mode,
  isOpen,
  onClose,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !project || !mounted) return null;

  const youtubeId = extractYouTubeId(project.demoVideoUrl);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#102224]/75"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F3] w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-[#DDD6C7] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-[#F4F1EA] border-b border-[#DDD6C7] flex justify-between items-center gap-4 shrink-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#D97D54] mb-0.5">
              {mode === 'live' ? 'Video Demo' : 'Studi Kasus Lengkap'}
            </p>
            <h2
              id="live-modal-title"
              className="font-display-arch text-2xl sm:text-3xl font-bold text-[#142628] truncate"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-10 h-10 rounded-xl bg-[#FAF8F3] border border-[#DDD6C7] hover:border-[#193A3C] transition-colors flex items-center justify-center text-[#142628] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          {mode === 'live' ? (
            <div className="space-y-5">
              {youtubeId ? (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#DDD6C7] bg-[#102224]">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
                    title={`Demo video — ${project.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#DDD6C7]">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#102224]/65 flex items-center justify-center p-4">
                    <div className="bg-[#FAF8F3] p-6 rounded-xl max-w-sm text-center border border-[#DDD6C7] shadow-xl">
                      <VideoOff className="w-8 h-8 text-[#D97D54] mx-auto mb-3" />
                      <h3 className="font-display-arch text-2xl font-bold text-[#142628] mb-1">
                        Video Sedang Disiapkan
                      </h3>
                      <p className="text-xs text-[#495C5D]">
                        Anda dapat menjelajahi tangkapan layar penuh pada halaman detail proyek ini.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {project.liveUrl && project.liveUrl !== '#' && (
                <div className="flex justify-center">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors"
                  >
                    Buka Aplikasi Langsung
                    <ExternalLink className="w-4 h-4 text-[#E2A27E]" />
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-[#DDD6C7]">
                <h4 className="text-xs font-semibold text-[#D97D54] mb-2">
                  Tech Stack
                </h4>
                <p className="font-mono-tabular text-xs sm:text-sm text-[#193A3C]">
                  {project.techStack.join(' · ')}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#DDD6C7] pb-5">
                <h3 className="font-display-arch text-2xl font-bold text-[#142628] mb-2">
                  Tantangan &amp; Tujuan
                </h3>
                <p className="text-sm sm:text-base text-[#495C5D] leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.highlights.map((h, i) => (
                  <div
                    key={h.title}
                    className="bg-[#F4F1EA] p-5 rounded-xl border border-[#DDD6C7]"
                  >
                    <p className="font-mono-tabular text-xs font-bold text-[#D97D54] mb-1">
                      {String(i + 1).padStart(2, '0')}.
                    </p>
                    <h4 className="font-display-arch text-xl font-bold text-[#142628] mb-1.5">
                      {h.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#495C5D] leading-relaxed">
                      {h.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#DCE8E0]/65 p-6 rounded-xl border border-[#C2D6C9]">
                <h3 className="font-display-arch text-xl font-bold text-[#142628] mb-2">
                  Implementasi &amp; Dampak
                </h3>
                <p className="text-sm text-[#495C5D] leading-relaxed">
                  {project.fullDescription}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#F4F1EA] border-t border-[#DDD6C7] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};