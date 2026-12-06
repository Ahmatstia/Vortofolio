'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SearchX } from 'lucide-react';
import { PROJECTS } from '@/data/portfolio';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { MobileProjectWallet } from '@/components/home/MobileProjectWallet';
import {
  PROJECT_FILTER_CATEGORIES,
  ProjectFilterCategory,
  countProjectsByCategory,
  filterProjects,
} from '@/lib/portfolio-logic';

export const ProjectsView: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>('ALL');

  const filteredProjects = filterProjects(PROJECTS, activeFilter);
  const filterCounts = countProjectsByCategory(PROJECTS);

  return (
    <div className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-16">
      {/* Page Title & Counter */}
      <section className="pb-8 border-b border-[#DDD6C7] mb-8">
        <p className="text-xs font-semibold text-[#D97D54] mb-2">
          Arsip Portofolio <span aria-hidden="true">·</span> 2025 — 2026
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="font-display-arch text-4xl sm:text-6xl font-bold text-[#142628] tracking-tight">
            Karya Pilihan
          </h1>
          <div className="flex items-center gap-2 font-mono-tabular text-sm">
            <span className="text-[#193A3C] font-bold">
              {String(filteredProjects.length).padStart(2, '0')}
            </span>
            <span className="text-[#C9C0AE]" aria-hidden="true">/</span>
            <span className="text-[#6D7D7E]">
              {String(PROJECTS.length).padStart(2, '0')} Proyek
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Segmented Filter Bar */}
      <section className="pb-8 sm:pb-10">
        <div
          role="group"
          aria-label="Filter Kategori Proyek"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAE4D7] border border-[#DDD6C7] overflow-x-auto max-w-full hide-scrollbar"
        >
          {PROJECT_FILTER_CATEGORIES.map((filter) => {
            const isSelected = activeFilter === filter;
            const label = filter === 'ALL' ? 'Semua' : filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={isSelected}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#193A3C] text-[#F4F1EA] font-semibold shadow-xs'
                    : 'text-[#495C5D] hover:text-[#142628] hover:bg-[#FAF8F3]/70'
                }`}
              >
                {label}{' '}
                <span className="font-mono-tabular opacity-85">
                  ({filterCounts[filter]})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mobile Wallet Card Pocket */}
      {filteredProjects.length > 0 && (
        <div className="md:hidden pb-8">
          <MobileProjectWallet key={activeFilter} projects={filteredProjects} />
        </div>
      )}

      {/* Desktop Project Cards Grid */}
      <AnimatePresence mode="wait">
        <motion.section
          key={activeFilter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12"
        >
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              variant="detailed"
            />
          ))}
        </motion.section>
      </AnimatePresence>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl bg-[#FAF8F3] border border-[#DDD6C7]">
          <SearchX className="w-8 h-8 text-[#6D7D7E] mb-3" strokeWidth={1.5} />
          <p className="text-sm text-[#495C5D]">
            Belum ada proyek di kategori ini.
          </p>
        </div>
      )}
    </div>
  );
};