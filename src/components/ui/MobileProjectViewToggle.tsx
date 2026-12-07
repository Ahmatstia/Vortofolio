'use client';

import React from 'react';
import { LayoutList, Wallet } from 'lucide-react';

export type MobileProjectViewMode = 'wallet' | 'list';

interface MobileProjectViewToggleProps {
  mode: MobileProjectViewMode;
  onChange: (mode: MobileProjectViewMode) => void;
  testIdPrefix?: string;
}

export const MobileProjectViewToggle: React.FC<MobileProjectViewToggleProps> = ({
  mode,
  onChange,
  testIdPrefix = 'mobile-mode',
}) => {
  return (
    <div className="md:hidden flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-[#6D7D7E]">Tampilan</span>
      <div
        role="group"
        aria-label="Mode tampilan proyek"
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAE4D7] border border-[#DDD6C7]"
      >
        <button
          type="button"
          data-testid={`${testIdPrefix}-wallet`}
          onClick={() => onChange('wallet')}
          aria-pressed={mode === 'wallet'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'wallet'
              ? 'bg-[#193A3C] text-[#F4F1EA] font-semibold shadow-xs'
              : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/75'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Dompet</span>
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-list`}
          onClick={() => onChange('list')}
          aria-pressed={mode === 'list'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'list'
              ? 'bg-[#193A3C] text-[#F4F1EA] font-semibold shadow-xs'
              : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/75'
          }`}
        >
          <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Daftar</span>
        </button>
      </div>
    </div>
  );
};
