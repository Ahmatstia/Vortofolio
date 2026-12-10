'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Download } from 'lucide-react';

interface StudioClosingFolioProps {
  onOpenCv: () => void;
}

const CONTACT_EMAIL = 'ahmatstay07@gmail.com';

export const StudioClosingFolio: React.FC<StudioClosingFolioProps> = React.memo(
  function StudioClosingFolio({ onOpenCv }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="w-full bg-[#F4F1EA] text-[#142628]">
      {/* Deep Forest Teal HRD & Client Closing Band */}
      <div className="w-full bg-[#173235] text-[#F4F1EA]">
        <div
          data-testid="hrd-closing-band"
          className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E2A27E] mb-3">
              Terbuka untuk Rekrutmen &amp; Kolaborasi Klien
            </p>
            <h2 className="font-display-arch text-3xl sm:text-5xl font-bold text-[#F4F1EA] leading-[1.08] mb-4">
              Siap bergabung di tim Anda atau membangun proyek berikutnya.
            </h2>
            <p className="text-sm sm:text-base text-[#C4D3D4] leading-relaxed">
              Hubungi langsung untuk wawancara magang/full-time, diskusi pengembangan aplikasi Mobile &amp; Web, atau kolaborasi riset AI.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-4 shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D97D54] text-[#142628] text-sm font-bold hover:bg-[#E2A27E] transition-colors whitespace-nowrap"
              >
                <span>Hubungi Saya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#F4F1EA]/25 bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#214B4D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#E2A27E]" aria-hidden="true" />
                <span>Unduh CV</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#B8C9CA]">
              <span className="font-mono-tabular text-[#F4F1EA]">
                {CONTACT_EMAIL}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#F4F1EA]/20 text-[#E7D8BE] hover:border-[#E2A27E] hover:text-[#F4F1EA] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#A8C2B4]" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Linen Footer */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-7 pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6D7D7E]">
        <p>© 2026 Ahmat Setiadi · Padang, Indonesia</p>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="https://github.com/Ahmatstia"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#193A3C] font-medium transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/ahmat-setiadi-877b04262/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#193A3C] font-medium transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="https://www.instagram.com/lexanova.official?igsh=djNnaXpyZTYzMWZz"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#193A3C] font-medium transition-colors"
          >
            Instagram
          </a>
          <a
            href="https://www.tiktok.com/@lexanova_?is_from_webapp=1&sender_device=pc"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#193A3C] font-medium transition-colors"
          >
            TikTok
          </a>
        </div>
      </div>
    </footer>
  );
});
