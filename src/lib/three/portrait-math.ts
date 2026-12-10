export interface PortraitPoseInput {
  pointerX: number; // normalized [-1, 1]
  pointerY: number; // normalized [-1, 1]
  dragYaw: number; // radians
  dragPitch: number; // radians
  activePillarIdx: number; // 0, 1, 2
  elapsedSec: number;
  tiltBias?: number; // optional subtle curiosity head-roll bias [-1, 1]
  isIdle?: boolean;
}

export interface PortraitPoseTarget {
  headYaw: number;
  headPitch: number;
  headRoll: number;
  bodyYaw: number;
  bodyPitch: number;
  bodyRoll: number;
  breathingY: number;
  breathingX: number;
  eyeYaw: number;
  eyePitch: number;
  browLiftL: number;
  browLiftR: number;
  ringTiltX: number;
  ringTiltZ: number;
  blinkScaleY: number;
}

export interface SpringScalarState {
  value: number;
  velocity: number;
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
 * Second-order spring-damper integrator with sub-stepping for organic human
 * inertia: starts smoothly from rest (zero robotic snap), accelerates naturally,
 * and settles softly without jitter even under variable frame deltas.
 */
export function stepSpringScalar(
  state: SpringScalarState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringScalarState {
  const clampedDt = clampPortrait(dt, 0.001, 0.06);
  const subSteps = clampedDt > 0.02 ? 2 : 1;
  const h = clampedDt / subSteps;

  let value = state.value;
  let velocity = state.velocity;

  for (let i = 0; i < subSteps; i += 1) {
    const force = (target - value) * stiffness;
    const dampForce = velocity * damping;
    const accel = force - dampForce;
    velocity += accel * h;
    value += velocity * h;
  }

  return { value, velocity };
}

/**
 * Natural organic blink envelope: eyes stay open most of the time, execute a
 * crisp ~160ms blink every ~4.2s, and occasionally perform a lifelike quick
 * double-blink roughly once every 3 cycles (~12.6s).
 */
export function computeBlinkScale(
  elapsedSec: number,
  extraBlinkProgress = 0
): number {
  const cycle = 4.2;
  const cycleIdx = Math.floor(Math.max(0, elapsedSec) / cycle);
  const phase = ((elapsedSec % cycle) + cycle) % cycle;
  const blinkStart = 3.82;
  const blinkDuration = 0.16;

  let closeFactor = 0;

  if (phase >= blinkStart && phase <= blinkStart + blinkDuration) {
    const t = (phase - blinkStart) / blinkDuration;
    closeFactor = Math.sin(t * Math.PI);
  } else if (cycleIdx % 3 === 2) {
    // Occasional soft follow-up double-blink right after the primary blink
    const secondStart = 4.02;
    const secondDuration = 0.14;
    if (phase >= secondStart && phase <= secondStart + secondDuration) {
      const t = (phase - secondStart) / secondDuration;
      closeFactor = Math.sin(t * Math.PI) * 0.86;
    }
  }

  if (extraBlinkProgress > 0 && extraBlinkProgress < 1) {
    closeFactor = Math.max(closeFactor, Math.sin(extraBlinkProgress * Math.PI) * 0.92);
  }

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
 * Computes lifelike, human-biomechanical 3D portrait targets from gaze direction,
 * manual orbit drag, active portfolio pillar, natural asymmetric breathing,
 * curiosity head tilt, eye-lead saccades, and subtle eyebrow micro-expressions.
 */
export function computePortraitPoseTargets(
  input: PortraitPoseInput
): PortraitPoseTarget {
  const px = clampPortrait(input.pointerX, -1, 1);
  const py = clampPortrait(input.pointerY, -1, 1);
  const t = input.elapsedSec;
  const stance =
    PILLAR_STANCES[input.activePillarIdx] ?? PILLAR_STANCES[0];

  // Multi-harmonic organic micro-motion (never repeats robotically)
  const organicYaw =
    Math.sin(t * 0.53) * 0.022 + Math.sin(t * 1.17 + 1.3) * 0.011;
  const organicPitch =
    Math.sin(t * 0.41 + 0.7) * 0.014 + Math.cos(t * 0.97) * 0.007;
  const organicRoll =
    Math.sin(t * 0.37 + 2.1) * 0.018 + Math.sin(t * 0.83 + 0.4) * 0.008;

  // Natural asymmetric human breathing (gentle chest expansion + calm exhale pause)
  const breathRaw = 0.5 + 0.5 * Math.sin(t * 1.35 - Math.PI / 2);
  const breathCurve = Math.pow(breathRaw, 1.45) * 2 - 1; // [-1, 1]
  const breathingY = breathCurve * 0.013;
  const breathingX = Math.sin(t * 0.44 + 0.5) * 0.008;

  const clampedDragYaw = clampPortrait(input.dragYaw, -0.78, 0.78);
  const clampedDragPitch = clampPortrait(input.dragPitch, -0.24, 0.26);

  // Shoulders & torso subtly turn, lean, and shift weight with the gaze
  const bodyYaw = clampPortrait(
    stance.bodyYaw + px * 0.14 + clampedDragYaw + organicYaw,
    -0.86,
    0.86
  );
  const bodyPitch = clampPortrait(
    py * 0.042 + breathCurve * 0.014 + clampedDragPitch * 0.18,
    -0.1,
    0.1
  );
  const bodyRoll = clampPortrait(
    -px * 0.032 + organicRoll * 0.75,
    -0.08,
    0.08
  );

  // Head follows gaze attentively with natural curiosity tilt (roll) and
  // subtle counter-nod against breathing so eyes stay organically stabilized.
  // Three.js +X right-hand rule: negative X tilts face UP, positive tilts DOWN.
  const tiltBias = clampPortrait(input.tiltBias ?? 0, -1, 1);
  const headYaw = clampPortrait(
    px * 0.24 + organicYaw * 0.75,
    -0.36,
    0.36
  );
  const headPitch = clampPortrait(
    py * 0.15 +
      clampedDragPitch * 0.45 +
      organicPitch -
      breathCurve * 0.007,
    -0.25,
    0.25
  );
  // Real humans gently tilt their head when looking sideways/upward with curiosity
  const headRoll = clampPortrait(
    -px * 0.068 - px * py * 0.035 + tiltBias * 0.055 + organicRoll,
    -0.14,
    0.14
  );

  // Eyes dart slightly ahead of head rotation (saccadic eye-lead)
  const eyeYaw = clampPortrait(px * 0.19, -0.22, 0.22);
  const eyePitch = clampPortrait(py * 0.14, -0.16, 0.16);

  // Subtle eyebrow micro-expression: lift gently when looking up or curiously
  const curiosityBoost =
    (input.isIdle ? 0.0035 : 0) + Math.max(0, -py) * 0.011 + Math.abs(px) * 0.003;
  const focusDip = Math.max(0, py) * 0.0035;
  const browLiftL = clampPortrait(
    curiosityBoost - focusDip + Math.max(0, px) * 0.0025,
    -0.005,
    0.016
  );
  const browLiftR = clampPortrait(
    curiosityBoost - focusDip + Math.max(0, -px) * 0.0035,
    -0.005,
    0.018
  );

  return {
    headYaw,
    headPitch,
    headRoll,
    bodyYaw,
    bodyPitch,
    bodyRoll,
    breathingY,
    breathingX,
    eyeYaw,
    eyePitch,
    browLiftL,
    browLiftR,
    ringTiltX: stance.ringTiltX + py * 0.08,
    ringTiltZ: stance.ringTiltZ - px * 0.08,
    blinkScaleY: computeBlinkScale(t),
  };
}

export const IDLE_GAZE_THRESHOLD_MS = 2500;

export interface IdleGazeState {
  active: boolean;
  targetX: number;
  targetY: number;
  tiltBias: number;
  nextSwitchMs: number;
}

export interface ResolvePortraitGazeInput {
  nowMs: number;
  lastPointerActivityMs: number;
  cursorX: number;
  cursorY: number;
  dragging: boolean;
  idleState: IdleGazeState;
  thresholdMs?: number;
  rand?: () => number;
}

export interface ResolvedPortraitGaze {
  mode: 'cursor' | 'idle';
  gazeX: number;
  gazeY: number;
  tiltBias: number;
  glanceDistance: number;
  nextIdleState: IdleGazeState;
}

/**
 * Selects a lifelike, visually distinct random gaze target, subtle head-tilt
 * personality bias, and varied hold duration for autonomous idle look-around.
 */
export function pickNextIdleGazeTarget(
  currentX: number,
  currentY: number,
  rand: () => number = Math.random
): { targetX: number; targetY: number; tiltBias: number; holdMs: number } {
  let bestX = 0;
  let bestY = 0;
  let bestDist = -1;

  // ~24% chance to gently glance back near the viewer as if checking in
  const glanceBack = rand() < 0.24 && Math.hypot(currentX, currentY) > 0.35;

  if (glanceBack) {
    bestX = (rand() * 2 - 1) * 0.16;
    bestY = (rand() * 2 - 1) * 0.11;
  } else {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidateX = clampPortrait((rand() * 2 - 1) * 0.88, -0.88, 0.88);
      const candidateY = clampPortrait(rand() * 1.12 - 0.6, -0.6, 0.52);
      const dist = Math.hypot(candidateX - currentX, candidateY - currentY);
      if (dist >= 0.48) {
        bestX = candidateX;
        bestY = candidateY;
        bestDist = dist;
        break;
      }
      if (dist > bestDist) {
        bestDist = dist;
        bestX = candidateX;
        bestY = candidateY;
      }
    }
  }

  // Subtle curiosity head-tilt bias matched organically to each glance
  const tiltBias = clampPortrait((rand() * 2 - 1) * 0.85, -0.85, 0.85);
  const holdMs = Math.round(1600 + rand() * 2100);
  return { targetX: bestX, targetY: bestY, tiltBias, holdMs };
}

/**
 * Decides whether the portrait should actively track the user's cursor or
 * autonomously glance around after the cursor has stayed still for thresholdMs.
 */
export function resolvePortraitGaze(
  input: ResolvePortraitGazeInput
): ResolvedPortraitGaze {
  const thresholdMs = input.thresholdMs ?? IDLE_GAZE_THRESHOLD_MS;
  const rand = input.rand ?? Math.random;
  const cursorX = clampPortrait(input.cursorX, -1, 1);
  const cursorY = clampPortrait(input.cursorY, -1, 1);

  if (
    input.dragging ||
    input.nowMs - input.lastPointerActivityMs < thresholdMs
  ) {
    return {
      mode: 'cursor',
      gazeX: cursorX,
      gazeY: cursorY,
      tiltBias: 0,
      glanceDistance: 0,
      nextIdleState: input.idleState.active
        ? { ...input.idleState, active: false, tiltBias: 0 }
        : input.idleState,
    };
  }

  if (!input.idleState.active || input.nowMs >= input.idleState.nextSwitchMs) {
    const prevX = input.idleState.active ? input.idleState.targetX : cursorX;
    const prevY = input.idleState.active ? input.idleState.targetY : cursorY;
    const next = pickNextIdleGazeTarget(prevX, prevY, rand);
    const glanceDistance = Math.hypot(next.targetX - prevX, next.targetY - prevY);
    return {
      mode: 'idle',
      gazeX: next.targetX,
      gazeY: next.targetY,
      tiltBias: next.tiltBias,
      glanceDistance,
      nextIdleState: {
        active: true,
        targetX: next.targetX,
        targetY: next.targetY,
        tiltBias: next.tiltBias,
        nextSwitchMs: input.nowMs + next.holdMs,
      },
    };
  }

  return {
    mode: 'idle',
    gazeX: input.idleState.targetX,
    gazeY: input.idleState.targetY,
    tiltBias: input.idleState.tiltBias,
    glanceDistance: 0,
    nextIdleState: input.idleState,
  };
}

