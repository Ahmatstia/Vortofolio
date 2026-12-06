'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  ArrowLeft,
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
  { bg: 'bg-[#EFF6FF]', text: 'text-[#2563EB]', border: 'border-[#DBEAFE]' },
  { bg: 'bg-[#FFF7ED]', text: 'text-[#EA580C]', border: 'border-[#FFEDD5]' },
  { bg: 'bg-[#F0FDFA]', text: 'text-[#0D9488]', border: 'border-[#CCFBF1]' },
  { bg: 'bg-[#EEF2FF]', text: 'text-[#4F46E5]', border: 'border-[#E0E7FF]' },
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
    const rotate = offset * 8;
    const scale = offset === 0 ? 1 : 1 - absOffset * 0.12;
    const zIndex = 10 - absOffset;
    const opacity = absOffset > 2 ? 0 : 1 - absOffset * 0.24;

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
    <div className="relative w-full h-[380px] sm:h-[480px] md:h-[540px] select-none bg-gradient-to-b from-[#EDF3FF] to-[#F6F8FC] border-b border-[#DCE4F5]">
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
            className="absolute top-1/2 left-1/2 w-[78%] sm:w-[58%] md:w-[44%] lg:w-[36%] max-w-[440px] aspect-[4/5] rounded-2xl overflow-hidden border border-[#DCE4F5] bg-white shadow-[0_20px_50px_-20px_rgba(30,58,138,0.22)]"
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

      <button
        type="button"
        onClick={prev}
        aria-label="Gambar sebelumnya"
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-xl bg-white border border-[#E2E8F4] shadow-md flex items-center justify-center text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Gambar berikutnya"
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-xl bg-white border border-[#E2E8F4] shadow-md flex items-center justify-center text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/95 rounded-xl px-3.5 py-2 border border-[#E2E8F4] shadow-sm">
        {images.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Buka slide ${idx + 1}`}
            onClick={() => goTo(idx)}
            className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
              idx === active ? 'w-6 bg-[#2563EB]' : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
            }`}
          />
        ))}
      </div>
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
    <section className="mb-16">
      <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-6">
        Galeri &amp; Tangkapan Layar
      </h2>

      <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
        {images.map((src, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedImg(src)}
            aria-label={`Perbesar gambar ${idx + 1}`}
            className="break-inside-avoid block w-full relative overflow-hidden rounded-xl bg-white border border-[#E2E8F4] hover:border-[#2563EB] shadow-xs cursor-zoom-in group transition-colors"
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
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0F172A]/90 p-4 sm:p-10 cursor-zoom-out"
            onClick={() => setSelectedImg(null)}
          >
            <img
              src={selectedImg}
              alt="Tampilan layar penuh"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain rounded-xl border border-white/20 bg-white"
            />
            <button
              type="button"
              aria-label="Tutup pratinjau gambar"
              className="absolute top-5 right-5 w-11 h-11 rounded-xl bg-white text-[#0F172A] hover:text-[#2563EB] flex items-center justify-center cursor-pointer shadow-lg"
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
    <div className="pb-28 w-full bg-[#F6F8FC]">
      <StackedGallery images={heroSlides} alt={project.title} />

      <div className="px-5 sm:px-8 max-w-4xl mx-auto pt-10 sm:pt-14">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] hover:text-[#2563EB] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Semua Proyek
        </Link>

        {/* Project Summary Header */}
        <section className="rounded-2xl bg-white border border-[#E2E8F4] p-6 sm:p-10 mb-12 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.14)]">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            {project.category} <span aria-hidden="true">·</span> {project.year}
          </p>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#0F172A] leading-tight mb-8">
            {project.title}
          </h1>

          {/* Clean 3-column metadata table */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-6 border-y border-[#E2E8F4] mb-8">
            <div>
              <span className="text-xs text-[#64748B] block mb-1">Klien</span>
              <span className="text-sm font-semibold text-[#0F172A]">{project.client}</span>
            </div>
            <div>
              <span className="text-xs text-[#64748B] block mb-1">Peran</span>
              <span className="text-sm font-semibold text-[#0F172A]">{project.role}</span>
            </div>
            <div>
              <span className="text-xs text-[#64748B] block mb-1">Tahun</span>
              <span className="text-sm font-mono-tabular font-semibold text-[#2563EB]">
                {project.year}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setLiveModal({ isOpen: true, mode: 'live' })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)]"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Tonton Demo
            </button>
            <button
              type="button"
              onClick={() => setLiveModal({ isOpen: true, mode: 'casestudy' })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Studi Kasus
            </button>
          </div>
        </section>

        {/* Full Description */}
        <section className="mb-12 pb-12 border-b border-[#DCE4F5]">
          <p className="text-base sm:text-lg text-[#334155] leading-relaxed">
            {project.fullDescription}
          </p>
        </section>

        {/* Tech Stack — clean unboxed typographic list */}
        <section className="mb-14 pb-12 border-b border-[#DCE4F5]">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-4">
            Teknologi yang Digunakan
          </h2>
          <p className="font-mono-tabular text-sm font-medium text-[#2563EB] leading-relaxed">
            {project.techStack.join('  ·  ')}
          </p>
        </section>

        {/* Key Highlights with varied pastel icon surfaces */}
        <section className="mb-16">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-6">
            Sorotan Utama
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {project.highlights.map((highlight, idx) => {
              const style = HIGHLIGHT_STYLES[idx % HIGHLIGHT_STYLES.length];
              return (
                <div
                  key={highlight.title}
                  className="rounded-2xl bg-white border border-[#E2E8F4] p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${style.bg} border ${style.border} flex items-center justify-center`}
                    >
                      {renderHighlightIcon(highlight.icon, `w-5 h-5 ${style.text}`)}
                    </div>
                    <span className={`font-mono-tabular text-xs font-semibold ${style.text}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0F172A] mb-2">
                    {highlight.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {highlight.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <ProjectGallery images={project.gallery} />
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