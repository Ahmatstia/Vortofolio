/**
 * Pure mathematical helpers for the Winter Aurora Borealis 3D system.
 * Decoupled from Three.js runtime so geometry curves, color modulation, and
 * snowfall particle layouts can be unit-tested deterministically.
 */

export interface AuroraRibbonSpec {
  id: string;
  /** Arc center X in world units */
  centerX: number;
  /** Arc center Z in world units */
  centerZ: number;
  /** Horizontal radius of the sweeping curtain arc */
  radius: number;
  /** Start angle in radians (0 = +Z, PI = -Z North) */
  angleStart: number;
  /** End angle in radians */
  angleEnd: number;
  /** Base altitude Y of the luminous lower ionization edge */
  baseY: number;
  /** Vertical height of the curtain rays */
  height: number;
  /** Horizontal wave fold amplitude */
  foldAmp: number;
  /** Horizontal wave fold spatial frequency */
  foldFreq: number;
  /** Animation phase offset */
  phase: number;
  /** Animation speed multiplier */
  speed: number;
  /** Brightness / opacity weight */
  intensity: number;
  /** Primary lower-edge emerald-green RGB [0..1] */
  colorBottom: [number, number, number];
  /** Mid-curtain cyan-teal RGB [0..1] */
  colorMid: [number, number, number];
  /** High-altitude violet-rose RGB [0..1] */
  colorTop: [number, number, number];
}

export interface RibbonMeshData {
  positions: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array;
  vertexCount: number;
}

export interface SnowfieldData {
  positions: Float32Array;
  seeds: Float32Array;
  sizes: Float32Array;
  count: number;
}

/**
 * Curated 5-ribbon dual-altitude winter aurora layout:
 * - Ribbons 1..3: Sweeping northern sky crowns clearly visible both above the
 *   cutaway walls in Overview mode and arching dramatically overhead in POV mode.
 * - Ribbons 4..5: Deep Arctic horizon & flank curtains framing the snowy perimeter
 *   so the diorama sits beneath an immersive, living polar sky.
 */
export const WINTER_AURORA_RIBBONS: readonly AuroraRibbonSpec[] = [
  {
    id: 'primary-northern-arc',
    centerX: 0.2,
    centerZ: -4.8,
    radius: 13.4,
    angleStart: Math.PI * 0.56,
    angleEnd: Math.PI * 1.46,
    baseY: 0.85,
    height: 9.6,
    foldAmp: 1.85,
    foldFreq: 2.8,
    phase: 0.2,
    speed: 0.36,
    intensity: 1.15,
    colorBottom: [0.18, 1.0, 0.62],
    colorMid: [0.1, 0.88, 0.88],
    colorTop: [0.56, 0.28, 0.96],
  },
  {
    id: 'emerald-inner-veil',
    centerX: -1.1,
    centerZ: -4.2,
    radius: 9.8,
    angleStart: Math.PI * 0.64,
    angleEnd: Math.PI * 1.38,
    baseY: 1.05,
    height: 7.8,
    foldAmp: 1.45,
    foldFreq: 3.4,
    phase: 1.85,
    speed: 0.44,
    intensity: 0.96,
    colorBottom: [0.24, 1.0, 0.54],
    colorMid: [0.12, 0.92, 0.82],
    colorTop: [0.44, 0.36, 0.98],
  },
  {
    id: 'violet-high-corona',
    centerX: 1.5,
    centerZ: -5.8,
    radius: 18.6,
    angleStart: Math.PI * 0.46,
    angleEnd: Math.PI * 1.56,
    baseY: 1.9,
    height: 13.2,
    foldAmp: 2.35,
    foldFreq: 2.3,
    phase: 3.25,
    speed: 0.28,
    intensity: 0.92,
    colorBottom: [0.12, 0.98, 0.72],
    colorMid: [0.24, 0.68, 0.98],
    colorTop: [0.76, 0.28, 0.92],
  },
  {
    id: 'western-polar-curtain',
    centerX: -3.4,
    centerZ: -1.8,
    radius: 14.2,
    angleStart: Math.PI * 1.06,
    angleEnd: Math.PI * 1.68,
    baseY: 0.95,
    height: 8.8,
    foldAmp: 1.55,
    foldFreq: 3.0,
    phase: 4.5,
    speed: 0.33,
    intensity: 0.82,
    colorBottom: [0.18, 0.98, 0.66],
    colorMid: [0.14, 0.84, 0.92],
    colorTop: [0.64, 0.3, 0.94],
  },
  {
    id: 'eastern-horizon-ribbon',
    centerX: 3.2,
    centerZ: -2.0,
    radius: 14.6,
    angleStart: Math.PI * 0.32,
    angleEnd: Math.PI * 0.96,
    baseY: 0.95,
    height: 8.8,
    foldAmp: 1.55,
    foldFreq: 2.7,
    phase: 2.4,
    speed: 0.31,
    intensity: 0.8,
    colorBottom: [0.2, 0.98, 0.6],
    colorMid: [0.12, 0.88, 0.88],
    colorTop: [0.6, 0.32, 0.96],
  },
];

