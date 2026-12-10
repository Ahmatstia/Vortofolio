export interface PortraitPoseInput {
  pointerX: number; // normalized [-1, 1]
  pointerY: number; // normalized [-1, 1]
  dragYaw: number; // radians
  dragPitch: number; // radians
  activePillarIdx: number; // 0, 1, 2
  elapsedSec: number;
}

export interface PortraitPoseTarget {
  headYaw: number;
  headPitch: number;
  bodyYaw: number;
  breathingY: number;
  ringTiltX: number;
  ringTiltZ: number;
  blinkScaleY: number;
}

export interface SculptedVertex3 {
  x: number;
  y: number;
  z: number;
}

export function clampPortrait(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Natural periodic blink envelope: eyes stay fully open (1.0) most of the time,
 * then execute a crisp ~160ms downward eyelid blink roughly every 4.2 seconds.
 */
export function computeBlinkScale(elapsedSec: number): number {
  const cycle = 4.2;
  const phase = ((elapsedSec % cycle) + cycle) % cycle;
  const blinkStart = 3.82;
  const blinkDuration = 0.16;

  if (phase < blinkStart || phase > blinkStart + blinkDuration) {
    return 1;
  }

  const t = (phase - blinkStart) / blinkDuration; // 0..1
  const closeFactor = Math.sin(t * Math.PI); // 0 -> 1 -> 0
  return clampPortrait(1 - closeFactor * 0.92, 0.08, 1);
}

/**
 * Pure anatomical head sculpting profile applied to a unit sphere (nx, ny, nz)
 * to shape Ahmat's oval-to-tapered V-jawline, cheekbones, subtle eye-socket
 * planes, forehead contour, and cranial back depth.
 */
export function evaluateHeadVertexProfile(
  nx: number,
  ny: number,
  nz: number
): SculptedVertex3 {
  let x = nx;
  let y = ny;
  let z = nz;

  // Base tall-oval human head proportions (not a round chibi ball)
  x *= 0.83;
  y *= 1.07;
  z *= 0.9;

  // Lower-face jawline & tapered chin sculpting (ny < 0)
  if (ny < 0) {
    const lowerT = Math.min(1, -ny);
    // Smooth taper toward the chin, narrower in front for realistic jaw
    const jawTaper = 1 - Math.pow(lowerT, 1.35) * 0.29;
    x *= jawTaper;

    // Gentle jaw angle definition around ny in [-0.55, -0.25]
    const jawAngleBand = Math.exp(-Math.pow((ny + 0.42) / 0.22, 2));
    if (nz > -0.15) {
      x *= 1 + jawAngleBand * 0.035;
    }

    // Subtle forward chin projection
    if (nz > 0.2) {
      const chinBand = Math.exp(-Math.pow((ny + 0.78) / 0.24, 2));
      z += chinBand * nz * 0.075;
    }

    // Tuck slightly under the jaw toward neck
    if (ny < -0.78 && nz < 0.15) {
      z *= 0.9;
    }
  }

  // Cranium fullness on upper back & temples (ny > 0.15)
  if (ny > 0.1) {
    const upperT = Math.min(1, (ny - 0.1) / 0.9);
    // Slightly flatter temples on the sides, fuller occipital curve in back
    const sideMask = Math.abs(nx);
    x *= 1 - sideMask * upperT * 0.04;
    if (nz < 0) {
      z *= 1 + Math.sin(upperT * Math.PI) * 0.06;
    }
  }

  // Front facial plane refinements (nz > 0.25)
  if (nz > 0.25) {
    const frontWeight = clampPortrait((nz - 0.25) / 0.75, 0, 1);

    // Subtle brow ridge fullness at ny ~ 0.19
    const browBand = Math.exp(-Math.pow((ny - 0.19) / 0.1, 2));
    z += browBand * frontWeight * 0.042;

    // Gentle orbital socket recess around left/right eyes (|nx| ~ 0.29, ny ~ 0.05)
    const eyeSocketL = Math.exp(
      -(Math.pow((nx + 0.29) / 0.16, 2) + Math.pow((ny - 0.04) / 0.11, 2))
    );
    const eyeSocketR = Math.exp(
      -(Math.pow((nx - 0.29) / 0.16, 2) + Math.pow((ny - 0.04) / 0.11, 2))
    );
    z -= (eyeSocketL + eyeSocketR) * frontWeight * 0.068;

    // Subtle malar cheekbone lift just below outer eye sockets
    const cheekL = Math.exp(
      -(Math.pow((nx + 0.42) / 0.22, 2) + Math.pow((ny + 0.15) / 0.18, 2))
    );
    const cheekR = Math.exp(
      -(Math.pow((nx - 0.42) / 0.22, 2) + Math.pow((ny + 0.15) / 0.18, 2))
    );
    z += (cheekL + cheekR) * frontWeight * 0.042;
    x += (cheekR - cheekL) * frontWeight * 0.024;

    // Gentle muzzle / mouth area projection so lips sit organically on the face
    const mouthPlane = Math.exp(
      -(Math.pow(nx / 0.34, 2) + Math.pow((ny + 0.42) / 0.22, 2))
    );
    z += mouthPlane * frontWeight * 0.045;
  }

  return { x, y, z };
}

const PILLAR_STANCES = [
  { bodyYaw: -0.08, ringTiltX: 0.36, ringTiltZ: -0.26 },
  { bodyYaw: 0.09, ringTiltX: 0.48, ringTiltZ: 0.22 },
  { bodyYaw: -0.03, ringTiltX: 0.26, ringTiltZ: 0.34 },
] as const;

/**
 * Computes calm, poised recruiter-facing 3D portrait targets from pointer gaze,
 * manual orbit drag, active portfolio pillar, and subtle natural breathing.
 */
export function computePortraitPoseTargets(
  input: PortraitPoseInput
): PortraitPoseTarget {
  const px = clampPortrait(input.pointerX, -1, 1);
  const py = clampPortrait(input.pointerY, -1, 1);
  const stance =
    PILLAR_STANCES[input.activePillarIdx] ?? PILLAR_STANCES[0];

  const idleSway = Math.sin(input.elapsedSec * 0.75) * 0.028;
  const breathingY = Math.sin(input.elapsedSec * 1.45) * 0.012;

  const clampedDragYaw = clampPortrait(input.dragYaw, -0.78, 0.78);
  const clampedDragPitch = clampPortrait(input.dragPitch, -0.24, 0.26);

  const bodyYaw = clampPortrait(
    stance.bodyYaw + px * 0.14 + clampedDragYaw + idleSway,
    -0.86,
    0.86
  );

  // Head follows cursor slightly more attentively than shoulders for lifelike presence.
  // In Three.js (+Z forward, +Y up, +X viewer-right), positive X rotation pitches face DOWN,
  // matching positive pointerY (cursor below center); negative pointerY pitches face UP.
  const headYaw = clampPortrait(px * 0.24 + idleSway * 0.65, -0.34, 0.34);
  const headPitch = clampPortrait(
    py * 0.15 + clampedDragPitch * 0.45 + Math.sin(input.elapsedSec * 0.55) * 0.014,
    -0.24,
    0.24
  );

  return {
    headYaw,
    headPitch,
    bodyYaw,
    breathingY,
    ringTiltX: stance.ringTiltX + py * 0.08,
    ringTiltZ: stance.ringTiltZ - px * 0.08,
    blinkScaleY: computeBlinkScale(input.elapsedSec),
  };
}
