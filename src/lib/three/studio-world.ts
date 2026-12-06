export type StudioZoneId =
  | 'lobby'
  | 'mobile-lab'
  | 'ai-lab'
  | 'web-studio'
  | 'contact-lounge';

export interface StudioZone {
  id: StudioZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  x: number;
  z: number;
  /** Stand point where character stops comfortably in front of the desk/prop */
  standX: number;
  standZ: number;
  /** Direction character faces when arriving */
  faceAngle: number;
  radius: number;
  ctaLabel: string;
  ctaHref: string;
  secondaryProjectId?: string;
}

export interface ObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CharacterState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  walkDistance: number;
  y: number;
  vy: number;
}

export const STUDIO_BOUNDS = {
  minX: -6.1,
  maxX: 6.1,
  minZ: -4.1,
  maxZ: 4.1,
} as const;

export const CHARACTER_RADIUS = 0.36;

/**
 * Five conceptual rooms laid out across an open architectural studio floorplan
 * with wide >= 2.4m walkways connecting every station.
 */
export const STUDIO_ZONES: StudioZone[] = [
  {
    id: 'lobby',
    shortLabel: 'Lobby',
    title: 'Studio Ahmat Setiadi',
    subtitle: 'Teknik Informatika · Sistem Cerdas & Rekayasa',
    description:
      'Selamat datang di ruang kerja 3D interaktif saya. Gerakkan karakter dengan WASD / Panah atau klik denah untuk menjelajahi setiap ruang karya.',
    accentHex: '#D8A85C',
    x: 0,
    z: 0.4,
    standX: 0,
    standZ: 0.9,
    faceAngle: 0,
    radius: 1.75,
    ctaLabel: 'Tentang Saya',
    ctaHref: '/about',
  },
  {
    id: 'mobile-lab',
    shortLabel: 'Mobile Lab',
    title: 'Meja Rekayasa Mobile',
    subtitle: 'Flutter · Drift SQLite · React Native',
    description:
      'Tempat lahirnya LEXA POS (sistem kasir retail offline-first & thermal Bluetooth) serta MyMoney aplikasi pengelola keuangan real-time.',
    accentHex: '#4F8BFF',
    x: -4.1,
    z: -2.2,
    standX: -2.9,
    standZ: -1.3,
    faceAngle: -Math.PI * 0.75,
    radius: 2.05,
    ctaLabel: 'Buka POS Mobile',
    ctaHref: '/projects/pos-system',
    secondaryProjectId: 'mymoney-app',
  },
  {
    id: 'ai-lab',
    shortLabel: 'AI Lab',
    title: 'Laboratorium AI & Vision',
    subtitle: 'Python · Deep Learning · CNN',
    description:
      'Ruang riset Computer Vision untuk klasifikasi citra medis deteksi dini katarak & mata normal berbasis Convolutional Neural Network.',
    accentHex: '#D8A85C',
    x: 4.1,
    z: -2.2,
    standX: 2.9,
    standZ: -1.3,
    faceAngle: Math.PI * 0.75,
    radius: 2.05,
    ctaLabel: 'Lihat Riset CNN',
    ctaHref: '/projects/deteksi-dini',
  },
  {
    id: 'web-studio',
    shortLabel: 'Web Studio',
    title: 'Ruang Web & Otomasi Data',
    subtitle: 'Next.js · TypeScript · Scraping Engine',
    description:
      'Pengembangan antarmuka web modern dan sistem ekstraksi data otomatis berbasis Python, BeautifulSoup, dan Selenium.',
    accentHex: '#34D399',
    x: -4.1,
    z: 2.3,
    standX: -2.85,
    standZ: 1.6,
    faceAngle: -Math.PI * 0.3,
    radius: 2.0,
    ctaLabel: 'Buka Scraping Engine',
    ctaHref: '/projects/data-scraping',
  },
  {
    id: 'contact-lounge',
    shortLabel: 'Ruang Kontak',
    title: 'Meja Kolaborasi & Diskusi',
    subtitle: 'Terbuka untuk Proyek & Riset',
    description:
      'Mari wujudkan ide aplikasi mobile, web, atau proyek sistem cerdas bersama. Kirim pesan langsung atau unduh CV lengkap saya.',
    accentHex: '#F59E0B',
    x: 4.1,
    z: 2.3,
    standX: 2.85,
    standZ: 1.6,
    faceAngle: Math.PI * 0.3,
    radius: 2.0,
    ctaLabel: 'Mulai Diskusi',
    ctaHref: '/contact',
  },
];

