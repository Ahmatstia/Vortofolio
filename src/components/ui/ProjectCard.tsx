'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Expand, Images, Layers } from 'lucide-react';
import { Project } from '@/types';
import { getProjectPreviewFrames } from '@/lib/portfolio-logic';

interface ProjectCardProps {
  project: Project;
  variant?: 'simple' | 'detailed' | 'bento-hero';
  index: number;
  className?: string;
  onOpenPhotoModal?: (project: Project) => void;
}

function getCategoryStyle(category: string): {
  tagBg: string;
  tagText: string;
  matBg: string;
} {
  if (category === 'AI / ML') {
    return {
      tagBg: 'bg-[#F0DDD0]',
      tagText: 'text-[#8C4323]',
      matBg: 'bg-[#F0DDD0]/55',
    };
  }
  if (category === 'WEB') {
    return {
      tagBg: 'bg-[#DCE8E0]',
      tagText: 'text-[#193A3C]',
      matBg: 'bg-[#DCE8E0]/55',
    };
  }
  return {
    tagBg: 'bg-[#DCE8F0]',
    tagText: 'text-[#193A3C]',
    matBg: 'bg-[#DCE8F0]/55',
  };
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  variant = 'detailed',
  index,
  className = '',
  onOpenPhotoModal,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const isHero = variant === 'bento-hero';
  const aspectClass = isHero ? 'aspect-[16/9]' : 'aspect-[16/10]';
  const indexLabel = String(index + 1).padStart(2, '0');
  const style = getCategoryStyle(project.category);
  const frames = getProjectPreviewFrames(project, 6);

  const handleMouseEnter = () => {
    if (!project.previewVideo) return;
    setVideoActive(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (!project.previewVideo) return;
    setVideoActive(false);
    if (videoRef.current) videoRef.current.pause();
  };

  const mediaInner = (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-xl ${style.matBg} border border-[#DDD6C7]/75`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {!imgFailed ? (
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          style={{
            opacity: videoActive && videoReady ? 0 : 1,
            transition: 'opacity 0.35s ease, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 p-6 text-center">
          <Layers className="w-7 h-7 text-[#193A3C]" strokeWidth={1.5} />
          <span className="font-display-arch text-base font-bold text-[#142628]">
            {project.title}
          </span>
        </div>
      )}

      {project.previewVideo && (
        <video
          ref={videoRef}
          src={project.previewVideo}
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: videoActive && videoReady ? 1 : 0,
            transition: 'opacity 0.35s ease',
          }}
        />
      )}

      {/* Editorial Index Number (Top-Left) */}
      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-[#FAF8F3]/95 border border-[#DDD6C7] font-mono-tabular text-[11px] font-bold text-[#142628]">
        {indexLabel}
      </span>

      {/* Matte Category Label (Top-Right) */}
      <span
        className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-md text-[10px] font-semibold tracking-wide ${style.tagBg} ${style.tagText}`}
      >
        {project.category}
      </span>

      {/* Interactive Photo Lightbox Trigger Badge (Bottom-Right) */}
      {onOpenPhotoModal && (
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#173235]/90 text-[#F4F1EA] text-[11px] font-medium shadow-sm group-hover:bg-[#193A3C] transition-colors">
          {frames.length > 1 ? (
            <>
              <Images className="w-3.5 h-3.5 text-[#E2A27E]" aria-hidden="true" />
              <span>Lihat Foto ({frames.length})</span>
            </>
          ) : (
            <>
              <Expand className="w-3 h-3 text-[#E2A27E]" aria-hidden="true" />
              <span>Perbesar</span>
            </>
          )}
        </span>
      )}
    </div>
  );

  return (
    <article
      data-testid={`archive-card-${project.id}`}
      className={`group flex flex-col rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-3.5 sm:p-4 shadow-[0_14px_34px_-22px_rgba(20,38,40,0.2)] hover:border-[#193A3C]/50 hover:-translate-y-1 transition-all duration-200 ${className}`}
    >
      {onOpenPhotoModal ? (
        <button
          type="button"
          data-testid={`archive-photo-${project.id}`}
          onClick={() => onOpenPhotoModal(project)}
          aria-label={`Buka galeri foto ${project.title}`}
          className="block w-full text-left cursor-pointer"
        >
          {mediaInner}
        </button>
      ) : (
        <Link href={`/projects/${project.id}`} className="block w-full">
          {mediaInner}
        </Link>
      )}

      <div className="flex flex-col flex-1 pt-4 px-1">
        {/* Clean Metadata Row */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#6D7D7E] mb-1.5">
          <p className="truncate font-medium text-[#495C5D]">
            {project.client}{' '}
            <span aria-hidden="true" className="text-[#C9C0AE] mx-1">
              —
            </span>
            <span className="font-mono-tabular text-[#193A3C] font-semibold">
              {project.year}
            </span>
          </p>
        </div>

        {/* Title + Direct Link */}
        <Link
          href={`/projects/${project.id}`}
          className="group/title flex items-start justify-between gap-2.5 mb-2"
        >
          <h2 className="font-display-arch text-lg sm:text-[19px] font-bold text-[#142628] group-hover/title:text-[#193A3C] transition-colors leading-snug">
            {project.title}
          </h2>
          <span className="w-7 h-7 rounded-lg border border-[#DDD6C7] bg-[#F4F1EA] text-[#193A3C] group-hover/title:bg-[#193A3C] group-hover/title:border-[#193A3C] group-hover/title:text-[#F4F1EA] flex items-center justify-center transition-colors shrink-0 mt-0.5">
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </Link>

        <p className="text-[13px] sm:text-sm text-[#495C5D] leading-relaxed line-clamp-2 mb-4">
          {project.shortDescription}
        </p>

        {/* Bottom Hairline Footer */}
        <div className="mt-auto pt-3 border-t border-[#E5DFD2] flex items-center justify-between gap-2.5 text-xs">
          <span className="truncate font-mono-tabular text-[11px] text-[#6D7D7E]">
            {project.techStack.slice(0, 2).join(' · ')}
          </span>

          <Link
            href={`/projects/${project.id}`}
            className="text-xs font-semibold text-[#193A3C] hover:text-[#D97D54] transition-colors shrink-0 whitespace-nowrap"
          >
            Studi Kasus →
          </Link>
        </div>
      </div>
    </article>
  );
};
