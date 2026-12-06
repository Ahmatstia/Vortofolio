'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Workflow } from 'lucide-react';
import { ABOUT_SPOTIFY_URL, EXPERIENCES, SKILLS } from '@/data/portfolio';
import { extractSpotifyEmbedUrl } from '@/lib/portfolio-logic';
import { CvModal } from '@/components/modals/CvModal';
import { ProcessModal } from '@/components/modals/ProcessModal';
import profileImg from '../../../assets/img/profile.png';

export const AboutView: React.FC = () => {
  const router = useRouter();
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [isProcessOpen, setIsProcessOpen] = useState(false);

  const spotifyEmbedUrl = extractSpotifyEmbedUrl(ABOUT_SPOTIFY_URL);
  const expertSkills = SKILLS.filter((s) => s.level === 'expert');
  const advancedSkills = SKILLS.filter((s) => s.level === 'advanced');
  const proficientSkills = SKILLS.filter((s) => s.level === 'proficient');

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-28">
      {/* Hero Biography Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-20 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#2563EB] mb-3">
            Biografi <span aria-hidden="true">·</span> Teknik Informatika
          </p>

          <h1 className="font-serif-display text-4xl sm:text-6xl text-[#0F172A] font-bold mb-6 leading-[1.06] tracking-tight">
            Sosok di Balik{' '}
            <span className="italic font-normal text-[#2563EB]">Sistem &amp; Kode</span>
          </h1>

          <div className="text-sm sm:text-base text-[#475569] max-w-2xl mb-8 leading-relaxed space-y-4">
            <p>
              Saya Ahmat Setiadi, mahasiswa Teknik Informatika dengan fokus peminatan pada{' '}
              <strong className="text-[#0F172A] font-semibold">
                Sistem Cerdas (Artificial Intelligence)
              </strong>
              . Saya membangun aplikasi Web dan Mobile sekaligus mengeksplorasi implementasi model AI untuk pemecahan masalah nyata.
            </p>
            <p>
              Ketertarikan utama saya berada pada{' '}
              <strong className="text-[#0F172A] font-semibold">Deep Learning</strong>, khususnya{' '}
              <em>Computer Vision</em> (klasifikasi citra medis menggunakan CNN) serta arsitektur ANN dan NLP yang diintegrasikan ke antarmuka digital berkinerja tinggi.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 mb-10">
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(37,99,235,0.5)]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Unduh CV
            </button>
            <button
              type="button"
              onClick={() => setIsProcessOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] text-sm font-semibold hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Workflow className="w-4 h-4" aria-hidden="true" />
              Lihat Proses Kerja
            </button>
          </div>

          {spotifyEmbedUrl && (
            <div className="w-full max-w-[420px]">
              <p className="text-xs font-semibold text-[#64748B] mb-2.5">
                Musik Pilihan Saat Ngoding
              </p>
              <div className="w-full rounded-xl overflow-hidden border border-[#E2E8F4] bg-white shadow-xs h-[80px]">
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

        {/* Portrait Column with crisp vibrant framing */}
        <div className="lg:col-span-5">
          <div className="relative w-full h-full min-h-[380px] aspect-[4/5] rounded-3xl overflow-hidden border border-[#DCE4F5] bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] shadow-[0_22px_50px_-20px_rgba(37,99,235,0.28)]">
            <img
              src={profileImg.src}
              alt="Potret Ahmat Setiadi"
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
                Ahmat Setiadi
              </p>
              <p className="text-xs text-[#BAE6FD] mt-0.5 font-medium">
                Teknik Informatika · Sistem Cerdas / AI
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Experience & Skills Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pt-14 border-t border-[#DCE4F5]">
        {/* Experience Timeline */}
        <div className="lg:col-span-7">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#0F172A] mb-8">
            Pengalaman &amp; Pendidikan
          </h2>

          <div className="space-y-4">
            {EXPERIENCES.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-2xl bg-white border border-[#E2E8F4] p-6 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <div className="sm:col-span-3 text-xs font-mono-tabular font-semibold text-[#2563EB] pt-1">
                  {String(idx + 1).padStart(2, '0')} · {exp.period}
                </div>
                <div className="sm:col-span-9">
                  <h3 className="font-serif-display text-2xl font-bold text-[#0F172A] mb-2">
                    {exp.role}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Matrix — vibrant structured mastery tiers */}
        <div className="lg:col-span-5">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#0F172A] mb-8">
            Keahlian Teknis
          </h2>

          <div className="rounded-2xl bg-white border border-[#E2E8F4] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-[#2563EB]">Fokus Utama</h3>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#2563EB]">
                  {expertSkills.length} Inti
                </span>
              </div>
              <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
                {expertSkills.map((s) => s.name).join(' · ')}
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF7ED] border border-[#FFEDD5] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-[#EA580C]">Mahir</h3>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#EA580C]">
                  {advancedSkills.length} Teknologi
                </span>
              </div>
              <p className="text-sm font-medium text-[#334155] leading-relaxed">
                {advancedSkills.map((s) => s.name).join(' · ')}
              </p>
            </div>

            <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-[#0D9488]">
                  Alur Kerja &amp; Eksplorasi
                </h3>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#0D9488]">
                  {proficientSkills.length} Pendukung
                </span>
              </div>
              <p className="text-sm font-medium text-[#334155] leading-relaxed">
                {proficientSkills.map((s) => s.name).join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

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