/**
 * Physical furniture collision footprints so the character walks cleanly
 * around desks, server racks, and meeting tables without clipping through them.
 */
export const STUDIO_OBSTACLES: ObstacleBox[] = [
  // Mobile Lab L-Desk (Northwest)
  { id: 'mobile-desk', minX: -5.7, maxX: -3.45, minZ: -3.65, maxZ: -2.05 },
  // AI Lab Server Rack + Vision Holotable (Northeast)
  { id: 'ai-rack', minX: 4.65, maxX: 5.85, minZ: -3.75, maxZ: -2.35 },
  { id: 'ai-table', minX: 3.15, maxX: 4.45, minZ: -3.25, maxZ: -2.05 },
  // Web Studio Desk & Whiteboard (Southwest)
  { id: 'web-desk', minX: -5.65, maxX: -3.6, minZ: 2.05, maxZ: 3.55 },
  // Contact Lounge Meeting Table (Southeast)
  { id: 'contact-table', minX: 3.55, maxX: 5.45, minZ: 2.05, maxZ: 3.45 },
];

export const AUTO_TOUR_ORDER: StudioZoneId[] = [
  'lobby',
  'mobile-lab',
  'ai-lab',
  'contact-lounge',
  'web-studio',
];

export function getStudioZoneById(id: StudioZoneId): StudioZone {
  return STUDIO_ZONES.find((z) => z.id === id) ?? STUDIO_ZONES[0];
}

export function clampToStudioBounds(x: number, z: number): { x: number; z: number } {
  return {
    x: Math.max(STUDIO_BOUNDS.minX + CHARACTER_RADIUS, Math.min(STUDIO_BOUNDS.maxX - CHARACTER_RADIUS, x)),
    z: Math.max(STUDIO_BOUNDS.minZ + CHARACTER_RADIUS, Math.min(STUDIO_BOUNDS.maxZ - CHARACTER_RADIUS, z)),
  };
}

