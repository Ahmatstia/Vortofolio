'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Layers } from 'lucide-react';
import { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
  variant?: 'simple' | 'detailed' | 'bento-hero';
  index: number;
  className?: string;
}

function getCategoryAccent(category: string): {
  text: string;
  bar: string;
  hoverBorder: string;
  hoverCircle: string;
  softBg: string;
} {
  if (category === 'AI / ML') {
    return {
      text: 'text-[#EA580C]',
      bar: 'bg-[#F97316]',
      hoverBorder: 'hover:border-[#F97316]/50',
      hoverCircle: 'group-hover:bg-[#F97316] group-hover:border-[#F97316] group-hover:text-white',
      softBg: 'from-[#FFF7ED] to-[#FFEDD5]',
    };
  }
  if (category === 'WEB') {
    return {
      text: 'text-[#0D9488]',
      bar: 'bg-[#0D9488]',
      hoverBorder: 'hover:border-[#0D9488]/50',
      hoverCircle: 'group-hover:bg-[#0D9488] group-hover:border-[#0D9488] group-hover:text-white',
      softBg: 'from-[#F0FDFA] to-[#CCFBF1]',
    };
  }
  return {
    text: 'text-[#2563EB]',
    bar: 'bg-[#2563EB]',
    hoverBorder: 'hover:border-[#2563EB]/50',
    hoverCircle: 'group-hover:bg-[#2563EB] group-hover:border-[#2563EB] group-hover:text-white',
    softBg: 'from-[#EFF6FF] to-[#DBEAFE]',
  };
}

const MediaFrame: React.FC<{ project: Project; aspectClass: string; softBg: string }> = ({
  project,
  aspectClass,
  softBg,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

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

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-xl bg-gradient-to-br ${softBg} border border-[#E2E8F4]/70`}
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
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          style={{
            opacity: videoActive && videoReady ? 0 : 1,
            transition: 'opacity 0.35s ease, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
          <Layers className="w-7 h-7 text-[#2563EB]" strokeWidth={1.5} />
          <span className="font-serif-display text-lg text-[#0F172A]">{project.title}</span>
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
    </div>
  );
};

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  variant = 'detailed',
  index,
  className = '',
}) => {
  const isHero = variant === 'bento-hero';
  const aspectClass = isHero ? 'aspect-[16/10]' : 'aspect-[4/3]';
  const indexLabel = String(index + 1).padStart(2, '0');
  const accent = getCategoryAccent(project.category);

  return (
    <Link
      href={`/projects/${project.id}`}
      className={`group relative flex flex-col rounded-2xl bg-white border border-[#E2E8F4] p-4 sm:p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.14)] hover:shadow-[0_20px_44px_-20px_rgba(37,99,235,0.22)] ${accent.hoverBorder} hover:-translate-y-1 transition-all duration-200 overflow-hidden ${className}`}
    >
      {/* Crisp top hairline category color signature */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px] ${accent.bar} opacity-85 group-hover:opacity-100 transition-opacity`}
      />

      <MediaFrame project={project} aspectClass={aspectClass} softBg={accent.softBg} />

      <div className="flex flex-col flex-1 pt-5">
        {/* Clean unboxed metadata row — zero pills */}
        <div className="flex items-center justify-between gap-3 text-xs text-[#64748B] mb-2.5">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className={`font-mono-tabular font-semibold ${accent.text}`}>{indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-medium text-[#334155]">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{project.year}</span>
          </div>
          <span
            className={`w-8 h-8 rounded-full border border-[#E2E8F4] bg-[#F8FAFC] text-[#475569] flex items-center justify-center transition-all duration-200 shrink-0 ${accent.hoverCircle}`}
          >
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <h3
          className={`font-serif-display font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors leading-snug mb-2 ${
            isHero ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {project.title}
        </h3>

        <p className="text-sm text-[#475569] leading-relaxed line-clamp-2 mb-4">
          {project.shortDescription}
        </p>

        {/* Quiet typographic tech summary — no bordered pill clouds */}
        <div className="mt-auto pt-3 border-t border-[#E2E8F4] flex items-center justify-between gap-3 text-xs text-[#64748B]">
          <span className="truncate font-mono-tabular text-[11px]">
            {project.techStack.slice(0, 3).join(' · ')}
          </span>
          <span className="text-[#0F172A] font-medium shrink-0 whitespace-nowrap">
            {project.role}
          </span>
        </div>
      </div>
    </Link>
  );
};
