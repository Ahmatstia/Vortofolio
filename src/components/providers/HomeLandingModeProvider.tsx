'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { HomeLandingMode } from '@/components/ui/LandingModeToggle';
import { resolveLandingMode } from '@/lib/portfolio-logic';

const LANDING_MODE_STORAGE_KEY = 'ahmtstia-home-mode';

interface HomeLandingModeContextValue {
  landingMode: HomeLandingMode;
  setLandingMode: (mode: HomeLandingMode) => void;
}

const HomeLandingModeContext = createContext<HomeLandingModeContextValue>({
  landingMode: 'editorial',
  setLandingMode: () => {},
});

export const HomeLandingModeProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [landingMode, setLandingModeState] =
    useState<HomeLandingMode>('editorial');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.sessionStorage.getItem(LANDING_MODE_STORAGE_KEY);
      const resolved = resolveLandingMode(saved);
      if (resolved === '3d') {
        setLandingModeState('3d');
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  const setLandingMode = useCallback((nextMode: HomeLandingMode) => {
    setLandingModeState(nextMode);
    try {
      window.sessionStorage.setItem(LANDING_MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  const value = useMemo(
    () => ({ landingMode, setLandingMode }),
    [landingMode, setLandingMode]
  );

  return (
    <HomeLandingModeContext.Provider value={value}>
      {children}
    </HomeLandingModeContext.Provider>
  );
};

export function useHomeLandingMode(): HomeLandingModeContextValue {
  return useContext(HomeLandingModeContext);
}
