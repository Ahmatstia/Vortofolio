import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBlinkScale,
  computePortraitPoseTargets,
  evaluateHeadVertexProfile,
  IDLE_GAZE_THRESHOLD_MS,
  resolvePortraitGaze,
  stepSpringScalar,
} from './portrait-math';

test('evaluateHeadVertexProfile preserves bilateral symmetry and tapers jawline below cheeks', () => {
  const leftCheek = evaluateHeadVertexProfile(-0.5, -0.1, 0.85);
  const rightCheek = evaluateHeadVertexProfile(0.5, -0.1, 0.85);
  assert.ok(Math.abs(leftCheek.x + rightCheek.x) < 1e-6);
  assert.ok(Math.abs(leftCheek.y - rightCheek.y) < 1e-6);
  assert.ok(Math.abs(leftCheek.z - rightCheek.z) < 1e-6);

  const cheekWidth = Math.abs(evaluateHeadVertexProfile(0.75, 0.0, 0.66).x);
  const chinWidth = Math.abs(evaluateHeadVertexProfile(0.75, -0.78, 0.66).x);
  assert.ok(
    chinWidth < cheekWidth,
    `Expected tapered chin (${chinWidth}) to be narrower than cheek (${cheekWidth})`
  );

  const eyeCenter = evaluateHeadVertexProfile(0.29, 0.04, 0.95);
  const browCenter = evaluateHeadVertexProfile(0.29, 0.19, 0.93);
  assert.ok(
    eyeCenter.z < browCenter.z,
    'Eye socket should sit slightly recessed behind brow ridge'
  );
});

test('computeBlinkScale stays open during normal intervals and blinks smoothly inside window', () => {
  assert.equal(computeBlinkScale(0.5), 1);
  assert.equal(computeBlinkScale(2.0), 1);
  const midBlink = computeBlinkScale(3.9);
  assert.ok(midBlink >= 0.08 && midBlink <= 0.2, `Expected closed blink, got ${midBlink}`);
  assert.equal(computeBlinkScale(4.15), 1);
  // Gaze-shift transition blink pulse also closes eyelids smoothly
  const shiftBlink = computeBlinkScale(1.0, 0.5);
  assert.ok(shiftBlink < 0.25, `Expected gaze-shift blink closure, got ${shiftBlink}`);
});

test('computePortraitPoseTargets clamps extreme drags and shifts gracefully per pillar', () => {
  const extreme = computePortraitPoseTargets({
    pointerX: 5,
    pointerY: -5,
    dragYaw: 10,
    dragPitch: 10,
    activePillarIdx: 0,
    elapsedSec: 1.0,
  });
  assert.ok(extreme.bodyYaw <= 0.86 && extreme.bodyYaw >= -0.86);
  assert.ok(extreme.headYaw <= 0.36 && extreme.headYaw >= -0.36);
  assert.ok(extreme.headPitch <= 0.25 && extreme.headPitch >= -0.25);
  assert.ok(extreme.headRoll <= 0.14 && extreme.headRoll >= -0.14);

  const p0 = computePortraitPoseTargets({
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 0,
    elapsedSec: 0,
  });
  const p1 = computePortraitPoseTargets({
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 1,
    elapsedSec: 0,
  });
  assert.notEqual(p0.bodyYaw, p1.bodyYaw);
  assert.notEqual(p0.ringTiltZ, p1.ringTiltZ);
});

test('computePortraitPoseTargets tracks cursor naturally along both horizontal and vertical axes with eye lead and expressive roll', () => {
  const lookUp = computePortraitPoseTargets({
    pointerX: 0,
    pointerY: -1,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 0,
    elapsedSec: 0,
  });
  const lookDown = computePortraitPoseTargets({
    pointerX: 0,
    pointerY: 1,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 0,
    elapsedSec: 0,
  });
  // Three.js +X right-hand rule: negative X rotation tilts face UP, positive tilts face DOWN
  assert.ok(lookUp.headPitch < -0.1, `Expected negative headPitch when cursor is above, got ${lookUp.headPitch}`);
  assert.ok(lookDown.headPitch > 0.1, `Expected positive headPitch when cursor is below, got ${lookDown.headPitch}`);
  assert.ok(lookUp.eyePitch < -0.1 && lookDown.eyePitch > 0.1);
  assert.ok(lookUp.browLiftL > lookDown.browLiftL, 'Brows should lift slightly when looking upward');

  const lookLeft = computePortraitPoseTargets({
    pointerX: -1,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 0,
    elapsedSec: 0,
  });
  const lookRight = computePortraitPoseTargets({
    pointerX: 1,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    activePillarIdx: 0,
    elapsedSec: 0,
  });
  assert.ok(lookLeft.headYaw < -0.15, `Expected negative headYaw when cursor is left, got ${lookLeft.headYaw}`);
  assert.ok(lookRight.headYaw > 0.15, `Expected positive headYaw when cursor is right, got ${lookRight.headYaw}`);
  assert.ok(lookLeft.eyeYaw < -0.15 && lookRight.eyeYaw > 0.15);
  assert.notEqual(lookLeft.headRoll, lookRight.headRoll, 'Head roll should tilt subtly with horizontal gaze');
});

