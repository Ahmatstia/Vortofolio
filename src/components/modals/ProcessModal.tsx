'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Analisis & Riset Kebutuhan',
    description:
      'Memahami batasan masalah, mengumpulkan dataset citra atau teks untuk model AI, serta merencanakan arsitektur sistem web dan mobile.',
    accent: 'text-[#2563EB]',
  },
  {
    number: '02',
    title: 'Perancangan Sistem & UI/UX',
    description:
      'Menyusun alur pengguna, struktur basis data offline/cloud, serta desain antarmuka dengan hierarki visual yang jelas.',
    accent: 'text-[#EA580C]',
  },
  {
    number: '03',
    title: 'Eksperimen & Pelatihan Model AI',
    description:
      'Melakukan pra-pemrosesan data, membangun arsitektur model seperti CNN untuk klasifikasi citra, dan mengevaluasi akurasi secara terukur.',
    accent: 'text-[#0D9488]',
  },
  {
    number: '04',
    title: 'Pengembangan & Integrasi',
    description:
      'Mengimplementasikan antarmuka Web/Mobile dan mengintegrasikannya bersama backend serta model AI agar siap digunakan secara andal.',
    accent: 'text-[#4F46E5]',
  },
];

export const ProcessModal: React.FC<ProcessModalProps> = ({ isOpen, onClose }) => {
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
      aria-labelledby="process-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0F172A]/60"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-2xl p-6 sm:p-8 border border-[#E2E8F4] shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Metodologi"
          className="absolute top-5 right-5 w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F4] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors flex items-center justify-center text-[#0F172A] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-xs font-semibold text-[#2563EB] mb-1">Metodologi</p>
        <h2
          id="process-modal-title"
          className="font-serif-display text-3xl sm:text-4xl font-bold text-[#0F172A] mb-6 pr-12"
        >
          Alur Pengembangan Sistem
        </h2>

        <div className="divide-y divide-[#E2E8F4] border-y border-[#E2E8F4] mb-8">
          {PROCESS_STEPS.map((step) => (
            <div key={step.number} className="py-5 flex gap-5 items-start">
              <span className={`font-mono-tabular text-sm font-bold ${step.accent} pt-1`}>
                {step.number}.
              </span>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#0F172A] mb-1">
                  {step.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
        >
          Tutup Ringkasan
        </button>
      </div>
    </div>,
    document.body
  );
};