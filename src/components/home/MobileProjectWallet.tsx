'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, PanInfo } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  Layers,
  WalletCards,
} from 'lucide-react';
import { Project } from '@/types';
import {
  computeWalletDeckOrder,
  getProjectPreviewFrames,
  stepCarouselIndex,
} from '@/lib/portfolio-logic';

interface MobileProjectWalletProps {
  projects: Project[];
  onOpenPhotoModal?: (project: Project) => void;
}

interface CardTheme {
  headerBg: string;
  headerBorder: string;
  chipBg: string;
  chipText: string;
  dotColor: string;
}

function getCardTheme(index: number): CardTheme {
  const palette: CardTheme[] = [
    {
      headerBg: 'bg-[#DCE8F0]',
      headerBorder: 'border-[#C4D6E2]',
      chipBg: 'bg-[#193A3C]',
      chipText: 'text-[#F4F1EA]',
      dotColor: 'bg-[#193A3C]',
    },
    {
      headerBg: 'bg-[#DCE8E0]',
      headerBorder: 'border-[#C2D6C9]',
      chipBg: 'bg-[#173235]',
      chipText: 'text-[#A8C2B4]',
      dotColor: 'bg-[#2C5E5A]',
    },
    {
      headerBg: 'bg-[#F0DDD0]',
      headerBorder: 'border-[#E1C4B1]',
      chipBg: 'bg-[#D97D54]',
      chipText: 'text-[#142628]',
      dotColor: 'bg-[#D97D54]',
    },
    {
      headerBg: 'bg-[#ECE3D0]',
      headerBorder: 'border-[#D9CCB0]',
      chipBg: 'bg-[#193A3C]',
      chipText: 'text-[#E7D8BE]',
      dotColor: 'bg-[#8F6D3F]',
    },
  ];
  return palette[index % palette.length];
}

const PEEK_STEP_PX = 46;
const FRONT_CARD_MIN_HEIGHT = 332;

