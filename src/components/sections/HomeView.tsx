'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Gamepad2,
  Info,
  LogOut,
  Map as MapIcon,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { PROJECTS } from '@/data/portfolio';
import { CvModal } from '@/components/modals/CvModal';
import {
  StudioLiveSnapshot,
  StudioOfficeScene,
  StudioSceneHandle,
  StudioWalkCommand,
} from '@/components/three/StudioOfficeScene';
import { VirtualAnalogStick } from '@/components/three/VirtualAnalogStick';
import {
  STUDIO_ZONES,
  StudioCameraMode,
  StudioZoneId,
  computeCompassHeadingDeg,
  getCardinalLabel,
  getStudioZoneById,
  worldToMinimapPercent,
} from '@/lib/three/studio-world';
import { EditorialManifestoStrip } from '@/components/home/EditorialManifestoStrip';
import { EditorialLandingHero } from '@/components/home/EditorialLandingHero';
import { InteractiveCaseStudyStage } from '@/components/home/InteractiveCaseStudyStage';
import { StudioClosingFolio } from '@/components/home/StudioClosingFolio';
import {
  HomeLandingMode,
  LandingModeToggle,
} from '@/components/ui/LandingModeToggle';
import { resolveLandingMode } from '@/lib/portfolio-logic';

const LANDING_MODE_STORAGE_KEY = 'ahmtstia-home-mode';

const COMPASS_TICKS = [
  { deg: 0, label: 'U' },
  { deg: 45, label: 'TL' },
  { deg: 90, label: 'T' },
  { deg: 135, label: 'TG' },
  { deg: 180, label: 'S' },
  { deg: 225, label: 'BD' },
  { deg: 270, label: 'B' },
  { deg: 315, label: 'BL' },
] as const;

