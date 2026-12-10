export type ScenePresetId = 'overview' | 'vision' | 'mobile' | 'web';
export type MaterialFinishId = 'obsidian-gold' | 'titanium-cobalt' | 'alabaster-chrome';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface ScenePresetConfig {
  id: ScenePresetId;
  label: string;
  caption: string;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  defaultExplode: number;
  ringTilt: Vec3Tuple;
  synapseScale: number;
  corePulseSpeed: number;
}

export interface MaterialFinishConfig {
  id: MaterialFinishId;
  label: string;
  swatchHex: string;
  /** Primary brushed metal ring color */
  primaryMetalHex: number;
  primaryMetalness: number;
  primaryRoughness: number;
  /** Matte ceramic architectural body — roughness differs >= 0.45 from metal */
  chassisHex: number;
  chassisMetalness: number;
  chassisRoughness: number;
  /** Polished accent trim & synaptic core */
  accentHex: number;
  accentMetalness: number;
  accentRoughness: number;
  /** Core optical glow tint */
  emissiveHex: number;
  /** Fine orbital filament line color */
  filamentHex: number;
}

export const SCENE_PRESETS: Record<ScenePresetId, ScenePresetConfig> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    caption: 'Arsitektur Sistem Cerdas, Mobile & Web dalam keseimbangan spasial.',
    cameraPosition: { x: 0.9, y: 1.15, z: 7.6 },
    cameraTarget: { x: -1.35, y: 0.02, z: 0 },
    defaultExplode: 0.14,
    ringTilt: { x: 0.32, y: 0.18, z: -0.22 },
    synapseScale: 1.0,
    corePulseSpeed: 1.15,
  },
  vision: {
    id: 'vision',
    label: 'Computer Vision',
    caption: 'Fokus optik CNN & klasifikasi citra medis — aperture presisi tinggi.',
    cameraPosition: { x: -0.35, y: 0.55, z: 6.1 },
    cameraTarget: { x: -1.1, y: 0.06, z: 0 },
    defaultExplode: 0.0,
    ringTilt: { x: 0.08, y: 0.0, z: 0.0 },
    synapseScale: 0.88,
    corePulseSpeed: 1.65,
  },
  mobile: {
    id: 'mobile',
    label: 'Mobile Craft',
    caption: 'Lapisan arsitektur Flutter & React Native — presisi offline-first.',
    cameraPosition: { x: 4.1, y: 2.35, z: 6.2 },
    cameraTarget: { x: -1.05, y: 0.0, z: 0 },
    defaultExplode: 0.68,
    ringTilt: { x: 0.62, y: -0.35, z: 0.35 },
    synapseScale: 1.15,
    corePulseSpeed: 1.0,
  },
  web: {
    id: 'web',
    label: 'Web & Data',
    caption: 'Jaringan sinapsis Next.js & otomasi ekstraksi data terstruktur.',
    cameraPosition: { x: -3.1, y: 2.05, z: 6.7 },
    cameraTarget: { x: -1.1, y: 0.0, z: 0 },
    defaultExplode: 0.44,
    ringTilt: { x: -0.36, y: 0.55, z: 0.24 },
    synapseScale: 1.28,
    corePulseSpeed: 1.35,
  },
};

export const MATERIAL_FINISHES: Record<MaterialFinishId, MaterialFinishConfig> = {
  'obsidian-gold': {
    id: 'obsidian-gold',
    label: 'Obsidian',
    swatchHex: '#D8A85C',
    primaryMetalHex: 0x262936,
    primaryMetalness: 0.9,
    primaryRoughness: 0.24,
    chassisHex: 0x151720,
    chassisMetalness: 0.12,
    chassisRoughness: 0.74,
    accentHex: 0xd8a85c,
    accentMetalness: 0.95,
    accentRoughness: 0.16,
    emissiveHex: 0xd8a85c,
    filamentHex: 0xd8a85c,
  },
  'titanium-cobalt': {
    id: 'titanium-cobalt',
    label: 'Cobalt',
    swatchHex: '#4F8BFF',
    primaryMetalHex: 0x3b4459,
    primaryMetalness: 0.92,
    primaryRoughness: 0.2,
    chassisHex: 0x161b26,
    chassisMetalness: 0.14,
    chassisRoughness: 0.72,
    accentHex: 0x5c96ff,
    accentMetalness: 0.9,
    accentRoughness: 0.18,
    emissiveHex: 0x3b82f6,
    filamentHex: 0x7cb0ff,
  },
  'alabaster-chrome': {
    id: 'alabaster-chrome',
    label: 'Chrome',
    swatchHex: '#E8E4DA',
    primaryMetalHex: 0xd4d0c7,
    primaryMetalness: 0.92,
    primaryRoughness: 0.18,
    chassisHex: 0x2d303c,
    chassisMetalness: 0.1,
    chassisRoughness: 0.76,
    accentHex: 0xf5f0e4,
    accentMetalness: 0.95,
    accentRoughness: 0.14,
    emissiveHex: 0xf1d6a7,
    filamentHex: 0xd8d4ca,
  },
};