test('stepSpringScalar accelerates smoothly from rest and converges stably to target', () => {
  let state = { value: 0, velocity: 0 };
  const step1 = stepSpringScalar(state, 1, 42, 12, 0.016);
  const step2 = stepSpringScalar(step1, 1, 42, 12, 0.016);
  // Second-order ease-in: displacement grows smoothly as velocity builds
  assert.ok(step2.value - step1.value > step1.value, 'Spring should accelerate smoothly from rest');

  state = step2;
  for (let i = 0; i < 120; i += 1) {
    state = stepSpringScalar(state, 1, 42, 12, 0.016);
  }
  assert.ok(Math.abs(state.value - 1) < 0.01, `Expected spring convergence to 1, got ${state.value}`);
  assert.ok(Math.abs(state.velocity) < 0.05, `Expected near-zero settling velocity, got ${state.velocity}`);
});

test('resolvePortraitGaze tracks cursor while active, enters autonomous look-around after idle threshold, and resumes cursor immediately on move', () => {
  const seq = [0.6, 0.9, 0.2, 0.5, 0.7, 0.1, 0.85, 0.4];
  let idx = 0;
  const seededRand = () => seq[idx++ % seq.length];

  const initialIdle = { active: false, targetX: 0, targetY: 0, tiltBias: 0, nextSwitchMs: 0 };

  // 1. Before threshold (1.2s since pointer move): follows cursor directly
  const activeCursor = resolvePortraitGaze({
    nowMs: 1200,
    lastPointerActivityMs: 0,
    cursorX: 0.45,
    cursorY: -0.3,
    dragging: false,
    idleState: initialIdle,
    rand: seededRand,
  });
  assert.equal(activeCursor.mode, 'cursor');
  assert.equal(activeCursor.gazeX, 0.45);
  assert.equal(activeCursor.gazeY, -0.3);
  assert.equal(activeCursor.nextIdleState.active, false);

  // 2. After threshold (2.6s since last pointer move): switches to idle look-around
  const firstIdle = resolvePortraitGaze({
    nowMs: IDLE_GAZE_THRESHOLD_MS + 100,
    lastPointerActivityMs: 0,
    cursorX: 0.45,
    cursorY: -0.3,
    dragging: false,
    idleState: activeCursor.nextIdleState,
    rand: seededRand,
  });
  assert.equal(firstIdle.mode, 'idle');
  assert.equal(firstIdle.nextIdleState.active, true);
  assert.ok(firstIdle.nextIdleState.nextSwitchMs > IDLE_GAZE_THRESHOLD_MS + 1400);

  // 3. Inside hold window: holds steady on the chosen idle spot
  const holdingIdle = resolvePortraitGaze({
    nowMs: IDLE_GAZE_THRESHOLD_MS + 800,
    lastPointerActivityMs: 0,
    cursorX: 0.45,
    cursorY: -0.3,
    dragging: false,
    idleState: firstIdle.nextIdleState,
    rand: seededRand,
  });
  assert.equal(holdingIdle.mode, 'idle');
  assert.equal(holdingIdle.gazeX, firstIdle.gazeX);
  assert.equal(holdingIdle.gazeY, firstIdle.gazeY);

  // 4. Past hold window: picks a fresh, visibly distinct gaze target
  const secondIdle = resolvePortraitGaze({
    nowMs: firstIdle.nextIdleState.nextSwitchMs + 50,
    lastPointerActivityMs: 0,
    cursorX: 0.45,
    cursorY: -0.3,
    dragging: false,
    idleState: holdingIdle.nextIdleState,
    rand: seededRand,
  });
  assert.equal(secondIdle.mode, 'idle');
  assert.ok(
    Math.hypot(secondIdle.gazeX - firstIdle.gazeX, secondIdle.gazeY - firstIdle.gazeY) > 0.3,
    'Expected subsequent idle gaze target to move to a distinct direction'
  );

  // 5. Pointer moves again: immediately returns to cursor tracking
  const resumedCursor = resolvePortraitGaze({
    nowMs: secondIdle.nextIdleState.nextSwitchMs - 200,
    lastPointerActivityMs: secondIdle.nextIdleState.nextSwitchMs - 210,
    cursorX: -0.7,
    cursorY: 0.25,
    dragging: false,
    idleState: secondIdle.nextIdleState,
    rand: seededRand,
  });
  assert.equal(resumedCursor.mode, 'cursor');
  assert.equal(resumedCursor.gazeX, -0.7);
  assert.equal(resumedCursor.gazeY, 0.25);
  assert.equal(resumedCursor.nextIdleState.active, false);
});

