import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_BOUNDS,
  STUDIO_OBSTACLES,
  STUDIO_ZONES,
  applyMouseLookDelta,
  computeAnalogStickVector,
  computeCameraRelativeMove,
  computeCompassHeadingDeg,
  computeTppCameraPose,
  computeWalkCycleAngles,
  dampAngle,
  findActiveStudioZone,
  getCardinalLabel,
  resolveCharacterMovement,
  worldToMinimapPercent,
} from './studio-world';

test('all 5 studio zones have unobstructed stand points outside obstacles', () => {
  assert.equal(STUDIO_ZONES.length, 5);
  for (const zone of STUDIO_ZONES) {
    const res = resolveCharacterMovement(zone.standX, zone.standZ, 0.01, 0.01, STUDIO_OBSTACLES);
    assert.ok(res.movedDistance > 0, `Zone ${zone.id} stand point is blocked by an obstacle`);
    const detected = findActiveStudioZone(zone.standX, zone.standZ);
    assert.equal(detected?.id, zone.id);
  }
});

test('resolveCharacterMovement clamps to studio bounds and slides cleanly along obstacles', () => {
  const outOfBounds = resolveCharacterMovement(5.6, 0, 2.0, 0);
  assert.ok(outOfBounds.x <= 6.1 - 0.36 + 1e-6);

  // Moving diagonally into the Mobile Lab desk should slide along Z while blocking X penetration
  const slide = resolveCharacterMovement(-3.05, -2.5, -0.5, 0.25);
  assert.equal(slide.x, -3.05);
  assert.ok(slide.z > -2.5);
});

test('computeWalkCycleAngles returns zero swing when idle and opposing limbs when walking', () => {
  const idle = computeWalkCycleAngles(10, 0);
  assert.equal(idle.leftLeg, 0);
  assert.equal(idle.rightLeg, 0);
  assert.equal(idle.bodyBob, 0);

  const walking = computeWalkCycleAngles(0.4, 1);
  assert.ok(Math.abs(walking.leftLeg + walking.rightLeg) < 1e-6);
  assert.ok(Math.abs(walking.leftArm + walking.rightArm) < 1e-6);
  assert.ok(walking.bodyBob >= 0);
});

test('dampAngle wraps across PI boundary via shortest rotation arc', () => {
  const next = dampAngle(Math.PI - 0.1, -Math.PI + 0.1, 10, 0.05);
  assert.ok(next > Math.PI - 0.1);
});

test('worldToMinimapPercent maps center to 50%, 50% and keeps corners inside bounds', () => {
  const center = worldToMinimapPercent(0, 0);
  assert.ok(Math.abs(center.leftPct - 50) < 0.01);
  assert.ok(Math.abs(center.topPct - 50) < 0.01);

  const corner = worldToMinimapPercent(-99, 99);
  assert.equal(corner.leftPct, 4);
  assert.equal(corner.topPct, 94);
});

test('computeCameraRelativeMove rotates WASD input by camera yaw and normalizes diagonals', () => {
  // Facing North (yaw = 0): forward moves along -Z, right moves along +X
  const northFwd = computeCameraRelativeMove(1, 0, 0);
  assert.ok(Math.abs(northFwd.moveX) < 1e-6);
  assert.ok(Math.abs(northFwd.moveZ + 1) < 1e-6);

  // Diagonal input has unit length
  const diag = computeCameraRelativeMove(1, 1, 0.7);
  assert.ok(Math.abs(Math.hypot(diag.moveX, diag.moveZ) - 1) < 1e-6);

  // Facing West (yaw = +PI/2): forward moves along -X
  const westFwd = computeCameraRelativeMove(1, 0, Math.PI / 2);
  assert.ok(Math.abs(westFwd.moveX + 1) < 1e-6);
  assert.ok(Math.abs(westFwd.moveZ) < 1e-6);
});

test('computeTppCameraPose places camera behind right shoulder and clamps inside cutaway walls', () => {
  const centerPose = computeTppCameraPose(0, 0.9, 0, 0, 0.12);
  // Facing North (-Z): camera sits South (+Z) and slightly East (+X) of character
  assert.ok(centerPose.camZ > 0.9);
  assert.ok(centerPose.camX > 0);
  assert.ok(centerPose.lookZ < 0.9);

  // Near North-West corner looking South-East: camera stays inside cutaway walls
  const cornerPose = computeTppCameraPose(-5.6, -3.6, 0, -Math.PI * 0.75, 0.1);
  assert.ok(cornerPose.camX >= STUDIO_BOUNDS.minX);
  assert.ok(cornerPose.camZ >= STUDIO_BOUNDS.minZ);
  assert.ok(cornerPose.camY >= 0.85);
});

test('applyMouseLookDelta clamps browser spikes and enforces pitch bounds', () => {
  const spiked = applyMouseLookDelta(0, 0.1, 900, 900, 0.003);
  // Spike clamped to 120px => delta yaw is -0.36 rad, not -2.7 rad
  assert.ok(Math.abs(spiked.yaw + 0.36) < 1e-6);
  assert.ok(spiked.pitch <= 0.52);

  const lookingUp = applyMouseLookDelta(0, 0, 0, -500, 0.01);
  assert.equal(lookingUp.pitch, -0.16);
});

test('computeCompassHeadingDeg and getCardinalLabel map yaw accurately to 8 directions', () => {
  assert.equal(Math.round(computeCompassHeadingDeg(0)), 0);
  assert.equal(getCardinalLabel(0), 'U');

  const east = computeCompassHeadingDeg(-Math.PI / 2);
  assert.equal(Math.round(east), 90);
  assert.equal(getCardinalLabel(east), 'T');

  const south = computeCompassHeadingDeg(Math.PI);
  assert.equal(Math.round(south), 180);
  assert.equal(getCardinalLabel(south), 'S');

  const west = computeCompassHeadingDeg(Math.PI / 2);
  assert.equal(Math.round(west), 270);
  assert.equal(getCardinalLabel(west), 'B');
});

test('computeAnalogStickVector enforces deadzone, clamps radius, and maps upward drag to forward', () => {
  const dead = computeAnalogStickVector(2, -2, 36, 0.14);
  assert.equal(dead.forward, 0);
  assert.equal(dead.right, 0);

  const up = computeAnalogStickVector(0, -80, 36);
  assert.equal(up.knobX, 0);
  assert.equal(up.knobY, -36);
  assert.ok(Math.abs(up.forward - 1) < 1e-6);
  assert.ok(Math.abs(up.right) < 1e-6);

  const diag = computeAnalogStickVector(100, 100, 36);
  assert.ok(Math.abs(Math.hypot(diag.knobX, diag.knobY) - 36) < 1e-6);
  assert.ok(diag.forward < 0 && diag.right > 0);
});
