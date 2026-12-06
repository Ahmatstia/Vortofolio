'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, CheckCircle2 } from 'lucide-react';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContactClick: () => void;
}

export const CvModal: React.FC<CvModalProps> = ({
  isOpen,
  onClose,
  onContactClick,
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

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#102224]/65"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F3] w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-2xl p-6 sm:p-8 border border-[#DDD6C7] shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Curriculum Vitae"
          className="absolute top-5 right-5 w-10 h-10 rounded-xl bg-[#F4F1EA] border border-[#DDD6C7] hover:border-[#193A3C] transition-colors flex items-center justify-center text-[#142628] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#DDD6C7] pb-6 mb-6 pr-12">
          <p className="text-xs font-semibold text-[#D97D54] mb-1">
            Curriculum Vitae
          </p>
          <h2
            id="cv-modal-title"
            className="font-display-arch text-3xl sm:text-4xl font-bold text-[#142628]"
          >
            Ahmat Setiadi
          </h2>
          <p className="text-sm text-[#6D7D7E] mt-1">
            Mahasiswa Teknik Informatika · Peminatan Sistem Cerdas / AI
          </p>
        </div>

        <div className="mb-6">
          <h3 className="text-xs font-semibold text-[#193A3C] mb-2">
            Ringkasan Profil
          </h3>
          <p className="text-sm text-[#495C5D] leading-relaxed">
            Mahasiswa Teknik Informatika yang berfokus pada peminatan Sistem Cerdas (Artificial Intelligence). Berpengalaman membangun aplikasi Web dan Mobile serta menerapkan model Deep Learning dan Computer Vision ke dalam produk digital nyata.
          </p>
        </div>

        <div className="mb-6">
          <h3 className="text-xs font-semibold text-[#193A3C] mb-3">
            Fokus &amp; Pencapaian Utama
          </h3>
          <ul className="space-y-3 text-sm text-[#495C5D]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#D97D54] shrink-0 mt-0.5" />
              <span>
                Mengembangkan penelitian skripsi klasifikasi citra medis untuk deteksi katarak dan mata normal menggunakan Convolutional Neural Network (CNN).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#193A3C] shrink-0 mt-0.5" />
              <span>
                Merancang aplikasi mobile produksi offline-first (LEXA POS Flutter dengan Drift ORM &amp; Thermal Bluetooth, serta MyMoney React Native &amp; Firestore).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#2D5D7B] shrink-0 mt-0.5" />
              <span>
                Membangun aplikasi web modern (Next.js, TypeScript, Tailwind) dan otomasi ekstraksi data Python (BeautifulSoup &amp; Selenium).
              </span>
            </li>
          </ul>
        </div>

        <div className="mb-8 rounded-xl bg-[#F4F1EA] border border-[#DDD6C7] p-4">
          <h3 className="text-xs font-semibold text-[#193A3C] mb-1.5">Pendidikan</h3>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline text-sm gap-1">
            <div>
              <span className="font-semibold text-[#142628] block">
                S1 Teknik Informatika
              </span>
              <span className="text-xs text-[#6D7D7E]">
                Peminatan Sistem Cerdas (Artificial Intelligence)
              </span>
            </div>
            <span className="text-xs font-mono-tabular font-semibold text-[#D97D54]">
              Aktif
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-5 border-t border-[#DDD6C7]">
          <a
            href="/cv.pdf"
            download="CV_Ahmat_Setiadi.pdf"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors text-center"
          >
            <Download className="w-4 h-4 text-[#E2A27E]" aria-hidden="true" />
            Unduh CV (PDF)
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              onContactClick();
            }}
            className="flex-1 py-3 px-5 rounded-xl border border-[#C9C0AE] bg-[#F4F1EA] text-[#142628] text-sm font-semibold hover:border-[#193A3C] transition-colors cursor-pointer"
          >
            Hubungi Ahmat
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};