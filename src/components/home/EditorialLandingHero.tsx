'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Box,
  Download,
  Layers,
} from 'lucide-react';
import { Project } from '@/types';
import {
  HomeLandingMode,
  LandingModeToggle,
} from '@/components/ui/LandingModeToggle';
import { TechStackMarquee } from '@/components/home/EditorialManifestoStrip';

interface EditorialLandingHeroProps {
  projects: Project[];
  landingMode: HomeLandingMode;
  onChangeMode: (mode: HomeLandingMode) => void;
  onOpenCv: () => void;
}

export const EditorialLandingHero: React.FC<EditorialLandingHeroProps> = ({
  projects,
  landingMode,
  onChangeMode,
  onOpenCv,
}) => {
  const featured = useMemo(() => {
    const picked = projects.filter((p) => p.featured);
    return (picked.length >= 3 ? picked : projects).slice(0, 3);
  }, [projects]);

  const [activePlateIdx, setActivePlateIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const currentProject = featured[activePlateIdx] ?? featured[0];

  return (
    <section
      data-testid="editorial-landing-hero"
      aria-label="Beranda Ringkas Ahmat Setiadi"
      className="w-full bg-[#F4F1EA] text-[#142628]"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16">
        {/* Top Architectural Folio Strip with Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#DDD6C7]">
          <p className="text-xs font-medium text-[#495C5D] flex items-center gap-2.5">
            <span
              className="inline-block w-6 h-px bg-[#D97D54] shrink-0"
              aria-hidden="true"
            />
            <span>
              S1 Teknik Informatika · Sistem Cerdas (AI) · Padang
            </span>
          </p>

          <LandingModeToggle
            mode={landingMode}
            onChange={onChangeMode}
            tone="on-light"
          />
        </div>

        {/* Main Asymmetric 12-Column Architectural Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-11 items-stretch pt-8 sm:pt-12">
          {/* Left 7 Columns: Oversized Editorial Typography, CTAs & Crisp Spec Ledger */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#D97D54] mb-3.5">
                Portofolio Rekayasa · Mobile, Web &amp; AI
              </p>

              <h1 className="font-display-arch text-4xl sm:text-5xl lg:text-[58px] font-bold text-[#142628] leading-[1.04] tracking-tight text-balance max-w-2xl mb-6">
                Merancang aplikasi produksi dan solusi cerdas yang siap pakai.
              </h1>

              <p className="text-sm sm:text-base text-[#495C5D] leading-relaxed max-w-xl mb-8">
                Saya <strong className="font-semibold text-[#142628]">Ahmat Setiadi</strong> — memadukan riset Computer Vision berbasis Deep Learning dengan pengembangan aplikasi Mobile dan Web yang rapi, cepat, serta teruji langsung untuk kebutuhan bisnis maupun riset.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-9">
                <button
                  type="button"
                  data-testid="editorial-hero-cv-btn"
                  onClick={onOpenCv}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download
                    className="w-4 h-4 text-[#E2A27E]"
                    aria-hidden="true"
                  />
                  <span>Lihat &amp; Unduh CV</span>
                </button>

                <a
                  href="#karya-pilihan"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#C9C0AE] bg-[#FAF8F3] text-[#142628] text-sm font-semibold hover:border-[#193A3C] hover:bg-white transition-colors whitespace-nowrap"
                >
                  <span>Jelajahi Karya</span>
                  <ArrowDownRight
                    className="w-4 h-4 text-[#193A3C]"
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  data-testid="editorial-enter-3d-inline"
                  onClick={() => onChangeMode('3d')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-[#193A3C] hover:text-[#D97D54] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Box className="w-4 h-4 text-[#D97D54]" aria-hidden="true" />
                  <span>Coba Studio 3D</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Quiet Unboxed 3-Column Architectural Spec Ledger */}
            <div className="pt-6 border-t border-[#DDD6C7] grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
              <div>
                <span className="block text-[#6D7D7E] mb-1">Spesialisasi</span>
                <span className="font-semibold text-[#142628] text-[13px]">
                  Flutter · Next.js · CNN AI
                </span>
              </div>
              <div>
                <span className="block text-[#6D7D7E] mb-1">Ketersediaan</span>
                <span className="font-semibold text-[#142628] text-[13px]">
                  Magang · Full-Time · Klien
                </span>
              </div>
              <div>
                <span className="block text-[#6D7D7E] mb-1">Lokasi Kerja</span>
                <span className="font-semibold text-[#142628] text-[13px]">
                  Padang · Remote / Onsite
                </span>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Signature Deep Forest Teal Interactive Monograph Plate */}
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-3xl bg-[#173235] text-[#F4F1EA] border border-[#22464A] p-5 sm:p-6 shadow-[0_24px_60px_-28px_rgba(16,34,36,0.55)] flex flex-col justify-between gap-5">
              {/* Top Plate Header + Interactive 01 / 02 / 03 Selector */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#E2A27E]">
                    Sorotan Arsip
                  </p>
                  <p className="font-mono-tabular text-xs text-[#A8C2B4]">
                    {String(activePlateIdx + 1).padStart(2, '0')} /{' '}
                    {String(featured.length).padStart(2, '0')} Karya Unggulan
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Pilih sorotan proyek"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#102426] border border-[#24494D]"
                >
                  {featured.map((proj, idx) => {
                    const isSelected = idx === activePlateIdx;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        data-testid={`editorial-plate-tab-${idx}`}
                        onClick={() => setActivePlateIdx(idx)}
                        aria-pressed={isSelected}
                        className={`px-2.5 py-1 rounded-lg font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#D97D54] text-[#142628]'
                            : 'text-[#A8C2B4] hover:text-[#F4F1EA]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Animated Exhibition Media Plate */}
              {currentProject && (
                <div className="flex flex-col gap-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProject.id}
                      data-testid={`editorial-plate-active-${currentProject.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col gap-3.5"
                    >
                      <Link
                        href={`/projects/${currentProject.id}`}
                        className="group relative block w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[#102426] border border-[#275156]"
                      >
                        {!failedImages[currentProject.image] ? (
                          <img
                            src={currentProject.image}
                            alt={currentProject.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [currentProject.image]: true,
                              }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-5 text-center">
                            <Layers
                              className="w-7 h-7 text-[#E2A27E]"
                              strokeWidth={1.5}
                            />
                            <span className="font-display-arch text-sm font-bold text-[#F4F1EA]">
                              {currentProject.title}
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#A8C2B4] mb-1">
                            {currentProject.category} · {currentProject.year}
                          </p>
                          <h2 className="font-display-arch text-lg sm:text-xl font-bold text-[#F4F1EA] leading-snug">
                            {currentProject.title}
                          </h2>
                          <p className="text-xs text-[#C7D6D4] leading-relaxed line-clamp-2 mt-1.5">
                            {currentProject.shortDescription}
                          </p>
                        </div>

                        <Link
                          href={`/projects/${currentProject.id}`}
                          aria-label={`Buka studi kasus ${currentProject.title}`}
                          className="w-9 h-9 rounded-xl bg-[#1F4246] border border-[#2F5B60] text-[#E2A27E] hover:bg-[#D97D54] hover:border-[#D97D54] hover:text-[#142628] flex items-center justify-center transition-colors shrink-0 mt-1"
                        >
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* Bottom Studio 3D Aurora Portal Strip */}
              <button
                type="button"
                data-testid="editorial-plate-3d-portal"
                onClick={() => onChangeMode('3d')}
                className="group w-full rounded-2xl p-3.5 text-left border border-[#2A585D] bg-gradient-to-r from-[#0F262A] via-[#133A3E] to-[#1D354C] hover:border-[#E2A27E]/70 transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#7CEFD0] mb-0.5">
                    Pengalaman Interaktif · Aurora Borealis
                  </p>
                  <p className="text-xs font-semibold text-[#F4F1EA] truncate">
                    Jelajahi Ruang Kerja dalam Studio 3D
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D97D54] text-[#142628] text-xs font-bold group-hover:bg-[#E2A27E] transition-colors shrink-0 whitespace-nowrap">
                  <span>Buka 3D</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slim Running Tech Stack Banner Anchoring the Spread */}
      <TechStackMarquee />
    </section>
  );
};
