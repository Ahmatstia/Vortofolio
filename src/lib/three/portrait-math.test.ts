import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBlinkScale,
  computePortraitPoseTargets,
  evaluateHeadVertexProfile,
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
  assert.ok(extreme.headYaw <= 0.34 && extreme.headYaw >= -0.34);
  assert.ok(extreme.headPitch <= 0.24 && extreme.headPitch >= -0.24);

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

test('computePortraitPoseTargets tracks cursor naturally along both horizontal and vertical axes', () => {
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
});