export const HomeView: React.FC = () => {
  const router = useRouter();
  const sceneRef = useRef<StudioSceneHandle>(null);

  const [landingMode, setLandingMode] = useState<HomeLandingMode>('editorial');
  const [hasActivated3d, setHasActivated3d] = useState<boolean>(false);
  const [activeZoneId, setActiveZoneId] = useState<StudioZoneId>('lobby');
  const [cameraMode, setCameraMode] = useState<StudioCameraMode>('overview');
  const [gamePaused, setGamePaused] = useState<boolean>(false);
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const [isFallbackFreeLook, setIsFallbackFreeLook] = useState<boolean>(false);

  const [playerPos, setPlayerPos] = useState<{ x: number; z: number }>({
    x: 0,
    z: 0.9,
  });
  const [cameraYaw, setCameraYaw] = useState<number>(0);
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [isAirborne, setIsAirborne] = useState<boolean>(false);

  const [autoTour, setAutoTour] = useState<boolean>(true);
  const [walkCommand, setWalkCommand] = useState<StudioWalkCommand | null>(null);
  const [jumpSeq, setJumpSeq] = useState<number>(0);

  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [minimapOpen, setMinimapOpen] = useState<boolean>(false);
  const [infoDrawerOpen, setInfoDrawerOpen] = useState<boolean>(false);
  const [isCvOpen, setIsCvOpen] = useState<boolean>(false);

  const activeZone = getStudioZoneById(activeZoneId);
  const minimapPlayer = worldToMinimapPercent(playerPos.x, playerPos.z);

  const headingDeg = computeCompassHeadingDeg(cameraYaw);
  const headingRounded = Math.round(headingDeg) % 360;
  const cardinalLabel = getCardinalLabel(headingDeg);
  const isPlayingPov = cameraMode === 'tpp' && !gamePaused;
  const reticleSpread = isAirborne ? 10 : isMoving ? 7 : 4;

  // Enter PUBG Game Mode synchronously inside user click gesture so browser grants Pointer Lock on desktop
  const handleEnterGameMode = useCallback(() => {
    setAutoTour(false);
    setMinimapOpen(false);
    setInfoDrawerOpen(false);
    setGamePaused(false);
    setCameraMode('tpp');
    const isDesktopFinePointer =
      typeof window !== 'undefined' &&
      window.innerWidth >= 768 &&
      !window.matchMedia('(pointer: coarse)').matches;
    if (isDesktopFinePointer) {
      sceneRef.current?.enterPointerLock();
    }
  }, []);

  const handleResumeGameMode = useCallback(() => {
    setGamePaused(false);
    setInfoDrawerOpen(false);
    const isDesktopFinePointer =
      typeof window !== 'undefined' &&
      window.innerWidth >= 768 &&
      !window.matchMedia('(pointer: coarse)').matches;
    if (isDesktopFinePointer) {
      sceneRef.current?.enterPointerLock();
    }
  }, []);

  const handleExitGameMode = useCallback(() => {
    sceneRef.current?.exitPointerLock();
    setGamePaused(false);
    setInfoDrawerOpen(false);
    setCameraMode('overview');
  }, []);

  const handleOpenActiveZone = useCallback(() => {
    sceneRef.current?.exitPointerLock();
    setGamePaused(false);
    setCameraMode('overview');
    router.push(activeZone.ctaHref);
  }, [activeZone.ctaHref, router]);

  const handleChangeLandingMode = useCallback((nextMode: HomeLandingMode) => {
    if (nextMode === 'editorial') {
      sceneRef.current?.exitPointerLock();
      setGamePaused(false);
      setCameraMode('overview');
      setMinimapOpen(false);
      setInfoDrawerOpen(false);
    } else {
      setHasActivated3d(true);
    }
    setLandingMode(nextMode);
    try {
      window.sessionStorage.setItem(LANDING_MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.innerWidth < 768) {
      setDockOpen(false);
    }
    try {
      const saved = window.sessionStorage.getItem(LANDING_MODE_STORAGE_KEY);
      const resolved = resolveLandingMode(saved);
      if (resolved === '3d') {
        setHasActivated3d(true);
        setLandingMode('3d');
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  useEffect(() => {
    if (landingMode !== '3d') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (ev.key === 'v' || ev.key === 'V') {
        if (cameraMode === 'tpp') {
          handleExitGameMode();
        } else {
          handleEnterGameMode();
        }
        return;
      }

      if (cameraMode === 'tpp') {
        if (ev.key === 'Escape') {
          if (!gamePaused) {
            sceneRef.current?.exitPointerLock();
            setGamePaused(true);
          }
          return;
        }
        if (ev.key === 'Tab' || ev.key === 'i' || ev.key === 'I') {
          ev.preventDefault();
          setInfoDrawerOpen((prev) => !prev);
          return;
        }
        if (ev.key === 'f' || ev.key === 'F') {
          ev.preventDefault();
          handleOpenActiveZone();
          return;
        }
      } else {
        if (ev.key === 'h' || ev.key === 'H') {
          setDockOpen((prev) => !prev);
        } else if (ev.key === 'i' || ev.key === 'I') {
          setInfoDrawerOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    landingMode,
    cameraMode,
    gamePaused,
    handleEnterGameMode,
    handleExitGameMode,
    handleOpenActiveZone,
  ]);

  const handleWalkToZone = useCallback((zoneId: StudioZoneId) => {
    setAutoTour(false);
    setWalkCommand((prev) => ({ zoneId, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleOpenCv = useCallback(() => {
    setIsCvOpen(true);
  }, []);

  const handleCloseCv = useCallback(() => {
    setIsCvOpen(false);
  }, []);

  const handleContactClick = useCallback(() => {
    router.push('/contact');
  }, [router]);

  const handleSnapshot = useCallback((snap: StudioLiveSnapshot) => {
    setActiveZoneId((prev) => (prev === snap.activeZoneId ? prev : snap.activeZoneId));
    setPlayerPos((prev) =>
      Math.abs(prev.x - snap.playerX) < 0.015 && Math.abs(prev.z - snap.playerZ) < 0.015
        ? prev
        : { x: snap.playerX, z: snap.playerZ }
    );
    setCameraYaw((prev) => (Math.abs(prev - snap.cameraYaw) < 0.008 ? prev : snap.cameraYaw));
    setIsMoving((prev) => (prev === snap.isMoving ? prev : snap.isMoving));
    setIsAirborne((prev) => (prev === snap.isAirborne ? prev : snap.isAirborne));
  }, []);

  const handleAutoTourChange = useCallback((enabled: boolean) => {
    setAutoTour(enabled);
  }, []);

  const handlePointerLockChange = useCallback(
    (locked: boolean, fallback: boolean) => {
      setIsPointerLocked(locked);
      setIsFallbackFreeLook(fallback);
    },
    []
  );

  const handleAnalogMove = useCallback((forward: number, right: number) => {
    sceneRef.current?.setVirtualMove(forward, right);
  }, []);

  const is3dMode = landingMode === '3d';
  const needsLiveTelemetry = is3dMode && (cameraMode === 'tpp' || minimapOpen);

  return (
    <div className="w-full flex flex-col bg-[#F4F1EA] text-[#142628] overflow-x-clip">
      {!is3dMode && (
        <EditorialLandingHero
          projects={PROJECTS}
          landingMode={landingMode}
          onChangeMode={handleChangeLandingMode}
          onOpenCv={handleOpenCv}
        />
      )}

      {/* ── ACT I: INTERACTIVE 3D STUDIO FLOORPLAN & PUBG GAME POV ─────────── */}
      {/* Lazily mounted on first 3D visit, then kept warm & loop-paused when hidden */}
      {hasActivated3d && (
      <section
        data-testid="studio-3d-section"
        aria-label="Studio 3D Interaktif Ahmat Setiadi"
        aria-hidden={!is3dMode}
        className={`relative w-full min-h-[560px] h-[calc(100dvh-64px)] max-h-[920px] overflow-hidden border-b border-[#DDD6C7] bg-[#102224] ${
          is3dMode ? 'block' : 'hidden'
        } ${isPlayingPov ? 'md:cursor-none' : ''}`}
      >
        {/* Full-bleed Interactive Three.js 3D Studio Canvas (visual 3D kept intact) */}
        <div className="absolute inset-0 z-0">
          <StudioOfficeScene
            ref={sceneRef}
            active={is3dMode}
            needsLiveTelemetry={needsLiveTelemetry}
            cameraMode={cameraMode}
            gamePaused={gamePaused}
            autoTour={autoTour}
            walkCommand={walkCommand}
            jumpSeq={jumpSeq}
            onSnapshot={handleSnapshot}
            onAutoTourChange={handleAutoTourChange}
            onPointerLockChange={handlePointerLockChange}
            onGamePausedChange={setGamePaused}
          />
        </div>

        {/* Measured top & bottom scrims in deep forest teal */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-24 z-[1] pointer-events-none bg-gradient-to-b from-[#102224]/75 via-[#102224]/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 z-[1] pointer-events-none bg-gradient-to-t from-[#102224]/82 via-[#102224]/30 to-transparent"
        />

        {/* ═════════════════════════════════════════════════════════════════════
            MODE A: GAME POV HUD (Ultra-minimal PUBG-style, cursor hidden)
            ═════════════════════════════════════════════════════════════════════ */}
        {cameraMode === 'tpp' && (
          <>
            {/* 1. Dynamic Tactical Center Reticle */}
            {!gamePaused && (
              <div
                aria-hidden="true"
                data-testid="tpp-reticle"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] pointer-events-none flex items-center justify-center drop-shadow-[0_0_2px_rgba(0,0,0,0.95)]"
              >
                <span
                  className={`w-1 h-1 rounded-full ring-1 ring-black/60 transition-colors duration-150 ${
                    activeZoneId !== 'lobby' ? 'bg-[#E2A27E]' : 'bg-[#F4F1EA]'
                  }`}
                />
                <span
                  style={{ transform: `translateY(${-reticleSpread - 5}px)` }}
                  className="absolute w-[2px] h-2.5 rounded-full bg-[#F4F1EA]/95 transition-transform duration-150"
                />
                <span
                  style={{ transform: `translateY(${reticleSpread + 5}px)` }}
                  className="absolute w-[2px] h-2.5 rounded-full bg-[#F4F1EA]/95 transition-transform duration-150"
                />
                <span
                  style={{ transform: `translateX(${-reticleSpread - 5}px)` }}
                  className="absolute h-[2px] w-2.5 rounded-full bg-[#F4F1EA]/95 transition-transform duration-150"
                />
                <span
                  style={{ transform: `translateX(${reticleSpread + 5}px)` }}
                  className="absolute h-[2px] w-2.5 rounded-full bg-[#F4F1EA]/95 transition-transform duration-150"
                />
              </div>
            )}

            {/* 1b. Mobile-Only Top Corner Controls: 1-Tap Exit 3D + Pause */}
            {!gamePaused && (
              <div className="md:hidden absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between pointer-events-none">
                <button
                  type="button"
                  data-testid="pov-mobile-exit-button"
                  onClick={handleExitGameMode}
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F3]/95 border border-[#DDD6C7] text-[#142628] text-xs font-bold shadow-lg active:scale-95 transition-transform cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#D97D54]" aria-hidden="true" />
                  <span>Keluar 3D</span>
                </button>

                <button
                  type="button"
                  data-testid="pov-mobile-pause-button"
                  onClick={() => setGamePaused(true)}
                  aria-label="Jeda mode 3D"
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#173235]/88 border border-[#F4F1EA]/25 text-[#F4F1EA] text-xs font-semibold shadow-lg active:scale-95 transition-transform cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5 text-[#E2A27E]" aria-hidden="true" />
                  <span>Jeda</span>
                </button>
              </div>
            )}

            {/* 2. Top-Center Diegetic Compass Strip & Active Room Label */}
            <div
              data-testid="pov-compass-hud"
              className="absolute top-14 md:top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center select-none"
            >
              <div className="relative w-[240px] sm:w-[320px] h-6 overflow-hidden border-b border-[#F4F1EA]/25">
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[2px] h-2 bg-[#E2A27E]"
                />
                {COMPASS_TICKS.map((tick) => {
                  const diff = ((tick.deg - headingDeg + 540) % 360) - 180;
                  if (Math.abs(diff) > 74) return null;
                  const leftPct = 50 + (diff / 80) * 46;
                  const edgeOpacity = Math.max(
                    0.2,
                    Math.min(1, (78 - Math.abs(diff)) / 18)
                  );
                  const isPrimary = tick.deg % 90 === 0;
                  return (
                    <span
                      key={tick.label}
                      style={{ left: `${leftPct}%`, opacity: edgeOpacity }}
                      className={`absolute top-0.5 -translate-x-1/2 font-mono-tabular text-[11px] leading-none ${
                        isPrimary ? 'font-semibold text-[#F4F1EA]' : 'text-[#A8C2B4]'
                      }`}
                    >
                      {tick.label}
                    </span>
                  );
                })}
              </div>

              <div className="mt-1.5 flex items-center gap-2 text-xs text-[#F4F1EA] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                <span className="font-mono-tabular font-semibold text-[#E2A27E]">
                  {String(headingRounded).padStart(3, '0')}° {cardinalLabel}
                </span>
                <span aria-hidden="true" className="text-[#F4F1EA]/40">
                  ·
                </span>
                <span className="font-medium whitespace-nowrap">
                  {activeZone.shortLabel}
                </span>
              </div>
            </div>

            {/* 3. Top-Right Compact Corner Radar */}
            <div
              data-testid="pov-mini-radar"
              aria-hidden="true"
              className="hidden sm:block absolute top-4 right-5 z-10 pointer-events-none w-[116px] rounded-lg bg-[#173235]/85 border border-[#F4F1EA]/20 p-1.5"
            >
              <div className="relative w-full aspect-[13/9] rounded bg-[#102426]/95 overflow-hidden">
                {STUDIO_ZONES.map((zone) => {
                  const pos = worldToMinimapPercent(zone.x, zone.z);
                  const isCurrent = zone.id === activeZoneId;
                  return (
                    <span
                      key={zone.id}
                      style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                        isCurrent ? 'w-2 h-2 bg-[#E2A27E]' : 'w-1.5 h-1.5 bg-[#A8C2B4]/45'
                      }`}
                    />
                  );
                })}
                <span
                  style={{
                    left: `${minimapPlayer.leftPct}%`,
                    top: `${minimapPlayer.topPct}%`,
                    transform: `translate(-50%, -50%) rotate(${headingDeg}deg)`,
                  }}
                  className="absolute w-2.5 h-2.5 flex items-center justify-center"
                >
                  <span className="block w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-[#F4F1EA]" />
                </span>
              </div>
            </div>

            {/* 4. On-Demand Room Detail Sheet ([Tab]) */}
            {infoDrawerOpen && !gamePaused && (
              <div
                data-testid="pov-info-drawer"
                className="absolute bottom-14 left-5 z-10 pointer-events-none max-w-[300px] rounded-xl bg-[#FAF8F3]/96 border border-[#DDD6C7] p-4 shadow-xl"
              >
                <p className="text-[11px] font-semibold text-[#D97D54] mb-0.5">
                  {activeZone.shortLabel}
                </p>
                <h2 className="font-display-arch text-xl font-bold text-[#142628] leading-tight">
                  {activeZone.title}
                </h2>
                <p className="text-[11px] text-[#6D7D7E] mt-0.5 mb-2">
                  {activeZone.subtitle}
                </p>
                <p className="text-xs text-[#495C5D] leading-relaxed">
                  {activeZone.description}
                </p>
              </div>
            )}

            {/* 5a. Desktop Bottom-Center Whisper-Clean 1-Line Interact Prompt */}
            {!gamePaused && (
              <div
                data-testid="pov-interact-bar"
                className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none items-center gap-4 px-4 py-1.5 rounded-lg bg-[#173235]/85 border border-[#F4F1EA]/18 text-xs text-[#DCE6E5] whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="font-mono-tabular text-[11px] font-semibold text-[#E2A27E]">
                    [F]
                  </kbd>
                  <span className="text-[#F4F1EA] font-medium">
                    {activeZone.ctaLabel}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#F4F1EA]/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="font-mono-tabular text-[11px] text-[#E2A27E]">
                    [Tab]
                  </kbd>
                  <span>Info</span>
                </span>
                <span aria-hidden="true" className="text-[#F4F1EA]/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="font-mono-tabular text-[11px] text-[#E2A27E]">
                    [ESC]
                  </kbd>
                  <span>Jeda</span>
                </span>
                <span aria-hidden="true" className="text-[#F4F1EA]/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="font-mono-tabular text-[11px] text-[#E2A27E]">
                    [V]
                  </kbd>
                  <span>Denah</span>
                </span>
                {!isPointerLocked && !isFallbackFreeLook && (
                  <>
                    <span aria-hidden="true" className="text-[#F4F1EA]/30">
                      ·
                    </span>
                    <span className="text-[#E2A27E]">
                      Klik layar untuk kunci kamera
                    </span>
                  </>
                )}
              </div>
            )}

            {/* 5b. Mobile-Only Touch Controller (360° Virtual Analog Stick + Jump + Open Active Room) */}
            {!gamePaused && (
              <div
                data-testid="pov-mobile-controls"
                className="md:hidden absolute bottom-5 inset-x-4 z-20 pointer-events-none flex items-end justify-between gap-3 select-none"
              >
                {/* Left 360° Virtual Analog Thumbstick */}
                <VirtualAnalogStick onMove={handleAnalogMove} />

                {/* Right Action Stack: Jump + Open Active Room */}
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="pointer-events-auto touch-none flex flex-col items-end gap-2.5 pb-1"
                >
                  <button
                    type="button"
                    aria-label="Lompat"
                    onClick={() => setJumpSeq((s) => s + 1)}
                    className="w-12 h-12 rounded-full bg-[#173235]/80 border border-[#F4F1EA]/28 text-[#F4F1EA] flex items-center justify-center shadow-lg active:bg-[#D97D54] active:text-[#142628] active:scale-95 transition-all cursor-pointer"
                  >
                    <ArrowUp className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="pov-mobile-open-zone"
                    onClick={handleOpenActiveZone}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97D54] text-[#142628] text-xs font-bold shadow-lg active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
                  >
                    <span>{activeZone.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* 6. Crisp Linen ESC Pause Overlay */}
            {gamePaused && (
              <div
                data-testid="pov-pause-overlay"
                className="absolute inset-0 z-20 flex items-center justify-center bg-[#102224]/65 px-4"
              >
                <div className="w-full max-w-[350px] rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] p-6 text-center shadow-2xl">
                  <p className="text-[11px] font-semibold text-[#D97D54] mb-1">
                    Mode Pemain Dijeda · {activeZone.shortLabel}
                  </p>
                  <h2 className="font-display-arch text-2xl font-bold text-[#142628] mb-1.5">
                    {activeZone.title}
                  </h2>
                  <p className="text-xs text-[#495C5D] leading-relaxed mb-5">
                    Lanjutkan menjelajah studio 3D, buka proyek ruangan ini, atau kembali ke tampilan denah atas.
                  </p>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      data-testid="pov-resume-button"
                      onClick={handleResumeGameMode}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-xs font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-[#E2A27E]" aria-hidden="true" />
                      <span>Lanjutkan Main</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenActiveZone}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] text-xs font-semibold hover:border-[#193A3C] transition-colors cursor-pointer"
                    >
                      <span>{activeZone.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="pov-exit-button"
                      onClick={handleExitGameMode}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-[#6D7D7E] text-xs font-medium hover:text-[#142628] transition-colors cursor-pointer"
                    >
                      <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kembali ke Denah Atas</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ═════════════════════════════════════════════════════════════════════
            MODE B: OVERVIEW UX (Teal-Sage Senja Refined Architectural Controls)
            ═════════════════════════════════════════════════════════════════════ */}
        {cameraMode === 'overview' && (
          <>
            {/* Top Bar: Clean Unboxed Left Nameplate | Mode Switcher & Tactile Right Controls */}
            <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 pt-3.5 sm:pt-6 pointer-events-none flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none select-none"
              >
                <p className="text-[11px] font-semibold text-[#E2A27E] tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  Ahmat Setiadi <span aria-hidden="true">·</span> Studio 3D Interaktif
                </p>
                <h1 className="font-display-arch text-2xl sm:text-3xl font-bold leading-tight text-[#F4F1EA] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                  Ruang Kerja &amp; Karya
                </h1>
              </motion.div>

              <div className="pointer-events-auto relative flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
                <LandingModeToggle
                  mode={landingMode}
                  onChange={handleChangeLandingMode}
                  tone="on-dark"
                />

                <button
                  type="button"
                  data-testid="toggle-minimap-button"
                  onClick={() => setMinimapOpen((prev) => !prev)}
                  aria-expanded={minimapOpen}
                  className={`hidden md:inline-flex items-center gap-1.5 h-[46px] sm:h-[44px] px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shadow-md ${
                    minimapOpen
                      ? 'bg-[#E7D8BE] border-[#D97D54] text-[#142628]'
                      : 'bg-[#FAF8F3]/95 border-[#DDD6C7] text-[#142628] hover:border-[#193A3C]'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5 text-[#193A3C]" aria-hidden="true" />
                  <span>Denah 2D</span>
                </button>

                <button
                  type="button"
                  data-testid="toggle-pov-button"
                  onClick={handleEnterGameMode}
                  className="inline-flex items-center gap-1.5 sm:gap-2 h-[46px] sm:h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#D97D54] text-[#142628] text-xs font-bold hover:bg-[#E2A27E] transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(0,0,0,0.55)]"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sm:hidden">Mode 3D (POV)</span>
                  <span className="hidden sm:inline">Masuk Mode Game (POV)</span>
                </button>

                {/* On-demand collapsible 2D Minimap Popover */}
                {minimapOpen && (
                  <div
                    data-testid="studio-minimap"
                    className="absolute right-0 top-12 w-[248px] rounded-xl bg-[#FAF8F3] border border-[#DDD6C7] p-3 shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-[#142628]">
                        Denah Ruangan
                      </span>
                      <button
                        type="button"
                        onClick={() => setMinimapOpen(false)}
                        aria-label="Tutup denah"
                        className="text-[#6D7D7E] hover:text-[#142628] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="relative w-full aspect-[13/9] rounded-lg bg-[#EAE4D7] border border-[#DDD6C7] overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-3 top-1/2 h-px bg-[#193A3C]/15"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-2 left-1/2 w-px bg-[#193A3C]/15"
                      />
                      {STUDIO_ZONES.map((zone) => {
                        const pos = worldToMinimapPercent(zone.x, zone.z);
                        const isCurrent = zone.id === activeZoneId;
                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => handleWalkToZone(zone.id)}
                            style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-[9px] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                              isCurrent
                                ? 'bg-[#193A3C] text-[#F4F1EA] border-[#193A3C] z-10'
                                : 'bg-[#FAF8F3] text-[#495C5D] border-[#C9C0AE] hover:border-[#193A3C] hover:text-[#142628]'
                            }`}
                          >
                            {zone.id === 'contact-lounge' ? 'Kontak' : zone.shortLabel}
                          </button>
                        );
                      })}
                      <div
                        aria-label="Posisi karakter di denah"
                        style={{
                          left: `${minimapPlayer.leftPct}%`,
                          top: `${minimapPlayer.topPct}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#D97D54] border-2 border-[#FAF8F3] shadow pointer-events-none z-20 transition-all duration-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Unified Warm Linen Collapsible Bottom Studio Control Rail */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 z-20 w-[min(1040px,calc(100%-24px))] flex flex-col items-center pointer-events-none transition-[bottom] duration-300 ease-out ${
                dockOpen ? 'bottom-4 md:bottom-5' : 'bottom-0'
              }`}
              data-testid="studio-control-dock"
              data-dock-open={dockOpen ? 'true' : 'false'}
            >
              {infoDrawerOpen && dockOpen && (
                <div
                  data-testid="overview-info-drawer"
                  className="pointer-events-auto mb-2 w-full max-w-[540px] rounded-xl bg-[#FAF8F3] border border-[#DDD6C7] px-4 py-3 flex items-start justify-between gap-4 shadow-xl"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#D97D54]">
                      {activeZone.shortLabel} · {activeZone.subtitle}
                    </p>
                    <p className="text-xs text-[#495C5D] leading-relaxed mt-1">
                      {activeZone.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInfoDrawerOpen(false)}
                    aria-label="Tutup detail ruangan"
                    className="text-[#6D7D7E] hover:text-[#142628] shrink-0 cursor-pointer mt-0.5"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                data-testid="toggle-studio-dock-button"
                onClick={() => setDockOpen((prev) => !prev)}
                aria-expanded={dockOpen}
                className={`pointer-events-auto inline-flex items-center gap-2 bg-[#FAF8F3]/98 border border-b-0 border-[#DDD6C7] text-[11px] font-semibold text-[#193A3C] hover:text-[#D97D54] transition-all cursor-pointer whitespace-nowrap ${
                  dockOpen
                    ? 'px-3.5 py-1 rounded-t-lg -mb-px relative z-10 shadow-sm'
                    : 'px-4 py-1.5 rounded-t-xl shadow-[0_-6px_22px_-8px_rgba(16,34,36,0.45)]'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#D97D54]" aria-hidden="true" />
                <span>
                  {dockOpen ? 'Sembunyikan Bilah Studio' : 'Navigasi Studio 3D'}
                </span>
                {dockOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              {dockOpen && (
                <div
                  data-testid="studio-dock-panel"
                  className="pointer-events-auto w-full rounded-xl bg-[#FAF8F3]/96 border border-[#DDD6C7] px-3 sm:px-4 py-2.5 shadow-[0_14px_40px_-14px_rgba(16,34,36,0.55)] overflow-hidden"
                >
                {/* Row 1: Compact Active Room Context Strip */}
                <div
                  data-testid="active-zone-card"
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E5DFD2] min-w-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-semibold text-[#D97D54] shrink-0">
                      {activeZone.shortLabel}
                    </span>
                    <span aria-hidden="true" className="text-[#C9C0AE] shrink-0">
                      ·
                    </span>
                    <h2 className="font-display-arch text-base sm:text-lg font-bold text-[#142628] truncate">
                      {activeZone.title}
                    </h2>
                    <span className="hidden md:inline text-xs text-[#6D7D7E] truncate">
                      — {activeZone.subtitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-testid="overview-info-toggle"
                      onClick={() => setInfoDrawerOpen((prev) => !prev)}
                      aria-expanded={infoDrawerOpen}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        infoDrawerOpen
                          ? 'border-[#193A3C] bg-[#EAE4D7] text-[#142628]'
                          : 'border-[#DDD6C7] bg-[#F4F1EA] text-[#495C5D] hover:text-[#142628]'
                      }`}
                    >
                      <Info className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ringkasan</span>
                    </button>

                    {activeZone.secondaryProjectId ? (
                      <Link
                        href={`/projects/${activeZone.secondaryProjectId}`}
                        className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] text-xs font-medium hover:border-[#193A3C] transition-colors whitespace-nowrap"
                      >
                        MyMoney
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsCvOpen(true)}
                        className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] text-xs font-medium hover:border-[#193A3C] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>CV</span>
                      </button>
                    )}

                    <Link
                      href={activeZone.ctaHref}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#193A3C] text-[#F4F1EA] text-xs font-semibold hover:bg-[#112A2C] transition-colors whitespace-nowrap"
                    >
                      <span>{activeZone.ctaLabel}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#E2A27E]"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                {/* Row 2: Room Teleport Tabs + Movement Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 min-w-0">
                  <div
                    role="group"
                    aria-label="Pilih Ruangan Studio"
                    className="flex items-center gap-1 p-1 rounded-lg bg-[#EAE4D7] border border-[#DDD6C7] overflow-x-auto hide-scrollbar shrink-0"
                  >
                    {STUDIO_ZONES.map((zone) => {
                      const isActive = activeZoneId === zone.id;
                      const dockLabel =
                        zone.id === 'contact-lounge' ? 'Kontak' : zone.shortLabel;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => handleWalkToZone(zone.id)}
                          aria-pressed={isActive}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-[#193A3C] text-[#F4F1EA] font-semibold'
                              : 'text-[#495C5D] hover:text-[#142628]'
                          }`}
                        >
                          {dockLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-1.5 min-w-0 overflow-x-auto hide-scrollbar">
                    <span className="hidden xl:inline text-[11px] font-mono-tabular text-[#6D7D7E] mr-1 whitespace-nowrap truncate">
                      WASD · Klik Lantai · Spasi · V Mode Game
                    </span>

                    <button
                      type="button"
                      onClick={() => setAutoTour((prev) => !prev)}
                      aria-pressed={autoTour}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        autoTour
                          ? 'border-[#193A3C] bg-[#EAE4D7] text-[#142628] font-semibold'
                          : 'border-[#DDD6C7] bg-[#F4F1EA] text-[#495C5D] hover:text-[#142628]'
                      }`}
                    >
                      {autoTour ? (
                        <Pause className="w-3.5 h-3.5 text-[#D97D54]" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-[#193A3C]" aria-hidden="true" />
                      )}
                      <span>{autoTour ? 'Jeda Tur' : 'Auto Tur'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="dock-jump-button"
                      onClick={() => setJumpSeq((s) => s + 1)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] hover:border-[#193A3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5 text-[#193A3C]" aria-hidden="true" />
                      <span>Lompat</span>
                    </button>
                  </div>
                </div>
              </div>
              )}
            </div>
          </>
        )}
      </section>
      )}

      {/* ── ACT II: RINGKASAN PROFIL & POIN NILAI UNTUK HRD / KLIEN ───────── */}
      {is3dMode && <EditorialManifestoStrip onOpenCv={handleOpenCv} />}

      {/* ── ACT III: ARSIP STUDI KASUS INTERAKTIF ──────────────────────────── */}
      <InteractiveCaseStudyStage projects={PROJECTS} />

      {/* ── ACT IV: PENUTUP REKRUTMEN & KOLABORASI + FOOTER ────────────────── */}
      <StudioClosingFolio onOpenCv={handleOpenCv} />

      <CvModal
        isOpen={isCvOpen}
        onClose={handleCloseCv}
        onContactClick={handleContactClick}
      />
    </div>
  );
};