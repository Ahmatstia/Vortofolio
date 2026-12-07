import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WINTER_AURORA_RIBBONS,
  buildAuroraRibbonGeometryData,
  buildSnowfieldData,
  computeAuroraAmbientTint,
} from './aurora-math';

test('all winter aurora ribbons sit cleanly outside the studio interior cutaway volume', () => {
  for (const spec of WINTER_AURORA_RIBBONS) {
    const mesh = buildAuroraRibbonGeometryData(spec, 32, 8);
    assert.equal(mesh.vertexCount, 33 * 9);
    assert.equal(mesh.positions.length, mesh.vertexCount * 3);
    assert.equal(mesh.uvs.length, mesh.vertexCount * 2);

    for (let i = 0; i < mesh.vertexCount; i++) {
      const x = mesh.positions[i * 3];
      const y = mesh.positions[i * 3 + 1];
      const z = mesh.positions[i * 3 + 2];

      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));

      // Interior studio floorplan is x in [-6.5, 6.5], z in [-4.5, 4.5], y in [0, 2.55]
      const clipsInterior =
        Math.abs(x) < 6.4 && Math.abs(z) < 4.4 && y < 2.6;
      assert.equal(
        clipsInterior,
        false,
        `Ribbon ${spec.id} vertex (${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}) clips inside studio interior`
      );
    }

    // Verify all indices are in bounds
    for (let j = 0; j < mesh.indices.length; j++) {
      assert.ok(mesh.indices[j] < mesh.vertexCount);
    }
  }
});

test('snowfield distribution keeps studio interior floor clear and respects vertical bounds', () => {
  const snow = buildSnowfieldData(240);
  assert.equal(snow.count, 240);
  assert.equal(snow.positions.length, 240 * 3);
  assert.equal(snow.seeds.length, 240 * 3);
  assert.equal(snow.sizes.length, 240);

  for (let i = 0; i < snow.count; i++) {
    const x = snow.positions[i * 3];
    const y = snow.positions[i * 3 + 1];
    const z = snow.positions[i * 3 + 2];
    assert.ok(y >= -0.2 && y <= 13.5);
    const lowInsideStudio = Math.abs(x) < 6.4 && Math.abs(z) < 4.4 && y < 3.1;
    assert.equal(lowInsideStudio, false);
  }
});

test('computeAuroraAmbientTint returns smooth bounded RGB values across time', () => {
  for (let t = 0; t <= 40; t += 2.5) {
    const [r, g, b] = computeAuroraAmbientTint(t);
    assert.ok(r >= 0 && r <= 1);
    assert.ok(g >= 0 && g <= 1);
    assert.ok(b >= 0 && b <= 1);
    // Cool boreal dominance: green & blue stay richer than red
    assert.ok(g > r && b > r);
  }
});
