'use client';

import React, { useCallback, useRef, useState } from 'react';
import { computeAnalogStickVector } from '@/lib/three/studio-world';

interface VirtualAnalogStickProps {
  onMove: (forward: number, right: number) => void;
  size?: number;
  maxTravel?: number;
}

export const VirtualAnalogStick: React.FC<VirtualAnalogStickProps> = ({
  onMove,
  size = 112,
  maxTravel = 36,
}) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState<boolean>(false);

  const updateFromClientPoint = useCallback(
    (clientX: number, clientY: number) => {
      const base = baseRef.current;
      if (!base) return;
      const rect = base.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const out = computeAnalogStickVector(
        clientX - centerX,
        clientY - centerY,
        maxTravel
      );
      setKnob({ x: out.knobX, y: out.knobY });
      onMove(out.forward, out.right);
    },
    [maxTravel, onMove]
  );

  const resetStick = useCallback(() => {
    activePointerIdRef.current = null;
    setIsActive(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  }, [onMove]);

  const handlePointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    ev.stopPropagation();
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = ev.pointerId;
    setIsActive(true);
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // ignore if capture is unavailable
    }
    updateFromClientPoint(ev.clientX, ev.clientY);
  };

  const handlePointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== ev.pointerId) return;
    ev.stopPropagation();
    updateFromClientPoint(ev.clientX, ev.clientY);
  };

  const handlePointerUpOrCancel = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== ev.pointerId) return;
    ev.stopPropagation();
    try {
      if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
        ev.currentTarget.releasePointerCapture(ev.pointerId);
      }
    } catch {
      // ignore
    }
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      role="slider"
      aria-label="Analog gerak karakter 3D"
      aria-valuetext={isActive ? 'Sedang bergerak' : 'Diam'}
      data-testid="pov-analog-stick"
      data-active={isActive ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      style={{ width: size, height: size }}
      className={`pointer-events-auto touch-none select-none relative rounded-full flex items-center justify-center transition-colors duration-150 ${
        isActive
          ? 'bg-[#173235]/80 border-2 border-[#E2A27E]/80 shadow-[0_0_24px_rgba(217,125,84,0.28)]'
          : 'bg-[#173235]/62 border border-[#F4F1EA]/28 shadow-[0_10px_28px_-8px_rgba(16,34,36,0.65)]'
      }`}
    >
      {/* Subtle Inner Concentric Ring & Cardinal Dots */}
      <div
        aria-hidden="true"
        className="w-[62%] h-[62%] rounded-full border border-dashed border-[#F4F1EA]/18 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute top-2.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#F4F1EA]/45 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#F4F1EA]/45 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#F4F1EA]/45 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#F4F1EA]/45 pointer-events-none"
      />

      {/* Tactile Floating Thumb Knob */}
      <div
        aria-hidden="true"
        data-testid="pov-analog-knob"
        style={{
          transform: `translate3d(${knob.x.toFixed(1)}px, ${knob.y.toFixed(1)}px, 0)`,
        }}
        className={`absolute w-12 h-12 rounded-full pointer-events-none flex items-center justify-center shadow-[0_6px_16px_rgba(16,34,36,0.55)] ${
          isActive
            ? 'bg-[#D97D54] border-2 border-[#FAF8F3] scale-95'
            : 'bg-[#FAF8F3]/92 border-2 border-[#D97D54] transition-transform duration-150 ease-out'
        }`}
      >
        <span
          className={`w-3.5 h-3.5 rounded-full ${
            isActive ? 'bg-[#FAF8F3]/90' : 'bg-[#193A3C]/25'
          }`}
        />
      </div>
    </div>
  );
};
