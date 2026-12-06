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
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0F172A]/60"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-[#E2E8F4] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-[#F8FAFC] border-b border-[#E2E8F4] flex justify-between items-center gap-4 shrink-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#2563EB] mb-0.5">
              {mode === 'live' ? 'Video Demo' : 'Studi Kasus Lengkap'}
            </p>
            <h2
              id="live-modal-title"
              className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0F172A] truncate"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F4] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors flex items-center justify-center text-[#0F172A] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          {mode === 'live' ? (
            <div className="space-y-5">
              {youtubeId ? (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#E2E8F4] bg-[#0F172A]">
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
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#E2E8F4]">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#0F172A]/60 flex items-center justify-center p-4">
                    <div className="bg-white p-6 rounded-xl max-w-sm text-center border border-[#E2E8F4] shadow-xl">
                      <VideoOff className="w-8 h-8 text-[#2563EB] mx-auto mb-3" />
                      <h3 className="font-serif-display text-2xl font-bold text-[#0F172A] mb-1">
                        Video Sedang Disiapkan
                      </h3>
                      <p className="text-xs text-[#475569]">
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
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
                  >
                    Buka Aplikasi Langsung
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-[#E2E8F4]">
                <h4 className="text-xs font-semibold text-[#2563EB] mb-2">
                  Tech Stack
                </h4>
                <p className="font-mono-tabular text-xs sm:text-sm text-[#334155]">
                  {project.techStack.join(' · ')}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F4] pb-5">
                <h3 className="font-serif-display text-2xl font-bold text-[#0F172A] mb-2">
                  Tantangan &amp; Tujuan
                </h3>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.highlights.map((h, i) => (
                  <div
                    key={h.title}
                    className="bg-[#F8FAFC] p-5 rounded-xl border border-[#E2E8F4]"
                  >
                    <p className="font-mono-tabular text-xs font-bold text-[#2563EB] mb-1">
                      {String(i + 1).padStart(2, '0')}.
                    </p>
                    <h4 className="font-serif-display text-xl font-bold text-[#0F172A] mb-1.5">
                      {h.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {h.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#EFF6FF] p-6 rounded-xl border border-[#DBEAFE]">
                <h3 className="font-serif-display text-xl font-bold text-[#0F172A] mb-2">
                  Implementasi &amp; Dampak
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {project.fullDescription}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F4] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};