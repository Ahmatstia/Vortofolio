'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Music2,
  Workflow,
} from 'lucide-react';
import { ABOUT_SPOTIFY_URL, EXPERIENCES, SKILLS } from '@/data/portfolio';
import { extractSpotifyEmbedUrl } from '@/lib/portfolio-logic';
import { CvModal } from '@/components/modals/CvModal';
import { ProcessModal } from '@/components/modals/ProcessModal';
import { ProfileCredentialsMarquee } from '@/components/home/EditorialManifestoStrip';
import { StudioClosingFolio } from '@/components/home/StudioClosingFolio';
import { SkillItem } from '@/types';
import profileImg from '../../../assets/img/profile.png';

type SkillTierFilter = 'all' | SkillItem['level'];

const SKILL_TIER_TABS: ReadonlyArray<{
  id: SkillTierFilter;
  label: string;
}> = [
  { id: 'all', label: 'Semua' },
  { id: 'expert', label: 'Fokus Utama' },
  { id: 'advanced', label: 'Mahir' },
  { id: 'proficient', label: 'Pendukung' },
];

const TIER_META: Record<
  SkillItem['level'],
  { label: string; toneClass: string; markerClass: string }
> = {
  expert: {
    label: 'Inti',
    toneClass: 'text-[#C86B43]',
    markerClass: 'bg-[#D97D54]',
  },
  advanced: {
    label: 'Mahir',
    toneClass: 'text-[#193A3C]',
    markerClass: 'bg-[#193A3C]',
  },
  proficient: {
    label: 'Pendukung',
    toneClass: 'text-[#6D7D7E]',
    markerClass: 'bg-[#9CA7A8]',
  },
};

