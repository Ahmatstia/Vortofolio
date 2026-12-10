'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
} from 'lucide-react';
import { Project } from '@/types';
import { HomeLandingMode } from '@/components/ui/LandingModeToggle';
import { TechStackMarquee } from '@/components/home/EditorialManifestoStrip';
import { HeroPortraitScene } from '@/components/three/HeroPortraitScene';

interface EditorialLandingHeroProps {
  projects?: Project[];
  landingMode: HomeLandingMode;
  onOpenCv: () => void;
}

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
    landingMode,
    onOpenCv,
  }) {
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

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-5 sm:pt-8 lg:pt-10 pb-8 sm:pb-10">
          {/* Main Asymmetric 12-Column Sculptural Exhibition Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-11 items-center pb-7 sm:pb-9 lg:pb-10">
            {/* Left 7 Columns (Desktop) / Second (Mobile): Monumental Typography & Recruiter Value Prop */}
            <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center items-center text-center lg:items-start lg:text-left">
              <p className="text-xs sm:text-[13px] font-semibold text-[#D97D54] mb-2.5 lg:mb-3.5">
                Rekayasa Mobile, Web &amp; Computer Vision
              </p>

              <h1 className="font-display-arch text-[32px] sm:text-[46px] lg:text-[60px] font-bold text-[#142628] leading-[1.04] lg:leading-[1.01] tracking-[-0.03em] text-balance max-w-[16ch] lg:max-w-[17ch] mb-4 lg:mb-5">
                Membangun produk digital yang{' '}
                <span className="text-[#D97D54]">cerdas</span> dan siap pakai.
              </h1>

              <p className="text-[14.5px] sm:text-[15.5px] lg:text-base text-[#495C5D] leading-[1.65] max-w-[36ch] sm:max-w-xl mb-6 lg:mb-8">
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
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 lg:gap-x-6 gap-y-3">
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

            {/* Right 5 Columns (Desktop) / First (Mobile): Signature Atelier Astrolabe & Crown-Arch Sculptural Frame */}
            <div className="order-1 lg:order-2 lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div
                data-testid="editorial-portrait-frame"
                className="relative w-full max-w-[354px] sm:max-w-[438px] lg:max-w-[488px] h-[412px] sm:h-[498px] lg:h-[544px] flex items-center justify-center"
              >
                {/* Layer 0: Warm Sunset Terracotta-Teal Ambient Halo Behind the Reliquary */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2 w-[92%] aspect-square rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(217,125,84,0.22)_0%,rgba(25,58,60,0.10)_46%,transparent_72%)]"
                />

                {/* Layer 1: Slowly Rotating Precision Celestial Astrolabe / Optical Calibration Ring */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[8px] sm:top-[10px] left-1/2 -translate-x-1/2 w-[92%] sm:w-[91%] aspect-square flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 460 460"
                    fill="none"
                    className="w-full h-full animate-[spin_64s_linear_infinite] motion-reduce:animate-none select-none"
                  >
                    {/* Outer fine brushed-copper orbital ring */}
                    <circle
                      cx="230"
                      cy="230"
                      r="218"
                      stroke="#D97D54"
                      strokeOpacity="0.34"
                      strokeWidth="1"
                      strokeDasharray="3 7"
                    />
                    {/* Mid architectural teal hairline */}
                    <circle
                      cx="230"
                      cy="230"
                      r="204"
                      stroke="#173235"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                    />
                    {/* Calibrated optical arc segments (4 quadrants) */}
                    <path
                      d="M 230 18 A 212 212 0 0 1 380 80"
                      stroke="#D97D54"
                      strokeOpacity="0.65"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 442 230 A 212 212 0 0 1 380 380"
                      stroke="#173235"
                      strokeOpacity="0.38"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 230 442 A 212 212 0 0 1 80 380"
                      stroke="#D97D54"
                      strokeOpacity="0.5"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 18 230 A 212 212 0 0 1 80 80"
                      stroke="#173235"
                      strokeOpacity="0.38"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    {/* 4 Cardinal Celestial Star-Diamonds */}
                    <path
                      d="M 230 4 L 233 11 L 240 14 L 233 17 L 230 24 L 227 17 L 220 14 L 227 11 Z"
                      fill="#D97D54"
                      fillOpacity="0.88"
                    />
                    <path
                      d="M 446 220 L 449 227 L 456 230 L 449 233 L 446 240 L 443 233 L 436 230 L 443 227 Z"
                      fill="#173235"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M 230 436 L 233 443 L 240 446 L 233 449 L 230 456 L 227 449 L 220 446 L 227 443 Z"
                      fill="#D97D54"
                      fillOpacity="0.7"
                    />
                    <path
                      d="M 14 220 L 17 227 L 24 230 L 17 233 L 14 240 L 11 233 L 4 230 L 11 227 Z"
                      fill="#173235"
                      fillOpacity="0.55"
                    />
                    {/* Intercardinal diagonal precision ticks */}
                    <line x1="76" y1="76" x2="88" y2="88" stroke="#D97D54" strokeOpacity="0.7" strokeWidth="1.4" />
                    <line x1="384" y1="76" x2="372" y2="88" stroke="#D97D54" strokeOpacity="0.7" strokeWidth="1.4" />
                    <line x1="76" y1="384" x2="88" y2="372" stroke="#173235" strokeOpacity="0.45" strokeWidth="1.4" />
                    <line x1="384" y1="384" x2="372" y2="372" stroke="#173235" strokeOpacity="0.45" strokeWidth="1.4" />
                  </svg>
                </div>

                {/* Layer 2: Sculpted Signature Arch Monolith with Modernist Minang-Inspired Copper Crown Crest */}
                <div className="relative mx-auto -mt-6 sm:-mt-8 lg:-mt-9 w-[83%] sm:w-[81%] h-[80%]">
                  {/* Bespoke Sculpted Deep-Teal & Brushed Copper-Gold Crown Crest (Modernist Minang Pediment) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 58"
                    fill="none"
                    className="pointer-events-none absolute -top-[18px] sm:-top-[21px] lg:-top-[23px] left-1/2 -translate-x-1/2 w-[156px] sm:w-[184px] lg:w-[198px] h-auto z-30 drop-shadow-[0_8px_16px_rgba(12,28,30,0.34)] select-none"
                  >
                    {/* Solid sculpted deep-teal pediment cushion hugging the convex arch curve */}
                    <path
                      d="M 22 48 C 44 43, 66 35, 86 22 C 95 16, 103 10, 110 5 C 117 10, 125 16, 134 22 C 154 35, 176 43, 198 48 C 170 36, 141 31, 110 31 C 79 31, 50 36, 22 48 Z"
                      fill="url(#crown-teal)"
                      stroke="url(#crown-gold)"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {/* Swept modernist gonjong horn accents rising softly along the shoulders */}
                    <path
                      d="M 26 46 C 20 42, 16 37, 14 33 C 28 36, 48 34, 68 25"
                      stroke="url(#crown-gold)"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 194 46 C 200 42, 204 37, 206 33 C 192 36, 172 34, 152 25"
                      stroke="url(#crown-gold)"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Inner engraved highlight ridge */}
                    <path
                      d="M 52 40 C 74 35, 92 27, 110 14 C 128 27, 146 35, 168 40"
                      stroke="#F3C9A4"
                      strokeOpacity="0.48"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                    {/* Central faceted copper-gold diamond medallion */}
                    <path
                      d="M 110 9 L 119 20 L 110 31 L 101 20 Z"
                      fill="#0E2426"
                      stroke="url(#crown-gold)"
                      strokeWidth="2"
                    />
                    <path
                      d="M 110 14.5 L 114.2 20 L 110 25.5 L 105.8 20 Z"
                      fill="url(#crown-jewel)"
                    />
                    {/* Flanking micro copper filigree dots */}
                    <circle cx="84" cy="30" r="2" fill="#F3C9A4" />
                    <circle cx="136" cy="30" r="2" fill="#F3C9A4" />
                    <defs>
                      <linearGradient id="crown-teal" x1="110" y1="5" x2="110" y2="48" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#234F54" />
                        <stop offset="100%" stopColor="#0F2628" />
                      </linearGradient>
                      <linearGradient id="crown-gold" x1="14" y1="5" x2="206" y2="48" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#B86B46" />
                        <stop offset="32%" stopColor="#F3C9A4" />
                        <stop offset="50%" stopColor="#FFF2E4" />
                        <stop offset="68%" stopColor="#D97D54" />
                        <stop offset="100%" stopColor="#9B5636" />
                      </linearGradient>
                      <linearGradient id="crown-jewel" x1="106" y1="14" x2="114" y2="26" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFF5EA" />
                        <stop offset="55%" stopColor="#F2C7A3" />
                        <stop offset="100%" stopColor="#C86D44" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Sculpted Brushed-Copper Side Shoulder Clasps (Watch-Case Architectural Lugs) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[45%] -left-[7px] z-20 flex flex-col items-center gap-1"
                  >
                    <span className="w-[10px] h-7 rounded-l-md bg-gradient-to-b from-[#F2C7A3] via-[#D97D54] to-[#8C4D30] border border-[#142E30]/60 shadow-md" />
                    <span className="w-[6px] h-2 rounded-l-sm bg-[#193A3C] border border-[#E5A97C]/50" />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[45%] -right-[7px] z-20 flex flex-col items-center gap-1"
                  >
                    <span className="w-[10px] h-7 rounded-r-md bg-gradient-to-b from-[#F2C7A3] via-[#D97D54] to-[#8C4D30] border border-[#142E30]/60 shadow-md" />
                    <span className="w-[6px] h-2 rounded-r-sm bg-[#193A3C] border border-[#E5A97C]/50" />
                  </div>

                  {/* Main Sculpted Deep-Teal Monolith Casing */}
                  <div className="relative w-full h-full p-[10px] sm:p-[12px] rounded-t-[220px] rounded-b-[34px] bg-gradient-to-b from-[#20484C] via-[#132E30] to-[#09181A] border border-[#326064]/80 shadow-[0_38px_80px_-24px_rgba(12,28,30,0.72),0_0_0_1px_rgba(229,169,124,0.22),inset_0_1px_0_rgba(243,201,164,0.55),inset_0_-1px_0_rgba(0,0,0,0.65)]">
                    {/* Engraved Sunburst Radial Ticks Along Arch Shoulder */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 400 220"
                      fill="none"
                      className="pointer-events-none absolute inset-x-0 top-0 w-full h-auto select-none z-10"
                    >
                      <path
                        d="M 20 202 A 180 180 0 0 1 380 202"
                        stroke="#F2C7A3"
                        strokeOpacity="0.34"
                        strokeWidth="1.1"
                        strokeDasharray="2 9"
                      />
                      <path
                        d="M 48 198 A 152 152 0 0 1 352 198"
                        stroke="#E5A97C"
                        strokeOpacity="0.16"
                        strokeWidth="0.8"
                      />
                    </svg>

                    {/* Lower Frame Brass Corner Diamond Studs */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-3 w-1.5 h-1.5 rotate-45 bg-[#F2C7A3]/85 z-10 shadow-[0_0_6px_rgba(242,199,163,0.65)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 right-3 w-1.5 h-1.5 rotate-45 bg-[#F2C7A3]/85 z-10 shadow-[0_0_6px_rgba(242,199,163,0.65)]"
                    />

                    {/* Step 1: Luminous Multi-Stop Brushed Copper-Gold Metallic Ring (220 - 12 = 208) */}
                    <div className="w-full h-full p-[2.5px] rounded-t-[208px] rounded-b-[22px] bg-[linear-gradient(155deg,#FFF0DF_0%,#E5A97C_22%,#D97D54_50%,#6E3E28_78%,#E5A97C_100%)] shadow-[0_0_28px_-6px_rgba(217,125,84,0.55)]">
                      {/* Step 2: Recessed Obsidian-Teal Optical Bevel Channel (208 - 2.5 = 205.5) */}
                      <div className="w-full h-full p-[5px] rounded-t-[205.5px] rounded-b-[19.5px] bg-gradient-to-b from-[#0D1E20] via-[#081214] to-[#050A0C]">
                        {/* Step 3: Pure-Black Velvet 3D Portrait Alcove (205.5 - 5 = 200.5) */}
                        <div className="relative w-full h-full rounded-t-[200.5px] rounded-b-[14.5px] overflow-hidden bg-[#040507] ring-1 ring-inset ring-[#F2C7A3]/22">
                          <HeroPortraitScene
                            activePlateIdx={0}
                            active={landingMode === 'editorial'}
                          />

                          {/* Step 4: Etched Inner Gallery Vitrine Arch + Optical Viewfinder Calibration Ticks */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-2.5 rounded-t-[190px] rounded-b-[9px] border border-[#E5A97C]/22 z-[6]"
                          >
                            {/* Subtle optical horizon notches at 9 o'clock & 3 o'clock (nod to Computer Vision) */}
                            <span className="absolute left-0 top-[52%] -translate-y-1/2 w-2.5 h-px bg-[#E5A97C]/55" />
                            <span className="absolute right-0 top-[52%] -translate-y-1/2 w-2.5 h-px bg-[#E5A97C]/55" />
                            {/* Subtle crown vertical sight tick at 12 o'clock */}
                            <span className="absolute top-0 left-1/2 -translate-x-1/2 h-2.5 w-px bg-[#F2C7A3]/60" />
                          </div>

                          {/* Subtle lower velvet vignette so torso melts cleanly behind the docked pedestal */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040507]/92 via-[#040507]/35 to-transparent z-[5]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Layer 3: Integrated Architectural Museum Pedestal Plinth (Ahmat Setiadi) */}
                <div className="absolute inset-x-0 sm:inset-x-2 bottom-0 z-20">
                  <div
                    data-testid="editorial-identity-card"
                    className="relative overflow-hidden rounded-2xl bg-[#FAF8F3]/98 backdrop-blur-md border border-[#D4C7B2] p-2.5 sm:p-3.5 lg:p-4 shadow-[0_28px_56px_-22px_rgba(12,28,30,0.48),0_0_0_1px_rgba(255,255,255,0.75)_inset]"
                  >
                    {/* Brushed Copper-Gold Double Top Molding Line + Centered Vertical-Axis Keystone */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-5 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D97D54] to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-14 top-[4px] h-px bg-gradient-to-r from-transparent via-[#173235]/20 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[1px] left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#173235] border border-[#E5A97C]"
                    />
                    {/* Miniature Corner Brass Rivets Matching Frame */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 left-2 w-1 h-1 rotate-45 bg-[#D97D54]/65"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 right-2 w-1 h-1 rotate-45 bg-[#D97D54]/65"
                    />

                    <div className="flex items-center gap-2.5 sm:gap-3.5">
                      <Link
                        href="/about"
                        className="group relative w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] lg:w-[72px] lg:h-[72px] rounded-xl overflow-hidden bg-[#EAE4D7] border border-[#D97D54]/55 ring-2 ring-[#173235]/12 shrink-0 block shadow-sm"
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
                        <p className="font-mono-tabular text-[11px] font-medium text-[#C86B43] truncate">
                          S1 Informatika · Padang, ID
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
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D4043] to-[#112A2C] text-[#FAF8F3] border border-[#E5A97C]/35 hover:from-[#D97D54] hover:to-[#C0663F] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200 shrink-0 shadow-[0_10px_20px_-10px_rgba(20,44,46,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54]"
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
