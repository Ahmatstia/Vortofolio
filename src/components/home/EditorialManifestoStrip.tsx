'use client';

import React from 'react';
import { ArrowDownRight, Download } from 'lucide-react';

interface EditorialManifestoStripProps {
  onOpenCv: () => void;
}

const TECH_STACK_TICKER = [
  'Python',
  'TensorFlow & Keras',
  'OpenCV',
  'CNN & Deep Learning',
  'Flutter & Dart',
  'Drift SQLite',
  'React Native & Expo',
  'Firebase Firestore',
  'Next.js & React',
  'TypeScript',
  'Tailwind CSS',
  'BeautifulSoup & Selenium',
  'Git & GitHub',
];

export const EditorialManifestoStrip: React.FC<EditorialManifestoStripProps> = ({
  onOpenCv,
}) => {
  return (
    <section
      aria-label="Ringkasan Profil dan Tech Stack"
      className="w-full"
    >
      {/* Clean Architectural Editorial Pitch */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-16 sm:pt-22 pb-14 sm:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 7 Cols: Eyebrow + Primary Headline */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#6D7D7E] mb-4 flex items-center gap-2.5">
              <span
                className="inline-block w-6 h-px bg-[#D97D54]"
                aria-hidden="true"
              />
              <span>S1 Teknik Informatika · Sistem Cerdas (AI) · Padang</span>
            </p>

            <h2 className="font-display-arch text-3xl sm:text-5xl lg:text-[52px] font-bold text-[#142628] leading-[1.06] max-w-2xl">
              Siap membangun aplikasi produksi dan solusi berbasis AI.
            </h2>
          </div>

          {/* Right 5 Cols: Crisp Summary, Primary CTAs & Availability */}
          <div className="lg:col-span-5 lg:pt-7 flex flex-col">
            <p className="text-sm sm:text-base text-[#495C5D] leading-relaxed mb-7">
              Saya Ahmat Setiadi — menggabungkan latar belakang riset Sistem
              Cerdas dengan pengalaman langsung membangun aplikasi Mobile dan Web
              dari nol hingga siap digunakan.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-7">
              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download
                  className="w-4 h-4 text-[#E2A27E]"
                  aria-hidden="true"
                />
                <span>Lihat &amp; Unduh CV</span>
              </button>

              <a
                href="#karya-pilihan"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#C9C0AE] bg-[#FAF8F3] text-[#142628] text-sm font-semibold hover:border-[#193A3C] hover:bg-white transition-colors whitespace-nowrap"
              >
                <span>Lihat Bukti Proyek</span>
                <ArrowDownRight
                  className="w-4 h-4 text-[#193A3C]"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="pt-5 border-t border-[#DDD6C7] grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-[#6D7D7E] mb-0.5">Ketersediaan</span>
                <span className="font-semibold text-[#142628]">
                  Magang · Full-Time · Proyek Klien
                </span>
              </div>
              <div>
                <span className="block text-[#6D7D7E] mb-0.5">
                  Lokasi &amp; Sistem Kerja
                </span>
                <span className="font-semibold text-[#142628]">
                  Padang · Siap Remote / Onsite
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Running Tech Stack Ticker Banner */}
      <div
        data-testid="tech-stack-marquee"
        aria-label="Kumpulan Tech Stack"
        className="broadcast-ticker-wrap relative w-full bg-[#173235] border-y border-[#1E4044] py-3.5 overflow-hidden select-none"
      >
        {/* Subtle edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#173235] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#173235] to-transparent"
        />

        <div className="animate-broadcast-marquee">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 shrink-0"
            >
              {TECH_STACK_TICKER.map((tech) => (
                <span
                  key={`${dup}-${tech}`}
                  className="inline-flex items-center gap-6 sm:gap-8 whitespace-nowrap"
                >
                  <span className="font-mono-tabular text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F1EA]">
                    {tech}
                  </span>
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#D97D54] shrink-0"
                    aria-hidden="true"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
