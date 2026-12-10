'use client';

import React from 'react';
import { Box, Layers } from 'lucide-react';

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
      ? 'text-[#DCE6E5] hover:text-[#F4F1EA] hover:bg-[#1E4044]/80'
      : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/85';

  const activeClasses =
    tone === 'on-dark'
      ? 'bg-[#FAF8F3] text-[#142628] shadow-xs'
      : 'bg-[#193A3C] text-[#FAF8F3] shadow-xs';

  return (
    <div
      role="group"
      aria-label="Pilih tampilan beranda"
      className={`inline-flex items-center gap-1 p-1 rounded-xl border shrink-0 ${trackClasses}`}
    >
      <button
        type="button"
        data-testid="landing-mode-editorial"
        onClick={() => onChange('editorial')}
        aria-pressed={mode === 'editorial'}
        aria-label="Tampilan Beranda"
        title="Tampilan Beranda"
        className={`w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] ${
          mode === 'editorial' ? activeClasses : inactiveClasses
        }`}
      >
        <Layers
          className={`w-[18px] h-[18px] ${
            mode === 'editorial' && tone === 'on-light' ? 'text-[#E2A27E]' : ''
          }`}
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </button>

      <button
        type="button"
        data-testid="landing-mode-3d"
        onClick={() => onChange('3d')}
        aria-pressed={mode === '3d'}
        aria-label="Tampilan 3D"
        title="Tampilan 3D"
        className={`w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] ${
          mode === '3d' ? activeClasses : inactiveClasses
        }`}
      >
        <Box
          className={`w-[18px] h-[18px] ${
            mode === '3d'
              ? tone === 'on-dark'
                ? 'text-[#D97D54]'
                : 'text-[#E2A27E]'
              : ''
          }`}
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
