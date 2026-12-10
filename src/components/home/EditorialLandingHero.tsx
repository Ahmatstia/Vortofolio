'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
} from 'lucide-react';
import { Project } from '@/types';
import {
  HomeLandingMode,
  LandingModeToggle,
} from '@/components/ui/LandingModeToggle';
import { TechStackMarquee } from '@/components/home/EditorialManifestoStrip';
import { HeroPortraitScene } from '@/components/three/HeroPortraitScene';

interface EditorialLandingHeroProps {
  projects: Project[];
  landingMode: HomeLandingMode;
  onChangeMode: (mode: HomeLandingMode) => void;
  onOpenCv: () => void;
}

const DISCIPLINE_SIGNATURES = [
  {
    index: '01',
    label: 'Retail POS & Offline-First',
    stack: 'Flutter · Drift SQLite · Thermal Print',
    sculptureShift: 'scale-[1.01] translate-y-0',
  },
  {
    index: '02',
    label: 'Aplikasi Keuangan Real-Time',
    stack: 'React Native · Expo · Cloud Firestore',
    sculptureShift: 'scale-[1.04] -translate-y-1',
  },
  {
    index: '03',
    label: 'Visi Komputer & Deep Learning',
    stack: 'Python · TensorFlow CNN · OpenCV',
    sculptureShift: 'scale-[1.07] -translate-y-2',
  },
] as const;

const HRD_FACT_LEDGER = [
  {
    label: 'Pendidikan',
    value: 'S1 Teknik Informatika',
    detail: 'Peminatan Sistem Cerdas (AI)',
  },
  {
    label: 'Karya Terverifikasi',
    value: '04 Studi Kasus',
    detail: 'Mobile, Web & Riset CNN',
  },
  {
    label: 'Ketersediaan',
    value: 'Magang & Full-Time',
    detail: 'Terbuka untuk Tim & Klien',
  },
  {
    label: 'Domisili',
    value: 'Padang, Indonesia',
    detail: 'Siap Remote & Onsite',
  },
] as const;

