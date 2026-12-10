'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LandingModeToggle } from '@/components/ui/LandingModeToggle';
import { useHomeLandingMode } from '@/components/providers/HomeLandingModeProvider';

const NAV_LINKS = [
  { label: 'Beranda', href: '/', matchPrefix: false },
  { label: 'Proyek', href: '/projects', matchPrefix: true },
  { label: 'Tentang', href: '/about', matchPrefix: false },
  { label: 'Kontak', href: '/contact', matchPrefix: false },
];

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { landingMode, setLandingMode } = useHomeLandingMode();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const isHomePage = pathname === '/';

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  return (
    <>
      <header className="sticky top-0 w-full z-40 bg-[#F4F1EA] border-b border-[#DDD6C7]">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4 sm:gap-8 px-5 sm:px-8 h-16">
          {/* Zone 1: Single-line Architectural Brand Wordmark */}
          <Link
            href="/"
            className="font-display-arch text-xl font-bold tracking-tight text-[#142628] hover:text-[#193A3C] transition-colors whitespace-nowrap shrink-0"
          >
            Ahmat Setiadi
          </Link>

          {/* Zone 2: Desktop 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => {
              const isActive = link.matchPrefix
                ? pathname?.startsWith(link.href)
                : pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 pb-1 border-b-2 ${
                    isActive
                      ? 'text-[#142628] border-[#D97D54] font-semibold'
                      : 'text-[#495C5D] border-transparent hover:text-[#142628] hover:border-[#C9C0AE]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Home View Switcher + Desktop Primary Action | Mobile Sidebar Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {isHomePage && (
              <LandingModeToggle
                mode={landingMode}
                onChange={setLandingMode}
                tone="on-light"
              />
            )}

            <Link
              href="/contact"
              className="hidden md:inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#193A3C] text-[#F4F1EA] text-sm font-semibold hover:bg-[#112A2C] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Mulai Diskusi
            </Link>

            <button
              type="button"
              data-testid="mobile-sidebar-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={sidebarOpen}
              aria-controls="mobile-navigation-sidebar"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DDD6C7] bg-[#FAF8F3] text-[#142628] hover:border-[#193A3C] active:scale-95 transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi"
          >
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label="Tutup menu navigasi"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#102224]/55 backdrop-blur-[2px] cursor-pointer"
            />

            {/* Drawer Panel */}
            <motion.aside
              id="mobile-navigation-sidebar"
              data-testid="mobile-sidebar-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[284px] max-w-[84vw] h-full bg-[#FAF8F3] border-l border-[#DDD6C7] shadow-2xl flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#DDD6C7]">
                  <div>
                    <span className="block font-display-arch text-lg font-bold text-[#142628] leading-tight">
                      Ahmat Setiadi
                    </span>
                    <span className="block text-[11px] text-[#6D7D7E] mt-0.5">
                      Sistem Cerdas · Mobile &amp; Web
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="mobile-sidebar-close"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Tutup menu"
                    className="w-9 h-9 rounded-lg border border-[#DDD6C7] bg-[#F4F1EA] text-[#142628] flex items-center justify-center hover:border-[#193A3C] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1.5">
                  {NAV_LINKS.map((link) => {
                    const isActive = link.matchPrefix
                      ? pathname?.startsWith(link.href)
                      : pathname === link.href;

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#193A3C] text-[#F4F1EA]'
                            : 'text-[#495C5D] hover:bg-[#EAE4D7]/70 hover:text-[#142628]'
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#E2A27E]"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-5 border-t border-[#DDD6C7] flex flex-col gap-3">
                <p className="text-[11px] text-[#6D7D7E] leading-relaxed">
                  Padang, Indonesia · Siap Magang, Full-Time &amp; Proyek Klien
                </p>
                <Link
                  href="/contact"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#D97D54] text-[#142628] text-xs font-bold hover:bg-[#E2A27E] transition-colors"
                >
                  <span>Hubungi Langsung</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
