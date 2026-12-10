import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS, SKILLS } from '../data/portfolio';
import {
  computeWalletDeckOrder,
  countProjectsByCategory,
  extractSpotifyEmbedUrl,
  extractYouTubeId,
  filterProjects,
  getProjectPreviewFrames,
  isSkillMatchingDiscipline,
  resolveLandingMode,
  stepCarouselIndex,
  validateContactForm,
} from './portfolio-logic';

test('resolveLandingMode defaults to editorial and accepts 3d explicitly', () => {
  assert.equal(resolveLandingMode('3d'), '3d');
  assert.equal(resolveLandingMode('editorial'), 'editorial');
  assert.equal(resolveLandingMode(null), 'editorial');
  assert.equal(resolveLandingMode(undefined), 'editorial');
  assert.equal(resolveLandingMode('unknown-mode'), 'editorial');
});

test('stepCarouselIndex wraps cleanly forward and backward', () => {
  assert.equal(stepCarouselIndex(0, 1, 4), 1);
  assert.equal(stepCarouselIndex(3, 1, 4), 0);
  assert.equal(stepCarouselIndex(0, -1, 4), 3);
  assert.equal(stepCarouselIndex(1, -5, 4), 0);
  assert.equal(stepCarouselIndex(0, 1, 0), 0);
});

test('computeWalletDeckOrder places active card at front-most slot and stacks others behind', () => {
  assert.deepEqual(computeWalletDeckOrder(3, 0), [1, 2, 0]);
  assert.deepEqual(computeWalletDeckOrder(3, 1), [2, 0, 1]);
  assert.deepEqual(computeWalletDeckOrder(3, 2), [0, 1, 2]);
  assert.deepEqual(computeWalletDeckOrder(1, 0), [0]);
  assert.deepEqual(computeWalletDeckOrder(0, 0), []);
});

test('filterProjects returns all or category-specific projects', () => {
  assert.equal(filterProjects(PROJECTS, 'ALL').length, PROJECTS.length);
  const mobile = filterProjects(PROJECTS, 'MOBILE');
  assert.equal(mobile.length, 2);
  assert.ok(mobile.every((p) => p.category === 'MOBILE'));
  assert.equal(filterProjects(PROJECTS, 'AI / ML').length, 1);
  assert.equal(filterProjects(PROJECTS, 'WEB').length, 1);
});

test('countProjectsByCategory sums accurately', () => {
  const counts = countProjectsByCategory(PROJECTS);
  assert.equal(counts.ALL, 4);
  assert.equal(counts.MOBILE + counts['AI / ML'] + counts.WEB + counts.UI, counts.ALL);
});

test('getProjectPreviewFrames deduplicates frames and respects maxFrames', () => {
  const posProject = PROJECTS.find((p) => p.id === 'pos-system')!;
  const posFrames = getProjectPreviewFrames(posProject, 4);
  assert.equal(posFrames.length, 4);
  assert.equal(new Set(posFrames).size, 4);

  const cataractProject = PROJECTS.find((p) => p.id === 'deteksi-dini')!;
  const cataractFrames = getProjectPreviewFrames(cataractProject, 4);
  assert.equal(cataractFrames.length, 1);
});

test('isSkillMatchingDiscipline matches skills to each engineering pillar accurately', () => {
  const python = SKILLS.find((s) => s.name === 'Python')!;
  const flutter = SKILLS.find((s) => s.name === 'Flutter & Dart')!;
  const nextjs = SKILLS.find((s) => s.name === 'React & Next.js')!;

  assert.equal(isSkillMatchingDiscipline(python, 'ai'), true);
  assert.equal(isSkillMatchingDiscipline(flutter, 'mobile'), true);
  assert.equal(isSkillMatchingDiscipline(flutter, 'ai'), false);
  assert.equal(isSkillMatchingDiscipline(nextjs, 'web'), true);
});

test('validateContactForm rejects empty or invalid entries and accepts valid payloads', () => {
  const invalid = validateContactForm({ name: 'A', email: 'not-an-email', message: 'hi' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Budi Santoso',
    email: 'budi@example.com',
    message: 'Halo Ahmat, saya tertarik mendiskusikan proyek aplikasi Flutter.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('extractSpotifyEmbedUrl and extractYouTubeId parse valid links safely', () => {
  assert.equal(
    extractSpotifyEmbedUrl('https://open.spotify.com/track/6mFkJmJqdDVQ1REhVfGgd1?si=abc'),
    'https://open.spotify.com/embed/track/6mFkJmJqdDVQ1REhVfGgd1?utm_source=generator&theme=0'
  );
  assert.equal(extractSpotifyEmbedUrl('https://example.com'), null);
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('invalid'), null);
});
