'use client';

import React from 'react';
import { Box, LayoutTemplate } from 'lucide-react';

export type HomeLandingMode = '3d' | 'editorial';

interface LandingModeToggleProps {
  mode: HomeLandingMode;
  onChange: (mode: HomeLandingMode) => void;
  tone?: 'on-dark' | 'on-light';
}

export const LandingModeToggle: React.FC<LandingModeToggleProps> = ({
  mode,
  onChange,
  tone = 'on-light',
}) => {
  const trackClasses =
    tone === 'on-dark'
      ? 'bg-[#13292C]/92 border-[#F4F1EA]/20 shadow-[0_8px_22px_-6px_rgba(0,0,0,0.6)]'
      : 'bg-[#EAE4D7] border-[#DDD6C7]';

  const inactiveClasses =
    tone === 'on-dark'
      ? 'text-[#DCE6E5] hover:text-[#F4F1EA] hover:bg-[#1E4044]/75'
      : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/80';

  const activeClasses =
    tone === 'on-dark'
      ? 'bg-[#FAF8F3] text-[#142628] font-semibold shadow-xs'
      : 'bg-[#193A3C] text-[#F4F1EA] font-semibold shadow-xs';

  return (
    <div
      role="group"
      aria-label="Pilih mode tampilan beranda"
      className={`inline-flex items-center gap-0.5 p-1 rounded-xl border shrink-0 ${trackClasses}`}
    >
      <button
        type="button"
        data-testid="landing-mode-3d"
        onClick={() => onChange('3d')}
        aria-pressed={mode === '3d'}
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          mode === '3d' ? activeClasses : inactiveClasses
        }`}
      >
        <Box
          className={`w-3.5 h-3.5 ${
            mode === '3d'
              ? tone === 'on-dark'
                ? 'text-[#D97D54]'
                : 'text-[#E2A27E]'
              : ''
          }`}
          aria-hidden="true"
        />
        <span>Studio 3D</span>
      </button>

      <button
        type="button"
        data-testid="landing-mode-editorial"
        onClick={() => onChange('editorial')}
        aria-pressed={mode === 'editorial'}
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          mode === 'editorial' ? activeClasses : inactiveClasses
        }`}
      >
        <LayoutTemplate
          className={`w-3.5 h-3.5 ${
            mode === 'editorial'
              ? tone === 'on-dark'
                ? 'text-[#193A3C]'
                : 'text-[#E2A27E]'
              : ''
          }`}
          aria-hidden="true"
        />
        <span>Ringkas</span>
      </button>
    </div>
  );
};