export const MobileProjectWallet: React.FC<MobileProjectWalletProps> = ({
  projects,
  onOpenPhotoModal,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const safeActiveIndex =
    projects.length > 0 ? activeIndex % projects.length : 0;

  const deckOrder = useMemo(
    () => computeWalletDeckOrder(projects.length, safeActiveIndex),
    [projects.length, safeActiveIndex]
  );

  if (projects.length === 0) return null;

  const backCardsCount = Math.max(0, projects.length - 1);
  const stackHeight = backCardsCount * PEEK_STEP_PX + FRONT_CARD_MIN_HEIGHT;

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => stepCarouselIndex(prev, delta, projects.length));
  };

  const handleFrontDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (projects.length <= 1) return;
    const swipedLeft = info.offset.x < -55 || info.velocity.x < -380;
    const swipedRight = info.offset.x > 55 || info.velocity.x > 380;
    if (swipedLeft) {
      handleStep(1);
    } else if (swipedRight) {
      handleStep(-1);
    }
  };

  return (
    <div
      data-testid="mobile-project-wallet"
      data-active-index={safeActiveIndex}
      className="md:hidden w-full select-none"
    >
      {/* Sculpted Wallet Outer Frame */}
      <div className="relative rounded-3xl bg-[#112628] border border-[#1E4044] pt-4 px-3 pb-0 shadow-[0_22px_50px_-20px_rgba(16,34,36,0.55)] overflow-hidden">
        {/* Subtle inner wallet leather top rim */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between px-2 pb-3 text-[11px] font-medium text-[#A8C2B4]"
        >
          <span className="inline-flex items-center gap-1.5">
            <WalletCards className="w-3.5 h-3.5 text-[#E2A27E]" />
            <span>Dompet Karya</span>
          </span>
          <span className="font-mono-tabular text-[#E7D8BE]/85">
            Tap kartu untuk keluarkan
          </span>
        </div>

        {/* Stacked Cards Stage */}
        <div
          className="relative w-full"
          style={{ height: `${stackHeight}px` }}
        >
          {deckOrder.map((projIdx, slotPos) => {
            const project = projects[projIdx];
            const isFront = slotPos === deckOrder.length - 1;
            const depthFromFront = deckOrder.length - 1 - slotPos;
            const theme = getCardTheme(projIdx);
            const idxStr = String(projIdx + 1).padStart(2, '0');
            const frames = getProjectPreviewFrames(project, 6);
            const imgFailed = failedImages[project.image];

            const topY = slotPos * PEEK_STEP_PX;
            const scale = isFront ? 1 : Math.max(0.9, 1 - depthFromFront * 0.036);

            return (
              <motion.article
                key={project.id}
                data-testid={`wallet-card-${project.id}`}
                data-wallet-front={isFront ? 'true' : 'false'}
                initial={false}
                animate={{
                  y: topY,
                  scale,
                  opacity: 1,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 30,
                }}
                drag={isFront && projects.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.42}
                onDragEnd={isFront ? handleFrontDragEnd : undefined}
                whileDrag={{ rotate: -1.5, scale: 0.99 }}
                style={{
                  zIndex: 10 + slotPos * 10,
                  transformOrigin: 'top center',
                }}
                className={`absolute inset-x-0 top-0 rounded-2xl bg-[#FAF8F3] border overflow-hidden flex flex-col ${
                  isFront
                    ? 'border-[#DDD6C7] shadow-[0_18px_36px_-14px_rgba(10,22,24,0.65)] cursor-grab active:cursor-grabbing'
                    : 'border-[#DDD6C7]/90 shadow-[0_-4px_16px_-6px_rgba(10,22,24,0.45)]'
                }`}
              >
                {/* Peeking Tactile Card Header Tab (Tapping back card pulls it to front!) */}
                <button
                  type="button"
                  data-testid={`wallet-tab-${project.id}`}
                  onClick={() => {
                    if (!isFront) {
                      setActiveIndex(projIdx);
                    }
                  }}
                  aria-label={
                    isFront
                      ? `Kartu aktif ${project.title}`
                      : `Keluarkan kartu ${project.title} ke depan`
                  }
                  className={`w-full px-3.5 h-[46px] flex items-center justify-between gap-2.5 border-b text-left transition-colors ${
                    theme.headerBg
                  } ${theme.headerBorder} ${
                    isFront ? 'cursor-default' : 'cursor-pointer active:brightness-95'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-bold shrink-0 ${theme.chipBg} ${theme.chipText}`}
                    >
                      {idxStr}
                    </span>
                    <span className="font-display-arch text-xs font-bold text-[#142628] truncate">
                      {project.title}
                    </span>
                  </div>

                  <span className="font-mono-tabular text-[10px] font-semibold text-[#495C5D] shrink-0">
                    {isFront ? project.year : 'Keluarkan ↑'}
                  </span>
                </button>

                {/* Full Card Body (Interacted with when pulled to front) */}
                <div className="p-3.5 flex flex-col gap-3 bg-[#FAF8F3]">
                  {/* Preview Image (Tap opens Photo Gallery Modal if provided) */}
                  {onOpenPhotoModal ? (
                    <button
                      type="button"
                      data-testid={`wallet-photo-${project.id}`}
                      onClick={() => onOpenPhotoModal(project)}
                      aria-label={`Buka galeri foto ${project.title}`}
                      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#EAE4D7] border border-[#DDD6C7]/70 block text-left cursor-pointer"
                    >
                      {!imgFailed ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [project.image]: true,
                            }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                          <Layers
                            className="w-5 h-5 text-[#193A3C]"
                            strokeWidth={1.6}
                          />
                          <span className="font-display-arch text-xs font-bold text-[#142628]">
                            {project.title}
                          </span>
                        </div>
                      )}

                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#173235]/90 text-[#F4F1EA] text-[11px] font-medium shadow-sm">
                        {frames.length > 1 ? (
                          <>
                            <Images
                              className="w-3.5 h-3.5 text-[#E2A27E]"
                              aria-hidden="true"
                            />
                            <span>Foto ({frames.length})</span>
                          </>
                        ) : (
                          <>
                            <Expand
                              className="w-3 h-3 text-[#E2A27E]"
                              aria-hidden="true"
                            />
                            <span>Perbesar</span>
                          </>
                        )}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href={`/projects/${project.id}`}
                      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#EAE4D7] border border-[#DDD6C7]/70 block"
                    >
                      {!imgFailed ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [project.image]: true,
                            }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                          <Layers
                            className="w-5 h-5 text-[#193A3C]"
                            strokeWidth={1.6}
                          />
                          <span className="font-display-arch text-xs font-bold text-[#142628]">
                            {project.title}
                          </span>
                        </div>
                      )}
                    </Link>
                  )}

                  {/* Card Footer: Client/Category + Direct Detail Link */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#6D7D7E] truncate">
                        {project.client} · {project.category}
                      </p>
                      <h3 className="font-display-arch text-base font-bold text-[#142628] leading-snug truncate">
                        {project.title}
                      </h3>
                    </div>

                    <Link
                      href={`/projects/${project.id}`}
                      data-testid={`wallet-detail-${project.id}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-xs font-semibold hover:bg-[#112A2C] transition-colors shrink-0 whitespace-nowrap"
                    >
                      <span>Detail</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-[#E2A27E]"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Sculpted Deep Forest Teal Wallet Pocket Lip (Lower Cradle + Controls) */}
        <div className="relative z-40 -mx-3 -mt-3 bg-[#173235] border-t border-[#244B4F] pt-3 pb-3.5 px-4 shadow-[0_-12px_28px_-10px_rgba(8,18,20,0.75)]">
          {/* Subtle stitched leather pocket accent + center thumb cutout */}
          <div
            aria-hidden="true"
            className="w-12 h-1.5 rounded-full bg-[#FAF8F3]/20 mx-auto mb-2.5"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-1.5 border-t border-dashed border-[#E2A27E]/30 pointer-events-none"
          />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-xs font-bold text-[#E2A27E]">
                {String(safeActiveIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-[#F4F1EA]/30 text-xs" aria-hidden="true">
                /
              </span>
              <span className="font-mono-tabular text-xs text-[#A8C2B4]">
                {String(projects.length).padStart(2, '0')}
              </span>
              <span className="text-[11px] text-[#DCE6E5]/80 ml-1">
                Geser kartu atau pilih tab
              </span>
            </div>

            {projects.length > 1 && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="wallet-prev-button"
                  onClick={() => handleStep(-1)}
                  aria-label="Kartu proyek sebelumnya"
                  className="w-8 h-8 rounded-lg bg-[#112628] border border-[#F4F1EA]/20 text-[#F4F1EA] flex items-center justify-center active:scale-95 active:border-[#E2A27E] transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="wallet-next-button"
                  onClick={() => handleStep(1)}
                  aria-label="Kartu proyek berikutnya"
                  className="w-8 h-8 rounded-lg bg-[#D97D54] text-[#142628] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