function collidesWithObstacle(
  x: number,
  z: number,
  obstacles: ObstacleBox[],
  radius: number
): boolean {
  for (const box of obstacles) {
    const closestX = Math.max(box.minX, Math.min(x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    if (dx * dx + dz * dz < radius * radius) {
      return true;
    }
  }
  return false;
}

/**
 * Axis-separated movement solver with wall clamping and smooth furniture sliding.
 */
export function resolveCharacterMovement(
  currentX: number,
  currentZ: number,
  deltaX: number,
  deltaZ: number,
  obstacles: ObstacleBox[] = STUDIO_OBSTACLES
): { x: number; z: number; movedDistance: number } {
  let nextX = currentX;
  let nextZ = currentZ;

  // Resolve X axis first
  const clampedX = clampToStudioBounds(currentX + deltaX, currentZ).x;
  if (!collidesWithObstacle(clampedX, nextZ, obstacles, CHARACTER_RADIUS)) {
    nextX = clampedX;
  }

  // Resolve Z axis independently for smooth sliding along desks
  const clampedZ = clampToStudioBounds(nextX, currentZ + deltaZ).z;
  if (!collidesWithObstacle(nextX, clampedZ, obstacles, CHARACTER_RADIUS)) {
    nextZ = clampedZ;
  }

  const movedDistance = Math.hypot(nextX - currentX, nextZ - currentZ);
  return { x: nextX, z: nextZ, movedDistance };
}

/**
 * Detects which conceptual office zone the character is currently inside.
 */
export function findActiveStudioZone(x: number, z: number): StudioZone | null {
  let closest: StudioZone | null = null;
  let bestDistSq = Infinity;

  for (const zone of STUDIO_ZONES) {
    const dx = x - zone.standX;
    const dz = z - zone.standZ;
    const distSq = dx * dx + dz * dz;
    if (distSq <= zone.radius * zone.radius && distSq < bestDistSq) {
      bestDistSq = distSq;
      closest = zone;
    }
  }
  return closest;
}

/**
 * Computes gait-synced arm/leg angles and torso bob from cumulative distance traveled
 * so the character never appears to skate when accelerating or stopping.
 */
export function computeWalkCycleAngles(
  walkDistance: number,
  speedRatio: number
): {
  leftLeg: number;
  rightLeg: number;
  leftArm: number;
  rightArm: number;
  bodyBob: number;
} {
  const amp = Math.max(0, Math.min(1, speedRatio));
  if (amp === 0) {
    return {
      leftLeg: 0,
      rightLeg: 0,
      leftArm: 0,
      rightArm: 0,
      bodyBob: 0,
    };
  }
  const phase = walkDistance * 3.8;
  const legSwing = Math.sin(phase) * 0.68 * amp;
  const armSwing = Math.sin(phase) * 0.52 * amp;
  const bodyBob = Math.abs(Math.sin(phase)) * 0.065 * amp;

  return {
    leftLeg: legSwing,
    rightLeg: -legSwing,
    leftArm: -armSwing,
    rightArm: armSwing,
    bodyBob,
  };
}

/**
 * Shortest angular interpolation (radians) for smooth character turning.
 */
export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  const safeDt = Math.max(0, Math.min(dt, 0.08));
  return current + diff * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Projects 3D world floor coordinates onto [0..100]% coordinates for the 2D floorplan minimap.
 */
export function worldToMinimapPercent(x: number, z: number): { leftPct: number; topPct: number } {
  const width = STUDIO_BOUNDS.maxX - STUDIO_BOUNDS.minX;
  const depth = STUDIO_BOUNDS.maxZ - STUDIO_BOUNDS.minZ;
  const leftPct = Math.max(4, Math.min(96, ((x - STUDIO_BOUNDS.minX) / width) * 100));
  const topPct = Math.max(6, Math.min(94, ((z - STUDIO_BOUNDS.minZ) / depth) * 100));
  return { leftPct, topPct };
}

export type StudioCameraMode = 'overview' | 'tpp';

/**
 * Converts local forward/right player input into normalized world XZ movement
 * relative to the active camera yaw (yaw = 0 looks straight North along -Z).
 */
export function computeCameraRelativeMove(
  forwardInput: number,
  rightInput: number,
  cameraYaw: number
): { moveX: number; moveZ: number } {
  if (forwardInput === 0 && rightInput === 0) {
    return { moveX: 0, moveZ: 0 };
  }
  const fwdX = -Math.sin(cameraYaw);
  const fwdZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  const rawX = fwdX * forwardInput + rightX * rightInput;
  const rawZ = fwdZ * forwardInput + rightZ * rightInput;
  const len = Math.hypot(rawX, rawZ);
  if (len < 1e-6) {
    return { moveX: 0, moveZ: 0 };
  }
  return { moveX: rawX / len, moveZ: rawZ / len };
}

export interface TppCameraPose {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

/**
 * Computes a PUBG-style over-the-right-shoulder third-person camera position and aim target,
 * softly clamped inside the studio's cutaway north/west walls so the player's view is never occluded.
 */
export function computeTppCameraPose(
  charX: number,
  charZ: number,
  charY: number,
  cameraYaw: number,
  cameraPitch: number
): TppCameraPose {
  const clampedPitch = Math.max(-0.18, Math.min(0.58, cameraPitch));
  const fwdX = -Math.sin(cameraYaw);
  const fwdZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  const shoulderOffset = 0.54;
  const followDistance = 3.05;
  const horizontalDist = Math.cos(clampedPitch) * followDistance;
  const verticalOffset = Math.sin(clampedPitch) * followDistance;

  const anchorX = charX + rightX * shoulderOffset;
  const anchorZ = charZ + rightZ * shoulderOffset;
  const anchorY = charY + 1.38;

  // Place camera behind the right shoulder, clamped inside cutaway walls (x >= -6.1, z >= -4.15)
  const rawCamX = anchorX - fwdX * horizontalDist;
  const rawCamZ = anchorZ - fwdZ * horizontalDist;
  const camX = Math.max(STUDIO_BOUNDS.minX + 0.05, Math.min(STUDIO_BOUNDS.maxX + 1.2, rawCamX));
  const camZ = Math.max(STUDIO_BOUNDS.minZ + 0.05, Math.min(STUDIO_BOUNDS.maxZ + 1.6, rawCamZ));
  const camY = Math.max(0.85, Math.min(3.8, anchorY + 0.42 + verticalOffset));

  // Look smoothly ahead past the right shoulder along the camera aim direction
  const lookAheadDist = 5.5;
  const lookX = anchorX + fwdX * lookAheadDist;
  const lookZ = anchorZ + fwdZ * lookAheadDist;
  const lookY = Math.max(0.4, anchorY - Math.sin(clampedPitch) * 1.45);

  return { camX, camY, camZ, lookX, lookY, lookZ };
}

/**
 * Applies pointer-lock / free-look mouse movement deltas to yaw and pitch,
 * clamping extreme single-frame browser spikes so camera look stays silky smooth.
 */
export function applyMouseLookDelta(
  yaw: number,
  pitch: number,
  deltaX: number,
  deltaY: number,
  sensitivity = 0.0028
): { yaw: number; pitch: number } {
  const safeDx = Math.max(-120, Math.min(120, Number.isFinite(deltaX) ? deltaX : 0));
  const safeDy = Math.max(-120, Math.min(120, Number.isFinite(deltaY) ? deltaY : 0));
  const nextYaw = yaw - safeDx * sensitivity;
  const nextPitch = Math.max(-0.16, Math.min(0.52, pitch + safeDy * sensitivity * 0.82));
  return { yaw: nextYaw, pitch: nextPitch };
}

/**
 * Converts camera yaw radians (0 = North, -PI/2 = East, PI = South, +PI/2 = West)
 * into normalized compass heading degrees in [0, 360).
 */
export function computeCompassHeadingDeg(cameraYaw: number): number {
  const rawDeg = (-cameraYaw * 180) / Math.PI;
  const norm = ((rawDeg % 360) + 360) % 360;
  return norm === 360 ? 0 : norm;
}

const CARDINAL_LABELS = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'] as const;

/**
 * Maps a [0, 360) compass heading to an Indonesian 8-point cardinal abbreviation.
 */
export function getCardinalLabel(headingDeg: number): string {
  const norm = ((headingDeg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  return CARDINAL_LABELS[idx];
}

export interface AnalogStickOutput {
  knobX: number;
  knobY: number;
  forward: number;
  right: number;
}

/**
 * Converts a pointer offset (dx, dy) from a circular virtual analog stick center
 * into a clamped knob offset and deadzone-filtered (forward, right) movement vector in [-1, 1].
 */
export function computeAnalogStickVector(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = 0.14
): AnalogStickOutput {
  const safeRadius = Math.max(1, maxRadius);
  const safeDx = Number.isFinite(dx) ? dx : 0;
  const safeDy = Number.isFinite(dy) ? dy : 0;
  const dist = Math.hypot(safeDx, safeDy);

  if (dist < 1e-6) {
    return { knobX: 0, knobY: 0, forward: 0, right: 0 };
  }

  const clampedDist = Math.min(dist, safeRadius);
  const ux = safeDx / dist;
  const uy = safeDy / dist;
  const knobX = ux * clampedDist;
  const knobY = uy * clampedDist;

  const normalizedMag = clampedDist / safeRadius;
  if (normalizedMag <= deadzone) {
    return { knobX, knobY, forward: 0, right: 0 };
  }

  const scaledMag = Math.min(1, (normalizedMag - deadzone) / (1 - deadzone));
  return {
    knobX,
    knobY,
    // Dragging thumb upward (negative screen dy) moves character forward (+1)
    forward: -uy * scaledMag,
    right: ux * scaledMag,
  };
}

