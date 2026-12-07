'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, SearchX } from 'lucide-react';
import { PROJECTS } from '@/data/portfolio';
import { Project } from '@/types';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { MobileProjectWallet } from '@/components/home/MobileProjectWallet';
import { ProjectPhotoModal } from '@/components/modals/ProjectPhotoModal';
import {
  MobileProjectViewMode,
  MobileProjectViewToggle,
} from '@/components/ui/MobileProjectViewToggle';
import {
  PROJECT_FILTER_CATEGORIES,
  ProjectFilterCategory,
  countProjectsByCategory,
  filterProjects,
} from '@/lib/portfolio-logic';

export const ProjectsView: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>('ALL');
  const [mobileViewMode, setMobileViewMode] =
    useState<MobileProjectViewMode>('wallet');
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const filteredProjects = filterProjects(PROJECTS, activeFilter);
  const filterCounts = countProjectsByCategory(PROJECTS);

  return (
    <div className="w-full bg-[#F4F1EA] text-[#142628]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24">
        {/* Architectural Editorial Masthead */}
        <section className="pb-9 border-b border-[#DDD6C7] mb-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#6D7D7E] mb-3.5 flex items-center gap-2.5">
                <span
                  className="inline-block w-6 h-px bg-[#D97D54]"
                  aria-hidden="true"
                />
                <span>Arsip Portofolio · 2025 — 2026</span>
              </p>
              <h1 className="font-display-arch text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#142628] leading-[1.06] tracking-tight">
                Karya &amp; Studi Kasus
              </h1>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col justify-between gap-4">
              <p className="text-sm text-[#495C5D] leading-relaxed">
                Kumpulan proyek aplikasi Mobile produksi, riset Computer Vision
                berbasis Deep Learning, hingga otomasi ekstraksi data web.
              </p>
              <div className="flex items-center gap-2 font-mono-tabular text-xs">
                <span className="px-2 py-0.5 rounded bg-[#193A3C] text-[#F4F1EA] font-semibold">
                  {String(filteredProjects.length).padStart(2, '0')} /{' '}
                  {String(PROJECTS.length).padStart(2, '0')}
                </span>
                <span className="text-[#6D7D7E]">Proyek ditampilkan</span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Filter Rail + Mobile View Mode Switcher */}
        <section className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between pb-7 sm:pb-10">
          <div
            role="group"
            aria-label="Filter Kategori Proyek"
            className="inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-xl bg-[#EAE4D7] border border-[#DDD6C7] overflow-x-auto max-w-full hide-scrollbar self-start"
          >
            {PROJECT_FILTER_CATEGORIES.map((filter) => {
              const isSelected = activeFilter === filter;
              const label = filter === 'ALL' ? 'Semua' : filter;
              return (
                <button
                  key={filter}
                  type="button"
                  data-testid={`projects-filter-${filter}`}
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={isSelected}
                  className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#193A3C] text-[#F4F1EA] font-semibold shadow-xs'
                      : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/75'
                  }`}
                >
                  {label}{' '}
                  <span className="font-mono-tabular opacity-80">
                    ({filterCounts[filter]})
                  </span>
                </button>
              );
            })}
          </div>

          <MobileProjectViewToggle
            mode={mobileViewMode}
            onChange={setMobileViewMode}
            testIdPrefix="projects-mobile-mode"
          />

          <p className="hidden md:block text-xs text-[#6D7D7E]">
            Klik foto proyek untuk membuka galeri layar penuh
          </p>
        </section>

        {/* Mobile View: Tactile Wallet Deck OR Vertical Scroll List */}
        {filteredProjects.length > 0 && (
          <div className="md:hidden pb-10">
            <AnimatePresence mode="wait">
              {mobileViewMode === 'wallet' ? (
                <motion.div
                  key={`wallet-${activeFilter}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MobileProjectWallet
                    projects={filteredProjects}
                    onOpenPhotoModal={(p) => setPreviewProject(p)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={`list-${activeFilter}`}
                  data-testid="projects-mobile-list"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-5"
                >
                  {filteredProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      variant="detailed"
                      onOpenPhotoModal={(p) => setPreviewProject(p)}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Desktop Editorial 3-Column Archive Grid */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeFilter}
            data-testid="projects-desktop-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 pb-14"
          >
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                variant="detailed"
                onOpenPhotoModal={(p) => setPreviewProject(p)}
              />
            ))}
          </motion.section>
        </AnimatePresence>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7] mb-12">
            <SearchX className="w-8 h-8 text-[#6D7D7E] mb-3" strokeWidth={1.5} />
            <p className="text-sm text-[#495C5D]">
              Belum ada proyek di kategori ini.
            </p>
          </div>
        )}

        {/* Quiet Deep Forest Teal Collaboration Banner */}
        <section className="rounded-3xl bg-[#173235] text-[#F4F1EA] border border-[#1E4044] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#E2A27E] mb-2">
              Tertarik dengan salah satu arsitektur di atas?
            </p>
            <h2 className="font-display-arch text-2xl sm:text-3xl font-bold text-[#F4F1EA] leading-tight">
              Mari diskusikan kebutuhan aplikasi Mobile, Web, atau riset AI Anda.
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D97D54] text-[#142628] text-sm font-bold hover:bg-[#E2A27E] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Mulai Diskusi</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <ProjectPhotoModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
};