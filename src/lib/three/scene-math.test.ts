import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MATERIAL_FINISHES,
  SCENE_PRESETS,
  buildSynapseEdgeIndices,
  computeAdaptivePixelRatio,
  computeExplodedOffset,
  computeFibonacciSpherePoints,
  dampValue,
  detectSoftwareRendererName,
  shouldEmitStudioSnapshot,
} from './scene-math';

test('detectSoftwareRendererName flags CPU renderers and passes hardware GPUs', () => {
  assert.equal(detectSoftwareRendererName('Google SwiftShader'), true);
  assert.equal(detectSoftwareRendererName('llvmpipe (LLVM 15.0.7, 256 bits)'), true);
  assert.equal(detectSoftwareRendererName('Microsoft Basic Render Driver'), true);
  assert.equal(detectSoftwareRendererName('ANGLE (Apple, Apple M3 Pro, OpenGL 4.1)'), false);
  assert.equal(detectSoftwareRendererName('NVIDIA GeForce RTX 4080'), false);
});

test('computeAdaptivePixelRatio caps high-DPI fillrate cleanly on desktop, mobile, and software GL', () => {
  assert.equal(computeAdaptivePixelRatio(3, 1440, true), 1);
  assert.equal(computeAdaptivePixelRatio(3, 390, false), 1.25);
  assert.equal(computeAdaptivePixelRatio(1, 390, false), 1);
  assert.equal(computeAdaptivePixelRatio(2, 1440, false), 1.5);
  assert.equal(computeAdaptivePixelRatio(1.25, 1440, false), 1.25);
});

test('shouldEmitStudioSnapshot suppresses idle telemetry churn while firing on zone/tour changes', () => {
  assert.equal(
    shouldEmitStudioSnapshot({
      zoneChanged: false,
      tourChanged: false,
      needsLiveTelemetry: false,
      elapsedSinceEmitMs: 500,
      emitIntervalMs: 110,
    }),
    false
  );
  assert.equal(
    shouldEmitStudioSnapshot({
      zoneChanged: true,
      tourChanged: false,
      needsLiveTelemetry: false,
      elapsedSinceEmitMs: 0,
      emitIntervalMs: 110,
    }),
    true
  );
  assert.equal(
    shouldEmitStudioSnapshot({
      zoneChanged: false,
      tourChanged: false,
      needsLiveTelemetry: true,
      elapsedSinceEmitMs: 40,
      emitIntervalMs: 50,
    }),
    false
  );
  assert.equal(
    shouldEmitStudioSnapshot({
      zoneChanged: false,
      tourChanged: false,
      needsLiveTelemetry: true,
      elapsedSinceEmitMs: 55,
      emitIntervalMs: 50,
    }),
    true
  );
});

test('computeFibonacciSpherePoints produces exact count on target sphere radius', () => {
  const radius = 2.4;
  const pts = computeFibonacciSpherePoints(32, radius);
  assert.equal(pts.length, 32);
  for (const p of pts) {
    const r = Math.hypot(p.x, p.y, p.z);
    assert.ok(Math.abs(r - radius) < 1e-6, `Expected radius ${radius}, got ${r}`);
  }
  assert.deepEqual(computeFibonacciSpherePoints(0, radius), []);
});

test('buildSynapseEdgeIndices respects distance threshold and degree cap', () => {
  const pts = computeFibonacciSpherePoints(24, 2.0);
  const edges = buildSynapseEdgeIndices(pts, 1.35, 3);
  assert.ok(edges.length > 0);
  const counts = new Map<number, number>();
  for (const [a, b] of edges) {
    assert.ok(a < b);
    counts.set(a, (counts.get(a) ?? 0) + 1);
    counts.set(b, (counts.get(b) ?? 0) + 1);
  }
  for (const degree of counts.values()) {
    assert.ok(degree <= 3);
  }
});

test('computeExplodedOffset clamps explode factor to [0, 1]', () => {
  assert.deepEqual(computeExplodedOffset({ x: 1, y: 0, z: -1 }, -0.5, 2), { x: 0, y: 0, z: -0 });
  assert.deepEqual(computeExplodedOffset({ x: 1, y: 0.5, z: 0 }, 0.5, 2), { x: 1, y: 0.5, z: 0 });
  assert.deepEqual(computeExplodedOffset({ x: 1, y: 0.5, z: 0 }, 1.8, 2), { x: 2, y: 1, z: 0 });
});

test('dampValue approaches target monotonically without overshooting', () => {
  const next = dampValue(0, 10, 6, 1 / 60);
  assert.ok(next > 0 && next < 10);
  const settled = dampValue(9.99, 10, 6, 0.1);
  assert.ok(settled > 9.99 && settled <= 10);
});

test('every material finish maintains >= 0.25 roughness contrast between chassis and metal', () => {
  for (const finish of Object.values(MATERIAL_FINISHES)) {
    const delta = Math.abs(finish.chassisRoughness - finish.primaryRoughness);
    assert.ok(delta >= 0.25, `Finish ${finish.id} roughness contrast too low: ${delta}`);
  }
  assert.equal(Object.keys(SCENE_PRESETS).length, 4);
});
