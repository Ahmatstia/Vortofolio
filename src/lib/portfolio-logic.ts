import { ContactFormData, Project, SkillItem } from '@/types';

export type ProjectFilterCategory = 'ALL' | 'WEB' | 'MOBILE' | 'UI' | 'AI / ML';
export type EngineeringDisciplineId = 'ai' | 'mobile' | 'web';
export type HomeLandingModeValue = '3d' | 'editorial';

export function resolveLandingMode(
  storedValue: string | null | undefined
): HomeLandingModeValue {
  return storedValue === 'editorial' ? 'editorial' : '3d';
}

export const PROJECT_FILTER_CATEGORIES: ProjectFilterCategory[] = [
  'ALL',
  'MOBILE',
  'AI / ML',
  'WEB',
];

export function filterProjects(
  projects: Project[],
  category: ProjectFilterCategory
): Project[] {
  if (category === 'ALL') return projects;
  return projects.filter((p) => p.category === category);
}

export function countProjectsByCategory(
  projects: Project[]
): Record<ProjectFilterCategory, number> {
  return {
    ALL: projects.length,
    WEB: projects.filter((p) => p.category === 'WEB').length,
    MOBILE: projects.filter((p) => p.category === 'MOBILE').length,
    UI: projects.filter((p) => p.category === 'UI').length,
    'AI / ML': projects.filter((p) => p.category === 'AI / ML').length,
  };
}

/**
 * Returns deduplicated preview image frames for the homepage live showcase stage
 * (primary cover + distinct gallery screenshots, capped cleanly at maxFrames).
 */
export function getProjectPreviewFrames(
  project: Project,
  maxFrames: number = 4
): string[] {
  const candidates: string[] = [
    project.image,
    ...(project.coverSlides ?? []),
    ...(project.gallery ?? []),
  ];
  const unique: string[] = [];
  for (const src of candidates) {
    if (src && !unique.includes(src)) {
      unique.push(src);
      if (unique.length >= maxFrames) break;
    }
  }
  return unique;
}

const DISCIPLINE_SKILL_CATEGORIES: Record<EngineeringDisciplineId, string[]> = {
  ai: ['AI / ML', 'Language'],
  mobile: ['Mobile', 'Backend'],
  web: ['Frontend', 'Styling', 'Automation', 'Tools'],
};

/**
 * Checks whether a skill item aligns with the currently focused engineering pillar.
 */
export function isSkillMatchingDiscipline(
  skill: SkillItem,
  disciplineId: EngineeringDisciplineId
): boolean {
  return DISCIPLINE_SKILL_CATEGORIES[disciplineId].includes(skill.category);
}

/**
 * Wraps a carousel/spotlight index cleanly forward or backward within [0, total - 1].
 */
export function stepCarouselIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

/**
 * Returns card indices ordered from back-most (slot 0, highest peek) to front-most
 * (slot total - 1, always activeIndex) for a tactile stacked Wallet card deck.
 */
export function computeWalletDeckOrder(
  total: number,
  activeIndex: number
): number[] {
  if (total <= 0) return [];
  const safeActive = stepCarouselIndex(activeIndex, 0, total);
  const order: number[] = [];
  for (let offset = 1; offset < total; offset++) {
    order.push((safeActive + offset) % total);
  }
  order.push(safeActive);
  return order;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormData, string>>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(data: ContactFormData): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormData, string>> = {};
  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim();
  const trimmedMessage = data.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Nama minimal terdiri dari 2 karakter.';
  }
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Masukkan alamat email yang valid.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Pesan minimal 10 karakter agar konteks kolaborasi jelas.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function extractSpotifyEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/track\/([a-zA-Z0-9]+)/);
  if (match) {
    return `https://open.spotify.com/embed/track/${match[1]}?utm_source=generator&theme=0`;
  }
  return null;
}

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}