export const EditorialLandingHero: React.FC<EditorialLandingHeroProps> =
  React.memo(function EditorialLandingHero({
    projects,
    landingMode,
    onChangeMode,
    onOpenCv,
  }) {
    const featured = useMemo(() => {
      const picked = projects.filter((p) => p.featured);
      return (picked.length >= 3 ? picked : projects).slice(0, 3);
    }, [projects]);

    const [activePlateIdx, setActivePlateIdx] = useState(0);
    const [avatarFailed, setAvatarFailed] = useState(false);

    return (
      <section
        data-testid="editorial-landing-hero"
        aria-label="Beranda Portofolio Ahmat Setiadi"
        className="relative w-full bg-[#F4F1EA] text-[#142628] overflow-hidden"
      >
        {/* Subtle Architectural Abstract Line Composition (Pure Bauhaus Geometry, Zero Watermark Text) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 860"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full select-none"
        >
          <path
            d="M 1060 -80 C 1060 220, 1210 430, 1520 430"
            stroke="#173235"
            strokeOpacity="0.09"
            strokeWidth="1.2"
          />
          <line
            x1="780"
            y1="860"
            x2="1320"
            y2="-40"
            stroke="#D97D54"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <path
            d="M -60 660 Q 220 580 420 880 L -60 880 Z"
            fill="#EAE4D7"
            fillOpacity="0.55"
          />
        </svg>

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-4 sm:pt-5 pb-8 sm:pb-10">
          {/* Top Architectural Folio Strip: Clean Identity + Strictly Icon-Only Switcher */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#DDD6C7]">
            <p className="text-xs sm:text-[13px] font-medium text-[#495C5D] flex items-center gap-2.5 min-w-0">
              <span
                className="inline-block w-5 sm:w-6 h-px bg-[#D97D54] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                <strong className="font-semibold text-[#142628]">
                  S1 Teknik Informatika
                </strong>
                <span aria-hidden="true" className="mx-1.5 sm:mx-2 text-[#B8AFA0]">
                  ·
                </span>
                <span>Sistem Cerdas (AI)</span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline mx-2 text-[#B8AFA0]"
                >
                  ·
                </span>
                <span className="hidden sm:inline">Padang</span>
              </span>
            </p>

            <LandingModeToggle
              mode={landingMode}
              onChange={onChangeMode}
              tone="on-light"
            />
          </div>

          {/* Main Asymmetric 12-Column Sculptural Exhibition Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-11 items-stretch pt-6 sm:pt-8 pb-8 sm:pb-9">
            {/* Left 7 Columns: Monumental Typography, Recruiter Value Prop & Interactive Engineering Index */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-7">
              <div>
                <p className="text-xs sm:text-[13px] font-semibold text-[#D97D54] mb-3">
                  Rekayasa Mobile, Web &amp; Computer Vision
                </p>

                <h1 className="font-display-arch text-[34px] sm:text-[48px] lg:text-[56px] font-bold text-[#142628] leading-[1.01] tracking-[-0.03em] text-balance max-w-[17ch] mb-4">
                  Membangun produk digital yang{' '}
                  <span className="text-[#D97D54]">cerdas</span> dan siap pakai.
                </h1>

                <p className="text-[15px] sm:text-base text-[#495C5D] leading-[1.6] max-w-xl mb-6">
                  Memadukan riset{' '}
                  <span className="font-medium text-[#142628]">
                    Deep Learning (CNN)
                  </span>{' '}
                  dengan pengembangan aplikasi{' '}
                  <span className="font-medium text-[#142628]">
                    Mobile &amp; Web
                  </span>{' '}
                  berarsitektur rapi—dirancang untuk menyelesaikan masalah nyata
                  dan memberi dampak langsung bagi tim rekayasa.
                </p>

                {/* Single Dominant Primary CTA + Quiet Secondary Anchor */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="button"
                    data-testid="editorial-hero-cv-btn"
                    onClick={onOpenCv}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#193A3C] text-[#FAF8F3] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer whitespace-nowrap shadow-[0_14px_30px_-14px_rgba(25,58,60,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA]"
                  >
                    <Download
                      className="w-4 h-4 text-[#E2A27E]"
                      aria-hidden="true"
                    />
                    <span>Lihat &amp; Unduh CV</span>
                  </button>

                  <a
                    href="#karya-pilihan"
                    className="inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-[#142628] hover:text-[#D97D54] transition-colors whitespace-nowrap group"
                  >
                    <span className="border-b border-[#142628]/35 group-hover:border-[#D97D54] pb-0.5 transition-colors">
                      Jelajahi Studi Kasus
                    </span>
                    <ArrowDownRight
                      className="w-4 h-4 text-[#193A3C] group-hover:text-[#D97D54] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              {/* Interactive 3-Pillar Sculptural Index (HRD Quick-Scan Proof) */}
              <div
                role="group"
                aria-label="Pilih pilar keahlian dan sorotan proyek"
                className="border-t border-[#DDD6C7]"
              >
                {featured.map((proj, idx) => {
                  const sig =
                    DISCIPLINE_SIGNATURES[idx] ?? DISCIPLINE_SIGNATURES[0];
                  const isSelected = idx === activePlateIdx;

                  return (
                    <button
                      key={proj.id}
                      type="button"
                      data-testid={`editorial-plate-tab-${idx}`}
                      onClick={() => setActivePlateIdx(idx)}
                      aria-pressed={isSelected}
                      className={`group w-full text-left py-3 px-3 -mx-3 rounded-xl border-b border-[#DDD6C7]/80 transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] ${
                        isSelected
                          ? 'bg-[#FAF8F3]'
                          : 'hover:bg-[#EAE4D7]/55'
                      }`}
                    >
                      <div className="flex items-baseline gap-3.5 min-w-0">
                        <span
                          className={`font-mono-tabular text-xs font-bold shrink-0 transition-colors ${
                            isSelected
                              ? 'text-[#D97D54]'
                              : 'text-[#8C8475] group-hover:text-[#193A3C]'
                          }`}
                        >
                          {sig.index}.
                        </span>
                        <div className="min-w-0">
                          <span
                            className={`block font-display-arch text-sm sm:text-[15px] font-bold truncate transition-colors ${
                              isSelected
                                ? 'text-[#142628]'
                                : 'text-[#394B4C] group-hover:text-[#142628]'
                            }`}
                          >
                            {sig.label}
                          </span>
                          <span className="block text-xs text-[#6D7D7E] truncate mt-0.5">
                            {sig.stack}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`font-mono-tabular text-xs shrink-0 transition-transform duration-200 ${
                          isSelected
                            ? 'text-[#193A3C] font-semibold translate-x-0'
                            : 'text-[#8C8475] group-hover:translate-x-0.5'
                        }`}
                      >
                        {proj.year}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Columns: Signature Sculptural Arch Monolith & Overlapping Live Project Dossier */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-[460px] lg:max-w-none h-[420px] sm:h-[470px] lg:h-full lg:min-h-[475px]">
                {/* Abstract Geometric Offset Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-2 sm:left-4 w-28 h-28 rounded-tl-[84px] rounded-br-[24px] bg-[#173235]"
                />

                {/* Main Sculptural Arch Frame Hosting Interactive Three.js 3D Character */}
                <div className="relative ml-auto w-[89%] sm:w-[87%] h-[84%] rounded-t-[190px] rounded-b-[26px] overflow-hidden border border-[#1E2426] bg-[#040507] shadow-[0_28px_64px_-32px_rgba(10,14,16,0.58)]">
                  <HeroPortraitScene
                    activePlateIdx={activePlateIdx}
                    active={landingMode === 'editorial'}
                  />
                </div>

                {/* Floating Personal Identity Card (Ahmat Setiadi) */}
                <div className="absolute left-0 bottom-0 w-[92%] sm:w-[86%] z-20">
                  <div
                    data-testid="editorial-identity-card"
                    className="rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-3.5 sm:p-4 shadow-[0_22px_48px_-24px_rgba(20,38,40,0.38)]"
                  >
                    <div className="flex items-center gap-3.5">
                      <Link
                        href="/about"
                        className="group relative w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-xl overflow-hidden bg-[#EAE4D7] border border-[#DDD6C7] shrink-0 block"
                      >
                        {!avatarFailed ? (
                          <img
                            src="/assets/aistudio/1_31b1af58.png"
                            alt="Ahmat Setiadi"
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarFailed(true)}
                            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#173235] text-[#E2A27E] font-display-arch font-bold text-lg">
                            AS
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <p className="font-mono-tabular text-[11px] font-medium text-[#D97D54] truncate">
                          S1 INFORMATIKA · PADANG, ID
                        </p>
                        <Link
                          href="/about"
                          className="block font-display-arch text-base sm:text-[17px] font-bold text-[#142628] hover:text-[#D97D54] transition-colors leading-snug truncate mt-0.5"
                        >
                          Ahmat Setiadi
                        </Link>
                        <p className="text-xs text-[#495C5D] truncate mt-0.5">
                          AI, Mobile &amp; Web Developer
                        </p>
                      </div>

                      <Link
                        href="/about"
                        aria-label="Lihat profil lengkap Ahmat Setiadi"
                        className="w-10 h-10 rounded-xl bg-[#193A3C] text-[#FAF8F3] hover:bg-[#D97D54] flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54]"
                      >
                        <ArrowUpRight
                          className="w-4 h-4"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Architectural HRD Fact Strip (Below Split per Editorial Guidelines) */}
          <div className="pt-6 border-t border-[#DDD6C7] grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
            {HRD_FACT_LEDGER.map((item) => (
              <div key={item.label}>
                <span className="block text-xs text-[#6D7D7E] mb-1">
                  {item.label}
                </span>
                <span className="block font-display-arch font-mono-tabular text-sm sm:text-[15px] font-bold text-[#142628]">
                  {item.value}
                </span>
                <span className="block text-xs text-[#495C5D] mt-0.5">
                  {item.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Slim Running Tech Stack Ribbon Acting as Editorial Section Divider */}
        <TechStackMarquee />
      </section>
    );
  });