export const AboutView: React.FC = () => {
  const router = useRouter();
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [isProcessOpen, setIsProcessOpen] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [activeSkillTier, setActiveSkillTier] =
    useState<SkillTierFilter>('all');

  const spotifyEmbedUrl = extractSpotifyEmbedUrl(ABOUT_SPOTIFY_URL);

  const filteredSkills = useMemo(() => {
    if (activeSkillTier === 'all') return SKILLS;
    return SKILLS.filter((skill) => skill.level === activeSkillTier);
  }, [activeSkillTier]);

  const skillCounts = useMemo(
    () => ({
      all: SKILLS.length,
      expert: SKILLS.filter((s) => s.level === 'expert').length,
      advanced: SKILLS.filter((s) => s.level === 'advanced').length,
      proficient: SKILLS.filter((s) => s.level === 'proficient').length,
    }),
    []
  );

  return (
    <div className="w-full bg-[#F4F1EA] text-[#142628]">
      {/* Band 1: Asymmetric Editorial Biography Spread */}
      <section
        data-testid="about-hero-section"
        aria-label="Biografi Ahmat Setiadi"
        className="relative w-full overflow-hidden"
      >
        {/* Subtle Architectural Line Geometry matching Landing Hero */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full select-none"
        >
          <path
            d="M 1040 -60 C 1040 210, 1200 410, 1520 410"
            stroke="#173235"
            strokeOpacity="0.08"
            strokeWidth="1.2"
          />
          <line
            x1="820"
            y1="820"
            x2="1320"
            y2="-40"
            stroke="#D97D54"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <path
            d="M -60 640 Q 210 560 410 860 L -60 860 Z"
            fill="#EAE4D7"
            fillOpacity="0.52"
          />
        </svg>

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 lg:pt-14 pb-12 sm:pb-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
            {/* Left 7 Cols (Desktop) / Second (Mobile): Editorial Bio Typography & Actions */}
            <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center items-center text-center lg:items-start lg:text-left">
              <p className="text-xs sm:text-[13px] font-semibold text-[#D97D54] mb-3 flex items-center gap-2.5">
                <span
                  className="hidden lg:inline-block w-6 h-px bg-[#D97D54]"
                  aria-hidden="true"
                />
                <span>
                  Biografi <span aria-hidden="true">·</span> Teknik Informatika
                </span>
              </p>

              <h1 className="font-display-arch text-[34px] sm:text-[48px] lg:text-[60px] text-[#142628] font-bold mb-5 lg:mb-6 leading-[1.03] tracking-[-0.03em] text-balance max-w-[15ch] lg:max-w-[16ch]">
                Sosok di Balik{' '}
                <span className="text-[#D97D54]">Sistem &amp; Kode.</span>
              </h1>

              <div className="text-[14.5px] sm:text-[15.5px] lg:text-base text-[#495C5D] max-w-2xl mb-7 lg:mb-8 leading-[1.7] space-y-4">
                <p>
                  Saya Ahmat Setiadi, mahasiswa Teknik Informatika dengan fokus
                  peminatan pada{' '}
                  <strong className="text-[#142628] font-semibold">
                    Sistem Cerdas (Artificial Intelligence)
                  </strong>
                  . Saya membangun aplikasi Web dan Mobile sekaligus
                  mengeksplorasi implementasi model AI untuk pemecahan masalah
                  nyata.
                </p>
                <p>
                  Ketertarikan utama saya berada pada{' '}
                  <strong className="text-[#142628] font-semibold">
                    Deep Learning
                  </strong>
                  , khususnya <em>Computer Vision</em> (klasifikasi citra medis
                  menggunakan CNN) serta arsitektur ANN dan NLP yang
                  diintegrasikan ke antarmuka digital berkinerja tinggi.
                </p>
              </div>

              {/* Single Dominant Deep-Teal CTA + Refined Secondary Action */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 mb-9">
                <button
                  type="button"
                  data-testid="about-cv-btn"
                  onClick={() => setIsCvOpen(true)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#193A3C] text-[#FAF8F3] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer whitespace-nowrap shadow-[0_14px_30px_-14px_rgba(25,58,60,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA]"
                >
                  <Download
                    className="w-4 h-4 text-[#E2A27E]"
                    aria-hidden="true"
                  />
                  <span>Unduh CV</span>
                </button>

                <button
                  type="button"
                  data-testid="about-process-btn"
                  onClick={() => setIsProcessOpen(true)}
                  className="inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-[#142628] hover:text-[#D97D54] transition-colors cursor-pointer whitespace-nowrap group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] rounded-md"
                >
                  <Workflow
                    className="w-4 h-4 text-[#193A3C] group-hover:text-[#D97D54] transition-colors"
                    aria-hidden="true"
                  />
                  <span className="border-b border-[#142628]/35 group-hover:border-[#D97D54] pb-0.5 transition-colors">
                    Lihat Proses Kerja
                  </span>
                </button>
              </div>

              {/* Warm Editorial Spotify Track Module */}
              {spotifyEmbedUrl && (
                <div className="w-full max-w-[440px] pt-6 border-t border-[#DDD6C7]/90 text-left">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#495C5D]">
                      <Music2
                        className="w-3.5 h-3.5 text-[#C86B43]"
                        aria-hidden="true"
                      />
                      <span>Musik Pilihan Saat Ngoding</span>
                    </p>
                    <span className="font-mono-tabular text-[10.5px] uppercase tracking-[0.1em] text-[#6D7D7E]">
                      Spotify Track
                    </span>
                  </div>
                  <div className="w-full rounded-xl overflow-hidden border border-[#D4C7B2] bg-[#FAF8F3] shadow-[0_14px_30px_-20px_rgba(20,38,40,0.35)] h-[80px]">
                    <iframe
                      title="Spotify Track Embed"
                      src={spotifyEmbedUrl}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Cols (Desktop) / First (Mobile): Signature Deep-Teal & Brushed Copper Arch Gallery Frame */}
            <div className="order-1 lg:order-2 lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div
                data-testid="about-portrait-frame"
                className="relative w-full max-w-[336px] sm:max-w-[410px] lg:max-w-[448px] pb-9 sm:pb-10"
              >
                {/* Warm Sunset Terracotta-Teal Ambient Halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2 w-[92%] aspect-square rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(217,125,84,0.20)_0%,rgba(25,58,60,0.09)_48%,transparent_72%)]"
                />

                {/* Subtle Architectural Crown Diamond Crest */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
                >
                  <span className="w-6 h-px bg-gradient-to-r from-transparent to-[#D97D54]/80" />
                  <span className="w-3.5 h-3.5 rotate-45 bg-[#173235] border-[1.5px] border-[#F2C7A3] shadow-sm flex items-center justify-center">
                    <span className="w-1 h-1 bg-[#E5A97C]" />
                  </span>
                  <span className="w-6 h-px bg-gradient-to-l from-transparent to-[#D97D54]/80" />
                </div>

                {/* Sculpted Deep-Teal Monolith Arch Casing (Zero Duplicate Hatched Arch) */}
                <div className="relative mx-auto w-[92%] sm:w-[90%] p-[9px] sm:p-[11px] rounded-t-[210px] rounded-b-[30px] bg-gradient-to-b from-[#20484C] via-[#132E30] to-[#0B1C1E] border border-[#326064]/75 shadow-[0_34px_72px_-24px_rgba(12,28,30,0.58),0_0_0_1px_rgba(229,169,124,0.20),inset_0_1px_0_rgba(243,201,164,0.48)]">
                  {/* Corner Brass Diamond Rivets */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 w-1.5 h-1.5 rotate-45 bg-[#F2C7A3]/80 z-10"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 w-1.5 h-1.5 rotate-45 bg-[#F2C7A3]/80 z-10"
                  />

                  {/* Brushed Copper-Gold Metallic Pinstripe Ring */}
                  <div className="w-full p-[2px] rounded-t-[200px] rounded-b-[20px] bg-[linear-gradient(155deg,#FFF0DF_0%,#E5A97C_24%,#D97D54_52%,#76432B_80%,#E5A97C_100%)]">
                    {/* Inner Recessed Studio Window */}
                    <div className="relative w-full aspect-[4/4.55] rounded-t-[198px] rounded-b-[18px] overflow-hidden bg-[#FDFCFA]">
                      {!portraitFailed ? (
                        <img
                          src={profileImg.src}
                          alt="Potret Ahmat Setiadi"
                          loading="eager"
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitFailed(true)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#173235] text-[#E5A97C] font-display-arch text-5xl font-bold">
                          AS
                        </div>
                      )}

                      {/* Etched Inner Gallery Vitrine Hairline */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2.5 rounded-t-[188px] rounded-b-[12px] border border-[#D97D54]/25"
                      >
                        <span className="absolute left-0 top-[50%] -translate-y-1/2 w-2 h-px bg-[#D97D54]/55" />
                        <span className="absolute right-0 top-[50%] -translate-y-1/2 w-2 h-px bg-[#D97D54]/55" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Integrated Warm-Ivory Museum Pedestal Plaque */}
                <div className="absolute inset-x-0 bottom-0 z-20">
                  <div className="relative overflow-hidden rounded-2xl bg-[#FAF8F3]/98 backdrop-blur-md border border-[#D4C7B2] px-4 py-3.5 shadow-[0_24px_48px_-20px_rgba(12,28,30,0.42),0_0_0_1px_rgba(255,255,255,0.72)_inset]">
                    {/* Copper Top Molding & Centered Diamond Keystone */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D97D54] to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[1px] left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#173235] border border-[#E5A97C]"
                    />

                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono-tabular text-[11px] font-medium text-[#C86B43] truncate">
                          S1 Informatika · Padang, ID
                        </p>
                        <p className="font-display-arch text-base sm:text-[18px] font-bold text-[#142628] leading-snug truncate mt-0.5">
                          Ahmat Setiadi
                        </p>
                        <p className="text-xs text-[#495C5D] truncate">
                          Sistem Cerdas (AI), Mobile &amp; Web
                        </p>
                      </div>

                      <Link
                        href="/projects"
                        aria-label="Jelajahi daftar karya Ahmat Setiadi"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D4043] to-[#112A2C] text-[#FAF8F3] border border-[#E5A97C]/35 hover:from-[#D97D54] hover:to-[#C0663F] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200 shrink-0 shadow-[0_10px_20px_-10px_rgba(20,44,46,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54]"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Signature Right-Scrolling Credentials Ribbon (Cohesive Transition) */}
      <ProfileCredentialsMarquee />

      {/* Band 3: Open Architectural Experience Ledger & Interactive Skills Index */}
      <section
        aria-label="Pengalaman, Pendidikan, dan Keahlian Teknis"
        className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 sm:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left 7 Cols: Open Editorial Hairline Timeline (Zero Boxed Cards) */}
          <div className="lg:col-span-7">
            <div className="mb-8 sm:mb-10">
              <p className="font-mono-tabular text-xs font-semibold text-[#C86B43] mb-2">
                01 · Rekam Jejak
              </p>
              <h2 className="font-display-arch text-3xl sm:text-4xl font-bold text-[#142628] tracking-[-0.02em]">
                Pengalaman &amp; Pendidikan
              </h2>
            </div>

            <div className="border-t border-[#D4C7B2] divide-y divide-[#DDD6C7]">
              {EXPERIENCES.map((exp, idx) => (
                <article
                  key={exp.id}
                  className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start transition-colors"
                >
                  <div className="sm:col-span-4 flex items-center sm:flex-col sm:items-start gap-2.5 sm:gap-1 pt-0.5">
                    <span className="font-mono-tabular text-xs font-semibold text-[#C86B43]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6D7D7E]">
                      {exp.period}
                    </span>
                  </div>

                  <div className="sm:col-span-8">
                    <h3 className="font-display-arch text-xl sm:text-[23px] font-bold text-[#142628] leading-snug mb-2">
                      {exp.role}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[#495C5D] leading-[1.68]">
                      {exp.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Quiet Architectural Bridge to Process Modal */}
            <div className="mt-8 pt-6 border-t border-[#D4C7B2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#495C5D]">
                Ingin melihat bagaimana saya mengeksekusi proyek dari riset
                hingga implementasi?
              </p>
              <button
                type="button"
                onClick={() => setIsProcessOpen(true)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#193A3C] hover:text-[#D97D54] transition-colors cursor-pointer whitespace-nowrap group self-start sm:self-auto"
              >
                <span className="border-b border-[#193A3C]/35 group-hover:border-[#D97D54] pb-0.5 transition-colors">
                  Lihat 4 Tahap Kerja
                </span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Architectural Skill Matrix (Zero Pastel Sub-Cards) */}
          <div className="lg:col-span-5">
            <div className="mb-6 sm:mb-8">
              <p className="font-mono-tabular text-xs font-semibold text-[#C86B43] mb-2">
                02 · Kapabilitas Teknis
              </p>
              <h2 className="font-display-arch text-3xl sm:text-4xl font-bold text-[#142628] tracking-[-0.02em]">
                Keahlian Teknis
              </h2>
            </div>

            {/* Interactive Segmented Tier Switcher matching Header Aesthetic */}
            <div
              role="tablist"
              aria-label="Filter tingkat keahlian teknis"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAE3D5] border border-[#D4C7B2] mb-5"
            >
              {SKILL_TIER_TABS.map((tab) => {
                const isActive = activeSkillTier === tab.id;
                const count = skillCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSkillTier(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#173235] text-[#FAF8F3] shadow-xs'
                        : 'text-[#495C5D] hover:text-[#142628]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono-tabular text-[10.5px] ${
                        isActive ? 'text-[#E5A97C]' : 'text-[#6D7D7E]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Single Clean Warm-Ivory Folio Plate with Hairline Rows */}
            <div
              data-testid="about-skills-list"
              className="rounded-2xl bg-[#FAF8F3] border border-[#D4C7B2] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-3 bg-[#EAE3D5]/55 border-b border-[#DDD6C7] flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-[0.1em] text-[#6D7D7E]">
                <span>Teknologi &amp; Bidang</span>
                <span>Kategori · Tingkat</span>
              </div>

              <ul className="divide-y divide-[#E5DEC9]">
                {filteredSkills.map((skill) => {
                  const meta = TIER_META[skill.level];
                  return (
                    <li
                      key={skill.name}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F4F1EA]/80 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rotate-45 shrink-0 ${meta.markerClass}`}
                        />
                        <span className="text-sm font-semibold text-[#142628] truncate">
                          {skill.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-right">
                        <span className="text-xs text-[#6D7D7E] hidden sm:inline">
                          {skill.category}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[#D4C7B2] hidden sm:inline"
                        >
                          ·
                        </span>
                        <span
                          className={`font-mono-tabular text-[11px] font-semibold ${meta.toneClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Cohesive Deep-Teal Closing Band & Quiet Linen Footer */}
      <StudioClosingFolio onOpenCv={() => setIsCvOpen(true)} />

      <CvModal
        isOpen={isCvOpen}
        onClose={() => setIsCvOpen(false)}
        onContactClick={() => router.push('/contact')}
      />
      <ProcessModal
        isOpen={isProcessOpen}
        onClose={() => setIsProcessOpen(false)}
      />
    </div>
  );
};