/**
 * Generates a curved, organically folded vertical aurora curtain strip geometry.
 * U runs [0..1] along the horizontal ribbon sweep, V runs [0..1] bottom to top.
 */
export function buildAuroraRibbonGeometryData(
  spec: AuroraRibbonSpec,
  segmentsX = 72,
  segmentsY = 14
): RibbonMeshData {
  const cols = Math.max(4, Math.floor(segmentsX));
  const rows = Math.max(2, Math.floor(segmentsY));
  const vertexCount = (cols + 1) * (rows + 1);
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  let vIdx = 0;
  let uvIdx = 0;

  for (let iy = 0; iy <= rows; iy++) {
    const v = iy / rows;
    // Slight upward magnetic tilt as curtains rise toward the zenith
    const tiltRadiusOffset = v * v * 1.4;

    for (let ix = 0; ix <= cols; ix++) {
      const u = ix / cols;
      const theta = spec.angleStart + (spec.angleEnd - spec.angleStart) * u;

      // Smooth S-curve folds along the ribbon arc so real 3D parallax is visible
      const fold =
        Math.sin(u * Math.PI * spec.foldFreq + spec.phase) * spec.foldAmp +
        Math.sin(u * Math.PI * (spec.foldFreq * 1.85) + spec.phase * 1.4) *
          (spec.foldAmp * 0.36);

      // Gentle lower-edge altitude undulation
      const edgeWave =
        Math.sin(u * Math.PI * 2.4 + spec.phase * 0.7) * 0.42 +
        Math.cos(u * Math.PI * 4.2 - spec.phase) * 0.18;

      const r = spec.radius + fold - tiltRadiusOffset;
      const x = spec.centerX + Math.sin(theta) * r;
      const z = spec.centerZ + Math.cos(theta) * r;
      const y = spec.baseY + edgeWave * (1 - v * 0.4) + v * spec.height;

      positions[vIdx++] = x;
      positions[vIdx++] = y;
      positions[vIdx++] = z;

      uvs[uvIdx++] = u;
      uvs[uvIdx++] = v;
    }
  }

  const indices = new Uint16Array(cols * rows * 6);
  let iPtr = 0;
  const stride = cols + 1;

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;

      indices[iPtr++] = a;
      indices[iPtr++] = b;
      indices[iPtr++] = c;

      indices[iPtr++] = b;
      indices[iPtr++] = d;
      indices[iPtr++] = c;
    }
  }

  return { positions, uvs, indices, vertexCount };
}

/**
 * Generates deterministic winter snowfall particle attributes surrounding the studio
 * diorama and floating softly across the starry aurora sky.
 */
export function buildSnowfieldData(
  count = 260,
  bounds: { halfWidth: number; halfDepth: number; minY: number; maxY: number } = {
    halfWidth: 18,
    halfDepth: 16,
    minY: -0.2,
    maxY: 13.5,
  }
): SnowfieldData {
  const safeCount = Math.max(1, Math.floor(count));
  const positions = new Float32Array(safeCount * 3);
  const seeds = new Float32Array(safeCount * 3);
  const sizes = new Float32Array(safeCount);

  let state = 202612;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };

  for (let i = 0; i < safeCount; i++) {
    let x = (rand() * 2 - 1) * bounds.halfWidth;
    let z = (rand() * 2 - 1) * bounds.halfDepth - 2.2;
    let y = bounds.minY + rand() * (bounds.maxY - bounds.minY);

    // Keep snow primarily outside the warm studio interior floor (or floating high above it)
    const insideStudioXZ = Math.abs(x) < 6.4 && Math.abs(z) < 4.4;
    if (insideStudioXZ && y < 3.1) {
      y = 3.2 + rand() * (bounds.maxY - 3.2);
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // [phase, fallSpeed, swayAmplitude]
    seeds[i * 3] = rand() * Math.PI * 2;
    seeds[i * 3 + 1] = 0.38 + rand() * 0.62;
    seeds[i * 3 + 2] = 0.25 + rand() * 0.65;

    // Soft varied bokeh sizes
    sizes[i] = 0.14 + rand() * 0.22;
  }

  return { positions, seeds, sizes, count: safeCount };
}

/**
 * Computes smoothly modulated arctic sky rim-light RGB [0..1] reflecting the live
 * emerald -> aqua-teal -> violet aurora wave cycle.
 */
export function computeAuroraAmbientTint(elapsedSec: number): [number, number, number] {
  const wave = 0.5 + 0.5 * Math.sin(elapsedSec * 0.28);
  const subWave = 0.5 + 0.5 * Math.sin(elapsedSec * 0.17 + 1.3);

  // Smooth blend between arctic emerald-cyan and cool boreal teal-violet
  const r = 0.24 + 0.22 * subWave;
  const g = 0.72 + 0.2 * wave - 0.12 * subWave;
  const b = 0.78 + 0.18 * (1 - wave * 0.4);

  return [
    Math.min(1, Math.max(0, r)),
    Math.min(1, Math.max(0, g)),
    Math.min(1, Math.max(0, b)),
  ];
}
