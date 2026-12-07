'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  BookOpen,
  X,
  Database,
  Printer,
  ShieldCheck,
  RefreshCw,
  PieChart,
  Eye,
  BarChart3,
  Bot,
  Sparkles,
  CreditCard,
} from 'lucide-react';
import { Project } from '@/types';
import { LiveSiteModal } from '@/components/modals/LiveSiteModal';

interface ProjectDetailViewProps {
  project: Project;
}

const HIGHLIGHT_STYLES = [
  { bg: 'bg-[#DCE8F0]', text: 'text-[#193A3C]', border: 'border-[#C4D6E2]' },
  { bg: 'bg-[#DCE8E0]', text: 'text-[#193A3C]', border: 'border-[#C2D6C9]' },
  { bg: 'bg-[#F0DDD0]', text: 'text-[#8C4323]', border: 'border-[#E1C4B1]' },
  { bg: 'bg-[#ECE3D0]', text: 'text-[#193A3C]', border: 'border-[#D9CCB0]' },
];

function renderHighlightIcon(iconName: string, cls: string) {
  switch (iconName) {
    case 'database':
      return <Database className={cls} />;
    case 'point_of_sale':
      return <CreditCard className={cls} />;
    case 'print':
      return <Printer className={cls} />;
    case 'security':
      return <ShieldCheck className={cls} />;
    case 'sync':
      return <RefreshCw className={cls} />;
    case 'pie_chart':
      return <PieChart className={cls} />;
    case 'visibility':
      return <Eye className={cls} />;
    case 'analytics':
      return <BarChart3 className={cls} />;
    case 'smart_toy':
      return <Bot className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

const StackedGallery: React.FC<{ images: string[]; alt: string }> = ({
  images,
  alt,
}) => {
  const [active, setActive] = useState(0);
  const dragState = useRef<{ startX: number; dragging: boolean }>({
    startX: 0,
    dragging: false,
  });
  const [dragOffset, setDragOffset] = useState(0);

  const count = images.length;
  const goTo = (idx: number) => setActive(((idx % count) + count) % count);
  const next = () => goTo(active + 1);
  const prev = () => goTo(active - 1);

  const onPointerDown = (e: React.PointerEvent) => {
    dragState.current = { startX: e.clientX, dragging: true };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragState.current.dragging) return;
    setDragOffset(e.clientX - dragState.current.startX);
  };
  const endDrag = () => {
    if (!dragState.current.dragging) return;
    dragState.current.dragging = false;
    if (dragOffset > 60) prev();
    else if (dragOffset < -60) next();
    setDragOffset(0);
  };

  const getCardStyle = (idx: number): React.CSSProperties => {
    let offset = idx - active;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;

    const dragInfluence = dragState.current.dragging ? dragOffset / 6 : 0;
    const absOffset = Math.abs(offset);

    const translateX = offset * 76 + dragInfluence;
    const translateY = absOffset * 14;
    const rotate = offset * 7;
    const scale = offset === 0 ? 1 : 1 - absOffset * 0.12;
    const zIndex = 10 - absOffset;
    const opacity = absOffset > 2 ? 0 : 1 - absOffset * 0.25;

    return {
      transform: `translate(-50%, -50%) translateX(${translateX}%) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
      zIndex,
      opacity,
      transition: dragState.current.dragging
        ? 'none'
        : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
    };
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[460px] md:h-[520px] select-none bg-[#173235] border-b border-[#1E4044]">
      <div
        className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        {images.map((src, idx) => (
          <div
            key={idx}
            className="absolute top-1/2 left-1/2 w-[78%] sm:w-[56%] md:w-[44%] lg:w-[36%] max-w-[440px] aspect-[4/5] rounded-2xl overflow-hidden border border-[#F4F1EA]/18 bg-[#FAF8F3] shadow-[0_24px_56px_-18px_rgba(8,18,20,0.65)]"
            style={getCardStyle(idx)}
            onClick={() => idx !== active && goTo(idx)}
          >
            <img
              src={src}
              alt={`${alt} — slide ${idx + 1}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain pointer-events-none"
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Gambar sebelumnya"
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FAF8F3]/95 border border-[#DDD6C7] shadow-lg flex items-center justify-center text-[#142628] hover:border-[#D97D54] hover:text-[#D97D54] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Gambar berikutnya"
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FAF8F3]/95 border border-[#DDD6C7] shadow-lg flex items-center justify-center text-[#142628] hover:border-[#D97D54] hover:text-[#D97D54] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#112628]/90 rounded-xl px-3.5 py-2 border border-[#F4F1EA]/15 shadow-sm">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Buka slide ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === active
                    ? 'w-6 bg-[#D97D54]'
                    : 'w-2 bg-[#A8C2B4]/45 hover:bg-[#F4F1EA]/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const ProjectGallery: React.FC<{ images?: string[] }> = ({ images }) => {
  const [selectedImg, setSelectedImg] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!images || images.length === 0) return null;

  return (
    <section className="mb-14">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#D97D54] mb-1">
          Dokumentasi Antarmuka
        </p>
        <h2 className="font-display-arch text-2xl sm:text-3xl font-bold text-[#142628]">
          Galeri &amp; Tangkapan Layar
        </h2>
      </div>

      <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
        {images.map((src, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedImg(src)}
            aria-label={`Perbesar gambar ${idx + 1}`}
            className="break-inside-avoid block w-full relative overflow-hidden rounded-xl bg-[#FAF8F3] border border-[#DDD6C7] hover:border-[#193A3C] shadow-xs cursor-zoom-in group transition-colors"
          >
            <img
              src={src}
              alt={`Tangkapan layar proyek ${idx + 1}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {selectedImg &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau Gambar"
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#102224]/88 p-4 sm:p-10 cursor-zoom-out"
            onClick={() => setSelectedImg(null)}
          >
            <img
              src={selectedImg}
              alt="Tampilan layar penuh"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain rounded-xl border border-[#F4F1EA]/20 bg-[#FAF8F3]"
            />
            <button
              type="button"
              aria-label="Tutup pratinjau gambar"
              className="absolute top-5 right-5 w-11 h-11 rounded-xl bg-[#FAF8F3] border border-[#DDD6C7] text-[#142628] hover:border-[#D97D54] hover:text-[#D97D54] flex items-center justify-center cursor-pointer shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImg(null);
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>,
          document.body
        )}
    </section>
  );
};

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project }) => {
  const [liveModal, setLiveModal] = useState<{
    isOpen: boolean;
    mode: 'live' | 'casestudy';
  }>({
    isOpen: false,
    mode: 'live',
  });

  const heroSlides: string[] =
    project.coverSlides && project.coverSlides.length > 0
      ? project.coverSlides
      : project.gallery && project.gallery.length >= 2
      ? project.gallery.slice(0, 5)
      : [project.image];

  return (
    <div className="pb-20 w-full bg-[#F4F1EA] text-[#142628]">
      <StackedGallery images={heroSlides} alt={project.title} />

      <div className="px-5 sm:px-8 max-w-4xl mx-auto pt-10 sm:pt-14">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#495C5D] hover:text-[#D97D54] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Semua Proyek
        </Link>

        {/* Project Summary Dossier Card */}
        <section className="rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-6 sm:p-10 mb-12 shadow-[0_14px_38px_-22px_rgba(20,38,40,0.2)]">
          <p className="text-xs font-semibold text-[#D97D54] mb-2">
            {project.category} <span aria-hidden="true">·</span> {project.year}
          </p>
          <h1 className="font-display-arch text-3xl sm:text-5xl font-bold text-[#142628] leading-[1.08] mb-8">
            {project.title}
          </h1>

          {/* Clean 3-column metadata table */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-6 border-y border-[#DDD6C7] mb-8">
            <div>
              <span className="text-xs text-[#6D7D7E] block mb-1">Klien</span>
              <span className="text-sm font-semibold text-[#142628]">
                {project.client}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#6D7D7E] block mb-1">Peran</span>
              <span className="text-sm font-semibold text-[#142628]">
                {project.role}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#6D7D7E] block mb-1">Tahun</span>
              <span className="text-sm font-mono-tabular font-semibold text-[#193A3C]">
                {project.year}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setLiveModal({ isOpen: true, mode: 'live' })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 text-[#E2A27E]" aria-hidden="true" />
              Tonton Demo
            </button>
            <button
              type="button"
              onClick={() => setLiveModal({ isOpen: true, mode: 'casestudy' })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#C9C0AE] bg-[#F4F1EA] text-[#142628] text-sm font-semibold hover:border-[#193A3C] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#193A3C]" aria-hidden="true" />
              Ringkasan Studi Kasus
            </button>
          </div>
        </section>

        {/* Full Description */}
        <section className="mb-12 pb-12 border-b border-[#DDD6C7]">
          <p className="text-base sm:text-lg text-[#495C5D] leading-relaxed">
            {project.fullDescription}
          </p>
        </section>

        {/* Tech Stack — clean unboxed typographic list */}
        <section className="mb-14 pb-12 border-b border-[#DDD6C7]">
          <p className="text-xs font-semibold text-[#D97D54] mb-1">
            Arsitektur &amp; Perangkat
          </p>
          <h2 className="font-display-arch text-2xl sm:text-3xl font-bold text-[#142628] mb-4">
            Teknologi yang Digunakan
          </h2>
          <p className="font-mono-tabular text-sm font-medium text-[#193A3C] leading-relaxed">
            {project.techStack.join('  ·  ')}
          </p>
        </section>

        {/* Key Highlights with Teal-Sage Senja matte icon tiles */}
        <section className="mb-16">
          <div className="mb-6">
            <p className="text-xs font-semibold text-[#D97D54] mb-1">
              Fitur &amp; Kontribusi Kunci
            </p>
            <h2 className="font-display-arch text-2xl sm:text-3xl font-bold text-[#142628]">
              Sorotan Utama
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {project.highlights.map((highlight, idx) => {
              const style = HIGHLIGHT_STYLES[idx % HIGHLIGHT_STYLES.length];
              return (
                <div
                  key={highlight.title}
                  className="rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${style.bg} border ${style.border} flex items-center justify-center`}
                    >
                      {renderHighlightIcon(highlight.icon, `w-5 h-5 ${style.text}`)}
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#6D7D7E]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-display-arch text-xl font-bold text-[#142628] mb-2">
                    {highlight.title}
                  </h3>
                  <p className="text-sm text-[#495C5D] leading-relaxed">
                    {highlight.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <ProjectGallery images={project.gallery} />

        {/* Closing Contact Link Band */}
        <section className="rounded-2xl bg-[#173235] text-[#F4F1EA] border border-[#1E4044] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-[#E2A27E] mb-1">
              Ingin tahu detail teknisnya?
            </p>
            <h2 className="font-display-arch text-xl sm:text-2xl font-bold text-[#F4F1EA]">
              Diskusikan proyek ini atau kolaborasi baru.
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97D54] text-[#142628] text-xs sm:text-sm font-bold hover:bg-[#E2A27E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Hubungi Saya</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <LiveSiteModal
        isOpen={liveModal.isOpen}
        project={project}
        mode={liveModal.mode}
        onClose={() => setLiveModal({ isOpen: false, mode: 'live' })}
      />
    </div>
  );
};