export function detectSoftwareRendererName(rendererString: string): boolean {
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
}

/**
 * Caps WebGL pixel ratio smartly to avoid 4x-9x fragment shader fillrate stalls
 * on high-DPI Retina/mobile screens while keeping edges visually sharp.
 */
export function computeAdaptivePixelRatio(
  devicePixelRatio: number,
  viewportWidth: number,
  isSoftwareGl: boolean
): number {
  if (isSoftwareGl) return 1;
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const cap = viewportWidth < 768 ? 1.25 : 1.5;
  return Math.min(safeDpr, cap);
}

export interface StudioSnapshotGateInput {
  zoneChanged: boolean;
  tourChanged: boolean;
  needsLiveTelemetry: boolean;
  elapsedSinceEmitMs: number;
  emitIntervalMs: number;
}

/**
 * Gates React HUD telemetry emissions so idle 3D Overview browsing triggers zero
 * unnecessary 10Hz React re-renders while POV compass/minimap stay responsive.
 */
export function shouldEmitStudioSnapshot(input: StudioSnapshotGateInput): boolean {
  if (input.zoneChanged || input.tourChanged) return true;
  if (!input.needsLiveTelemetry) return false;
  return input.elapsedSinceEmitMs >= input.emitIntervalMs;
}

export interface StudioResizeGateInput {
  prevWidth: number;
  prevHeight: number;
  nextWidth: number;
  nextHeight: number;
  isMobileViewport: boolean;
}

/**
 * Prevents WebGL canvas buffer reallocation (and single-frame flicker) from mobile
 * browser URL/address-bar collapse/expand height jitter during vertical scroll,
 * while always honoring real width/orientation changes or major height changes.
 */
export function shouldApplyStudioResize(input: StudioResizeGateInput): boolean {
  if (input.nextWidth < 2 || input.nextHeight < 2) return false;
  const dw = Math.abs(input.nextWidth - input.prevWidth);
  const dh = Math.abs(input.nextHeight - input.prevHeight);
  if (dw === 0 && dh === 0) return false;
  if (dw > 0) return true;
  if (input.isMobileViewport && dh < 140) return false;
  return true;
}

/**
 * Generates deterministic evenly-distributed points on a sphere using the
 * golden angle Fibonacci lattice.
 */
export function computeFibonacciSpherePoints(count: number, radius: number): Vec3Tuple[] {
  if (count <= 0) return [];
  const points: Vec3Tuple[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const radial = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * radial * radius,
      y: y * radius,
      z: Math.sin(theta) * radial * radius,
    });
  }
  return points;
}

/**
 * Computes radial + vertical separation offset for exploded-view assembly layers.
 */
export function computeExplodedOffset(
  baseDirection: Vec3Tuple,
  explodeFactor: number,
  layerWeight: number
): Vec3Tuple {
  const clamped = Math.max(0, Math.min(1, explodeFactor));
  const scale = clamped * layerWeight;
  return {
    x: baseDirection.x * scale,
    y: baseDirection.y * scale,
    z: baseDirection.z * scale,
  };
}

/**
 * Frame-rate independent exponential damping:
 * smooths current toward target using 1 - exp(-lambda * dt).
 */
export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Finds nearest-neighbor edges between Fibonacci sphere nodes to build
 * the architectural neural synapse lattice without visual clutter.
 */
export function buildSynapseEdgeIndices(
  points: Vec3Tuple[],
  maxDistance: number,
  maxEdgesPerNode = 3
): Array<[number, number]> {
  const edges: Array<[number, number]> = [];
  const edgeCounts = new Array<number>(points.length).fill(0);
  const maxDistSq = maxDistance * maxDistance;

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (edgeCounts[i] >= maxEdgesPerNode || edgeCounts[j] >= maxEdgesPerNode) continue;
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      const dz = points[i].z - points[j].z;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq > 0 && dSq <= maxDistSq) {
        edges.push([i, j]);
        edgeCounts[i]++;
        edgeCounts[j]++;
      }
    }
  }
  return edges;
}
