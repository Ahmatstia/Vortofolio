import * as THREE from 'three';

export interface BuiltPortraitRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftEyeLook: THREE.Group;
  rightEyeLook: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  dispose: () => void;
}

/**
 * Generates a subtle procedural matte-cotton weave bump texture for the white
 * dress shirt or diagonal twill weave for the black silk necktie.
 */
function createFabricBumpTexture(
  mode: 'cotton' | 'silk',
  anisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  if (mode === 'cotton') {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let y = 0; y < size; y += 4) ctx.fillRect(0, y, size, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let x = 0; x < size; x += 4) ctx.fillRect(x, 0, 1, size);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    for (let i = -size; i < size * 2; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates paired procedural silky hair-fiber albedo + fine directional strand
 * bump textures so overhead spotlighting breaks naturally into individual soft
 * hair fibers.
 */
function createHairStrandTextures(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Rich natural jet-black / deep obsidian base (root deep black, subtle silky mid-length sheen)
  const baseGrad = aCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#040507');
  baseGrad.addColorStop(0.45, '#0C0D11');
  baseGrad.addColorStop(0.78, '#121318');
  baseGrad.addColorStop(1, '#090A0D');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Paint ~280 fine directional hair fibers with organic gentle wave
  for (let i = 0; i < 280; i++) {
    const x = rand() * size;
    const width = 0.5 + rand() * 1.1;
    const waveAmp = (rand() - 0.5) * 2.5;
    const bright = rand();

    if (bright > 0.82) {
      aCtx.strokeStyle = `rgba(42, 40, 42, ${(0.14 + rand() * 0.18).toFixed(2)})`;
      bCtx.strokeStyle = `rgba(235, 235, 235, ${(0.28 + rand() * 0.35).toFixed(2)})`;
    } else if (bright > 0.35) {
      aCtx.strokeStyle = `rgba(18, 19, 24, ${(0.24 + rand() * 0.28).toFixed(2)})`;
      bCtx.strokeStyle = `rgba(175, 175, 175, ${(0.22 + rand() * 0.28).toFixed(2)})`;
    } else {
      aCtx.strokeStyle = `rgba(3, 4, 6, ${(0.4 + rand() * 0.38).toFixed(2)})`;
      bCtx.strokeStyle = `rgba(25, 25, 25, ${(0.35 + rand() * 0.4).toFixed(2)})`;
    }

    aCtx.lineWidth = width;
    bCtx.lineWidth = width;

    for (const ctx of [aCtx, bCtx]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + waveAmp,
        size * 0.33,
        x - waveAmp * 0.8,
        size * 0.68,
        x + waveAmp * 0.4,
        size
      );
      ctx.stroke();
    }
  }

  // Subtle overhead anisotropic hair-halo band (natural dark-silk reflection across crown)
  const halo = aCtx.createLinearGradient(0, size * 0.16, 0, size * 0.52);
  halo.addColorStop(0, 'rgba(255, 248, 240, 0)');
  halo.addColorStop(0.5, 'rgba(85, 88, 98, 0.09)');
  halo.addColorStop(1, 'rgba(255, 248, 240, 0)');
  aCtx.fillStyle = halo;
  aCtx.fillRect(0, size * 0.16, size, size * 0.36);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = anisotropy;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = anisotropy;
  bump.needsUpdate = true;

  return { albedo, bump };
}

/**
 * Generates a warm, studio-lit stylized designer-vinyl skin texture with
 * natural cheekbone warmth and sculpted jawline shading around +Z (u = 0.25).
 */
function createStylizedSkinTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#D7A07A';
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.25;
  const cy = size * 0.5;

  const glow = ctx.createRadialGradient(
    cx,
    cy - size * 0.03,
    size * 0.02,
    cx,
    cy,
    size * 0.22
  );
  glow.addColorStop(0, 'rgba(244, 206, 174, 0.36)');
  glow.addColorStop(1, 'rgba(215, 160, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  for (const dir of [-1, 1]) {
    const blush = ctx.createRadialGradient(
      cx + dir * size * 0.072,
      cy + size * 0.048,
      2,
      cx + dir * size * 0.072,
      cy + size * 0.048,
      size * 0.045
    );
    blush.addColorStop(0, 'rgba(196, 112, 86, 0.18)');
    blush.addColorStop(1, 'rgba(196, 112, 86, 0)');
    ctx.fillStyle = blush;
    ctx.fillRect(0, 0, size, size);
  }

  const chinShade = ctx.createLinearGradient(0, size * 0.62, 0, size * 0.92);
  chinShade.addColorStop(0, 'rgba(135, 82, 54, 0)');
  chinShade.addColorStop(1, 'rgba(118, 68, 44, 0.36)');
  ctx.fillStyle = chinShade;
  ctx.fillRect(0, size * 0.62, size, size * 0.3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a sleek, charismatic stylized male head (refined V-jaw taper
 * & confident proportions — editorial 3D figurine style).
 */
function createStylizedHeadGeometry(radius: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;
    const ny = vy / len;
    const nz = vz / len;

    let x = vx * 0.89;
    let y = vy * 1.06;
    let z = vz * 0.93;

    if (ny < 0) {
      const t = -ny;
      x *= 1 - Math.pow(t, 1.38) * 0.27;
      y -= Math.pow(t, 2.2) * radius * 0.04;
      if (nz > 0.12) {
        z += Math.exp(-Math.pow((ny + 0.66) / 0.28, 2)) * nz * radius * 0.065;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a soft, realistic layered hair-strand ribbon along a 3D spline.
 */
function createRealisticHairRibbonGeometry(
  points: THREE.Vector3[],
  width: number,
  thickness: number,
  options?: {
    tipSharpness?: number;
    tubularSegments?: number;
    radialSegments?: number;
    waveAmp?: number;
    waveFreq?: number;
    wavePhase?: number;
    twistRad?: number;
  }
): THREE.BufferGeometry {
  const tubularSegments = options?.tubularSegments ?? 24;
  const radialSegments = options?.radialSegments ?? 10;
  const tipSharpness = options?.tipSharpness ?? 1.45;
  const waveAmp = options?.waveAmp ?? 0.008;
  const waveFreq = options?.waveFreq ?? 1.6;
  const wavePhase = options?.wavePhase ?? 0;
  const twistRad = options?.twistRad ?? 0;

  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const side = new THREE.Vector3();
  const norm = new THREE.Vector3();
  const v = new THREE.Vector3();
  const headCenter = new THREE.Vector3(0, 0.04, -0.03);

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tangent).normalize();

    outward.copy(p).sub(headCenter);
    if (outward.lengthSq() < 1e-5) outward.set(0, 1, 0);
    outward.normalize();

    side.crossVectors(tangent, outward);
    if (side.lengthSq() < 1e-5) {
      side.set(1, 0, 0).cross(tangent);
    }
    side.normalize();
    norm.crossVectors(side, tangent).normalize();

    if (twistRad !== 0) {
      const a = twistRad * t;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sCopy = side.clone();
      const nCopy = norm.clone();
      side.copy(sCopy).multiplyScalar(ca).addScaledVector(nCopy, sa);
      norm.copy(nCopy).multiplyScalar(ca).addScaledVector(sCopy, -sa);
    }

    const wave =
      Math.sin(t * Math.PI * waveFreq + wavePhase) *
      waveAmp *
      Math.sin(t * Math.PI);
    p.addScaledVector(side, wave).addScaledVector(norm, Math.abs(wave) * 0.25);

    const rootEase = Math.min(1, 0.58 + (t / 0.18) * 0.42);
    const tipFade =
      t <= 0.28
        ? 1.0
        : Math.max(0.03, 1 - Math.pow((t - 0.28) / 0.72, tipSharpness));
    const halfW = width * 0.5 * rootEase * tipFade;
    const halfT = thickness * 0.5 * (0.68 + 0.32 * rootEase) * Math.max(0.06, tipFade);

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const angle = u * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const cup = (1 - cos * cos) * halfT * 0.42;
      const localSide = cos * halfW;
      const localNorm = sin * halfT + cup;

      v.copy(p)
        .addScaledVector(side, localSide)
        .addScaledVector(norm, localNorm);

      positions.push(v.x, v.y, v.z);
      uvs.push(u * 2.0, t);
    }
  }

  const ringStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a clean sculpted tapered brow strip along a 3D curve.
 */
function createBrowGeometry(
  points: THREE.Vector3[],
  baseRadius: number,
  tipRadius: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const tubularSegments = 14;
  const radialSegments = 8;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, p);
    const r = baseRadius * (1 - t * (1 - tipRadius / baseRadius));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegments; j++) {
      const a = (j / radialSegments) * Math.PI * 2;
      v.copy(p)
        .addScaledVector(N, Math.cos(a) * r * 0.55)
        .addScaledVector(B, Math.sin(a) * r);
      positions.push(v.x, v.y, v.z);
    }
  }
  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sleek rounded-rectangular architectural eyeglasses rim tube.
 */
function createGlassesRimGeometry(
  halfW: number,
  halfH: number,
  cornerR: number,
  tubeRadius: number
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const stepsPerCorner = 5;
  const corners = [
    { cx: halfW - cornerR, cy: halfH - cornerR, start: 0 },
    { cx: -halfW + cornerR, cy: halfH - cornerR, start: Math.PI * 0.5 },
    { cx: -halfW + cornerR, cy: -halfH + cornerR, start: Math.PI },
    { cx: halfW - cornerR, cy: -halfH + cornerR, start: Math.PI * 1.5 },
  ];
  for (const c of corners) {
    for (let s = 0; s <= stepsPerCorner; s++) {
      const a = c.start + (s / stepsPerCorner) * (Math.PI * 0.5);
      pts.push(
        new THREE.Vector3(
          c.cx + Math.cos(a) * cornerR,
          c.cy + Math.sin(a) * cornerR,
          0
        )
      );
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, 44, tubeRadius, 8, true);
}

/**
 * Creates a matching thin rounded-rectangular clear lens plane inside the rim.
 */
function createGlassesLensGeometry(
  halfW: number,
  halfH: number,
  cornerR: number
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-halfW + cornerR, -halfH);
  s.lineTo(halfW - cornerR, -halfH);
  s.quadraticCurveTo(halfW, -halfH, halfW, -halfH + cornerR);
  s.lineTo(halfW, halfH - cornerR);
  s.quadraticCurveTo(halfW, halfH, halfW - cornerR, halfH);
  s.lineTo(-halfW + cornerR, halfH);
  s.quadraticCurveTo(-halfW, halfH, -halfW, halfH - cornerR);
  s.lineTo(-halfW, -halfH + cornerR);
  s.quadraticCurveTo(-halfW, -halfH, -halfW + cornerR, -halfH);
  return new THREE.ShapeGeometry(s, 10);
}

/**
 * Builds the charismatic 3D character wearing a crisp white dress shirt with
 * folded spread collar, deep jet-black Windsor necktie + brushed-brass tie bar,
 * modern architectural eyeglasses, and natural multi-layered ribbon hair.
 */
export function buildPortraitBust(anisotropy: number): BuiltPortraitRig {
  const disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  } = { geometries: [], materials: [], textures: [] };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.textures.push(t);
    return t;
  };

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // ── Procedural Textures ────────────────────────────────────────────────────
  const skinMap = trackTex(createStylizedSkinTexture(anisotropy));
  const cottonBump = trackTex(createFabricBumpTexture('cotton', anisotropy));
  const silkBump = trackTex(createFabricBumpTexture('silk', anisotropy));
  const hairTex = createHairStrandTextures(anisotropy);
  trackTex(hairTex.albedo);
  trackTex(hairTex.bump);

  // ── High-Craft Studio PBR Materials ────────────────────────────────────────
  const headSkinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: skinMap,
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.05,
      clearcoatRoughness: 0.72,
    })
  );
  const skinSolidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd39b75,
      roughness: 0.54,
      metalness: 0.0,
    })
  );
  const skinShadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb27855,
      roughness: 0.62,
      metalness: 0.0,
    })
  );
  const hairStrandMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: hairTex.albedo,
      bumpMap: hairTex.bump,
      bumpScale: 0.016,
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.24,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(0x2a2f3a),
    })
  );
  const hairBaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0c10,
      bumpMap: hairTex.bump,
      bumpScale: 0.01,
      roughness: 0.66,
      metalness: 0.0,
    })
  );
  const browMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.7,
      metalness: 0.0,
    })
  );
  const eyeGlossMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x110e0d,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );
  const catchlightMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const smileMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6e392f,
      roughness: 0.5,
      metalness: 0.0,
    })
  );
  const glassesFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.3,
      metalness: 0.48,
    })
  );
  const glassesLensMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2f6,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f6f8,
      roughness: 0.78,
      metalness: 0.0,
      bumpMap: cottonBump,
      bumpScale: 0.004,
    })
  );
  const shirtCollarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfcfdfe,
      roughness: 0.7,
      metalness: 0.0,
      bumpMap: cottonBump,
      bumpScale: 0.0025,
    })
  );
  const shirtCreaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbec7d2,
      roughness: 0.85,
      metalness: 0.0,
    })
  );
  const tieMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b0d11,
      roughness: 0.56,
      metalness: 0.02,
      bumpMap: silkBump,
      bumpScale: 0.005,
      sheen: 0.22,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0x282f3a),
    })
  );
  const tieDimpleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x040507,
      roughness: 0.84,
      metalness: 0.0,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdcb46a,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.38,
      clearcoatRoughness: 0.18,
    })
  );
  const terracottaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd97d54,
      roughness: 0.36,
      metalness: 0.1,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
    })
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. CRISP TAILORED WHITE DRESS SHIRT TORSO, SHARP COLLAR & JET-BLACK TIE
  // ═══════════════════════════════════════════════════════════════════════════
  const torsoProfile = [
    new THREE.Vector2(0.0, -1.26),
    new THREE.Vector2(0.54, -1.26),
    new THREE.Vector2(0.59, -0.82),
    new THREE.Vector2(0.65, -0.42),
    new THREE.Vector2(0.64, -0.2),
    new THREE.Vector2(0.45, -0.075),
    new THREE.Vector2(0.21, -0.03),
    new THREE.Vector2(0.0, -0.03),
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoProfile, 44));
  torsoGeo.scale(1.06, 1.0, 0.48);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);

  for (const dir of [-1, 1]) {
    const shoulder = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.23, 24, 18)),
      shirtMat
    );
    shoulder.scale.set(1.06, 0.82, 0.78);
    shoulder.position.set(dir * 0.56, -0.255, -0.01);
    shoulder.rotation.z = -dir * 0.24;
    shoulder.castShadow = true;
    shoulder.receiveShadow = true;
    bodyGroup.add(shoulder);

    const sleeve = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.185, 0.78, 10, 20)),
      shirtMat
    );
    sleeve.position.set(dir * 0.66, -0.74, -0.015);
    sleeve.rotation.z = dir * 0.08;
    sleeve.castShadow = true;
    sleeve.receiveShadow = true;
    bodyGroup.add(sleeve);

    const seamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.21, -0.048, 0.02),
      new THREE.Vector3(dir * 0.44, -0.1, 0.01),
      new THREE.Vector3(dir * 0.61, -0.19, -0.01),
    ]);
    const seam = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(seamCurve, 12, 0.007, 6, false)),
      shirtCreaseMat
    );
    bodyGroup.add(seam);
  }

  const placket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.98, 0.018)),
    shirtCollarMat
  );
  placket.position.set(0, -0.68, 0.312);
  bodyGroup.add(placket);

  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-0.13, 0.125);
  pocketShape.lineTo(0.13, 0.125);
  pocketShape.lineTo(0.13, -0.09);
  pocketShape.lineTo(0.0, -0.14);
  pocketShape.lineTo(-0.13, -0.09);
  pocketShape.closePath();

  const pocketGeo = trackGeo(
    new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  );
  const pocketMesh = new THREE.Mesh(pocketGeo, shirtCollarMat);
  pocketMesh.position.set(0.32, -0.57, 0.298);
  pocketMesh.rotation.y = 0.25;
  bodyGroup.add(pocketMesh);

  const pocketHem = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.265, 0.014, 0.016)),
    shirtCreaseMat
  );
  pocketHem.position.set(0.32, -0.448, 0.307);
  pocketHem.rotation.y = 0.25;
  bodyGroup.add(pocketHem);

  const penBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.115, 12)),
    terracottaMat
  );
  penBody.position.set(0.255, -0.415, 0.315);
  penBody.rotation.z = 0.08;
  bodyGroup.add(penBody);

  const penClip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.009, 0.085, 0.016)),
    brassMat
  );
  penClip.position.set(0.251, -0.44, 0.326);
  penClip.rotation.z = 0.08;
  bodyGroup.add(penClip);

  const neckMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.135, 0.165, 0.33, 28)),
    skinSolidMat
  );
  neckMesh.position.set(0, 0.1, 0.01);
  neckMesh.castShadow = true;
  neckMesh.receiveShadow = true;
  bodyGroup.add(neckMesh);

  const collarBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.188, 0.214, 0.145, 32)),
    shirtCollarMat
  );
  collarBand.position.set(0, 0.005, 0.015);
  collarBand.castShadow = true;
  bodyGroup.add(collarBand);

  const collarShadowRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.216, 0.009, 10, 36)),
    shirtCreaseMat
  );
  collarShadowRing.rotation.x = Math.PI / 2;
  collarShadowRing.position.set(0, -0.068, 0.015);
  bodyGroup.add(collarShadowRing);

  for (const dir of [-1, 1]) {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.088);
    wingShape.lineTo(dir * 0.23, 0.03);
    wingShape.lineTo(dir * 0.255, -0.22);
    wingShape.lineTo(dir * 0.04, -0.105);
    wingShape.closePath();

    const wingGeo = trackGeo(
      new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.02,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.005,
        bevelSegments: 3,
      })
    );
    const wingMesh = new THREE.Mesh(wingGeo, shirtCollarMat);
    wingMesh.position.set(dir * 0.034, 0.015, 0.198);
    wingMesh.rotation.y = -dir * 0.42;
    wingMesh.rotation.x = 0.24;
    wingMesh.rotation.z = dir * 0.04;
    wingMesh.castShadow = true;
    bodyGroup.add(wingMesh);

    const wingShadow = new THREE.Mesh(wingGeo, shirtCreaseMat);
    wingShadow.position.set(dir * 0.034, 0.002, 0.186);
    wingShadow.rotation.copy(wingMesh.rotation);
    bodyGroup.add(wingShadow);
  }

  // ── SIGNATURE DEEP JET-BLACK WINDSOR NECKTIE + BRUSHED-GOLD TIE BAR ───────
  const knotShape = new THREE.Shape();
  knotShape.moveTo(-0.084, 0.068);
  knotShape.lineTo(0.084, 0.068);
  knotShape.lineTo(0.052, -0.072);
  knotShape.lineTo(-0.052, -0.072);
  knotShape.closePath();

  const knotGeo = trackGeo(
    new THREE.ExtrudeGeometry(knotShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 4,
    })
  );
  knotGeo.center();
  const knotMesh = new THREE.Mesh(knotGeo, tieMat);
  knotMesh.position.set(0, -0.115, 0.28);
  knotMesh.rotation.x = -0.16;
  knotMesh.castShadow = true;
  bodyGroup.add(knotMesh);

  const tieDimple = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.006, 0.014, 0.085, 8)),
    tieDimpleMat
  );
  tieDimple.scale.set(0.7, 1, 0.45);
  tieDimple.position.set(0, -0.215, 0.342);
  bodyGroup.add(tieDimple);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.048, 0.0);
  bladeShape.lineTo(0.048, 0.0);
  bladeShape.lineTo(0.108, -0.88);
  bladeShape.lineTo(0.0, -0.99);
  bladeShape.lineTo(-0.108, -0.88);
  bladeShape.closePath();

  const bladeGeo = trackGeo(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
    })
  );
  const bladePos = bladeGeo.attributes.position;
  for (let i = 0; i < bladePos.count; i++) {
    const by = bladePos.getY(i);
    const bz = bladePos.getZ(i);
    const t = Math.min(1, Math.max(0, -by / 0.96));
    const swell = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.56) * 0.078;
    bladePos.setZ(i, bz + swell);
  }
  bladePos.needsUpdate = true;
  bladeGeo.computeVertexNormals();

  const bladeMesh = new THREE.Mesh(bladeGeo, tieMat);
  bladeMesh.position.set(0, -0.178, 0.288);
  bladeMesh.castShadow = true;
  bodyGroup.add(bladeMesh);

  const tieClip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.145, 0.022, 0.024)),
    brassMat
  );
  tieClip.position.set(0.022, -0.555, 0.386);
  bodyGroup.add(tieClip);

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. CHARISMATIC STYLIZED HEAD + ARCHITECTURAL EYEGLASSES
  // ═══════════════════════════════════════════════════════════════════════════
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.65, 0.02);
  bodyGroup.add(headGroup);

  const headRadius = 0.445;
  const headMesh = new THREE.Mesh(
    trackGeo(createStylizedHeadGeometry(headRadius)),
    headSkinMat
  );
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.084, 18, 16)),
      skinSolidMat
    );
    ear.scale.set(0.52, 1.05, 0.7);
    ear.position.set(dir * 0.39, -0.02, -0.01);
    ear.rotation.y = dir * 0.2;
    ear.castShadow = true;
    headGroup.add(ear);

    const earInner = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.045, 14, 12)),
      skinShadowMat
    );
    earInner.scale.set(0.4, 0.76, 0.48);
    earInner.position.set(dir * 0.402, -0.02, 0.01);
    headGroup.add(earInner);
  }

  const eyelids: THREE.Mesh[] = [];
  const eyeLooks: THREE.Group[] = [];
  for (const dir of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(dir * 0.136, 0.025, 0.376);
    eyeGroup.rotation.y = dir * 0.2;

    const eyeLookGroup = new THREE.Group();

    const eyeball = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.052, 22, 18)),
      eyeGlossMat
    );
    eyeball.scale.set(0.92, 0.94, 0.6);
    eyeLookGroup.add(eyeball);

    const catchMain = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0135, 12, 10)),
      catchlightMat
    );
    catchMain.position.set(0.014, 0.018, 0.03);
    eyeLookGroup.add(catchMain);

    const catchSub = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0065, 10, 8)),
      catchlightMat
    );
    catchSub.position.set(-0.013, -0.015, 0.031);
    eyeLookGroup.add(catchSub);

    eyeGroup.add(eyeLookGroup);
    eyeLooks.push(eyeLookGroup);

    const lidGeo = trackGeo(
      new THREE.SphereGeometry(
        0.058,
        20,
        14,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.56
      )
    );
    const lidMesh = new THREE.Mesh(lidGeo, skinSolidMat);
    lidMesh.scale.set(1.0, 1.04, 0.72);
    lidMesh.position.set(0, 0.005, 0.004);
    lidMesh.rotation.x = -0.92;
    eyeGroup.add(lidMesh);
    eyelids.push(lidMesh);

    headGroup.add(eyeGroup);
  }

  const brows: THREE.Mesh[] = [];
  for (const dir of [-1, 1]) {
    const lift = dir > 0 ? 0.011 : 0.0;
    const browPts = [
      new THREE.Vector3(dir * 0.058, 0.122 + lift * 0.3, 0.402),
      new THREE.Vector3(dir * 0.138, 0.139 + lift, 0.388),
      new THREE.Vector3(dir * 0.214, 0.125 + lift * 0.6, 0.348),
    ];
    const browMesh = new THREE.Mesh(
      trackGeo(createBrowGeometry(browPts, 0.015, 0.008)),
      browMat
    );
    headGroup.add(browMesh);
    brows.push(browMesh);
  }

  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.022, 0.422);
  headGroup.add(glassesGroup);

  const rimGeo = trackGeo(createGlassesRimGeometry(0.11, 0.084, 0.034, 0.011));
  const lensGeo = trackGeo(createGlassesLensGeometry(0.106, 0.08, 0.032));

  for (const dir of [-1, 1]) {
    const lensAssembly = new THREE.Group();
    lensAssembly.position.set(dir * 0.145, 0, -0.012);
    lensAssembly.rotation.y = dir * 0.15;

    lensAssembly.add(new THREE.Mesh(rimGeo, glassesFrameMat));
    lensAssembly.add(new THREE.Mesh(lensGeo, glassesLensMat));

    const hinge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.016, 0.018)),
      brassMat
    );
    hinge.position.set(dir * 0.118, 0.028, -0.004);
    lensAssembly.add(hinge);

    glassesGroup.add(lensAssembly);

    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.262, 0.028, -0.032),
      new THREE.Vector3(dir * 0.375, 0.026, -0.19),
      new THREE.Vector3(dir * 0.398, 0.018, -0.39),
      new THREE.Vector3(dir * 0.392, -0.038, -0.46),
    ]);
    glassesGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(templeCurve, 18, 0.009, 7, false)),
        glassesFrameMat
      )
    );
  }

  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.042, 0.024, 0.002),
    new THREE.Vector3(0.0, 0.034, 0.012),
    new THREE.Vector3(0.042, 0.024, 0.002),
  ]);
  glassesGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(bridgeCurve, 12, 0.0085, 8, false)),
      brassMat
    )
  );

  const nose = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.036, 16, 14)),
    skinSolidMat
  );
  nose.scale.set(0.72, 0.92, 0.82);
  nose.position.set(0, -0.06, 0.418);
  nose.rotation.x = -0.18;
  headGroup.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.072, -0.168, 0.382),
    new THREE.Vector3(-0.028, -0.182, 0.402),
    new THREE.Vector3(0.018, -0.18, 0.404),
    new THREE.Vector3(0.062, -0.165, 0.39),
    new THREE.Vector3(0.09, -0.145, 0.368),
  ]);
  headGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(smileCurve, 20, 0.0095, 8, false)),
      smileMat
    )
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. MULTI-LAYERED FLOWING HAIR (SOFT CRESCENT RIBBONS + SILKY FIBER SHADING)
  // ═══════════════════════════════════════════════════════════════════════════
  const hairGroup = new THREE.Group();
  headGroup.add(hairGroup);

  const hairCapGeo = trackGeo(
    new THREE.SphereGeometry(0.458, 44, 30, 0, Math.PI * 2, 0, Math.PI * 0.6)
  );
  const capPos = hairCapGeo.attributes.position;
  for (let i = 0; i < capPos.count; i++) {
    let hx = capPos.getX(i);
    let hy = capPos.getY(i);
    let hz = capPos.getZ(i);

    hx *= 0.935;
    hy *= 1.04;
    hz *= 0.965;

    if (hz > -0.04) {
      const frontT = Math.min(1, (hz + 0.04) / 0.42);
      const templeT = Math.min(1, Math.abs(hx) / 0.36);
      const minFrontY = 0.275 - templeT * 0.14;
      const limitY = -0.05 + frontT * (minFrontY + 0.05);
      if (hy < limitY) {
        hy = limitY;
        hz *= 0.93;
      }
    }

    const organicWave =
      Math.sin(hx * 16 + hz * 11) * 0.007 + Math.cos(hy * 14 - hx * 9) * 0.005;
    hx += organicWave * (hx >= 0 ? 1 : -1) * 0.6;
    hy += organicWave * 0.7;

    if (hy > 0.26 && hz > -0.1) {
      const dist = Math.abs(hx + 0.1);
      hy -= Math.exp(-Math.pow(dist / 0.06, 2)) * 0.036;
    }

    capPos.setXYZ(i, hx, hy, hz);
  }
  capPos.needsUpdate = true;
  hairCapGeo.computeVertexNormals();

  const hairCap = new THREE.Mesh(hairCapGeo, hairBaseMat);
  hairCap.position.set(0, 0.048, -0.025);
  hairCap.castShadow = true;
  hairCap.receiveShadow = true;
  hairGroup.add(hairCap);

  const backHair = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.382, 28, 20)),
    hairBaseMat
  );
  backHair.scale.set(0.91, 0.94, 0.72);
  backHair.position.set(0, -0.01, -0.185);
  hairGroup.add(backHair);

  const addRibbon = (
    pts: Array<[number, number, number]>,
    width: number,
    thickness: number,
    opts?: {
      tipSharpness?: number;
      waveAmp?: number;
      waveFreq?: number;
      wavePhase?: number;
      twistRad?: number;
    }
  ) => {
    const vecs = pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const mesh = new THREE.Mesh(
      trackGeo(createRealisticHairRibbonGeometry(vecs, width, thickness, opts)),
      hairStrandMat
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    hairGroup.add(mesh);
  };

  addRibbon(
    [
      [-0.1, 0.49, 0.06],
      [0.05, 0.555, 0.18],
      [0.24, 0.47, 0.26],
      [0.37, 0.3, 0.23],
      [0.41, 0.11, 0.1],
    ],
    0.19,
    0.056,
    { waveAmp: 0.012, waveFreq: 1.5, wavePhase: 0.2, twistRad: 0.18 }
  );
  addRibbon(
    [
      [-0.08, 0.48, 0.14],
      [0.09, 0.515, 0.28],
      [0.26, 0.39, 0.32],
      [0.37, 0.21, 0.25],
      [0.39, 0.05, 0.12],
    ],
    0.175,
    0.05,
    { waveAmp: 0.01, waveFreq: 1.8, wavePhase: 1.1, twistRad: 0.22 }
  );
  addRibbon(
    [
      [-0.06, 0.49, -0.04],
      [0.14, 0.525, 0.05],
      [0.34, 0.41, 0.12],
      [0.42, 0.22, 0.08],
      [0.4, 0.04, -0.02],
    ],
    0.2,
    0.054,
    { waveAmp: 0.009, waveFreq: 1.4, wavePhase: 0.7 }
  );
  addRibbon(
    [
      [0.0, 0.51, -0.14],
      [0.21, 0.49, -0.08],
      [0.38, 0.34, -0.03],
      [0.41, 0.14, -0.07],
      [0.36, -0.05, -0.11],
    ],
    0.2,
    0.052,
    { waveAmp: 0.008, waveFreq: 1.3, wavePhase: 1.9 }
  );

  addRibbon(
    [
      [-0.11, 0.485, 0.1],
      [-0.24, 0.475, 0.22],
      [-0.36, 0.34, 0.25],
      [-0.41, 0.17, 0.14],
      [-0.39, 0.03, 0.04],
    ],
    0.18,
    0.052,
    { waveAmp: 0.011, waveFreq: 1.6, wavePhase: 0.5, twistRad: -0.2 }
  );
  addRibbon(
    [
      [-0.12, 0.49, -0.02],
      [-0.29, 0.455, 0.07],
      [-0.4, 0.29, 0.09],
      [-0.41, 0.11, 0.02],
      [-0.37, -0.03, -0.05],
    ],
    0.19,
    0.05,
    { waveAmp: 0.009, waveFreq: 1.5, wavePhase: 1.4 }
  );
  addRibbon(
    [
      [-0.08, 0.5, -0.14],
      [-0.26, 0.45, -0.09],
      [-0.38, 0.28, -0.08],
      [-0.39, 0.09, -0.11],
      [-0.34, -0.08, -0.13],
    ],
    0.19,
    0.05,
    { waveAmp: 0.008, waveFreq: 1.3, wavePhase: 2.3 }
  );

  addRibbon(
    [
      [-0.09, 0.465, 0.22],
      [0.05, 0.445, 0.36],
      [0.19, 0.34, 0.395],
      [0.29, 0.22, 0.33],
    ],
    0.13,
    0.034,
    { tipSharpness: 1.25, waveAmp: 0.011, waveFreq: 1.9, wavePhase: 0.4, twistRad: 0.28 }
  );
  addRibbon(
    [
      [-0.07, 0.445, 0.26],
      [0.02, 0.385, 0.395],
      [0.11, 0.28, 0.422],
      [0.18, 0.195, 0.395],
    ],
    0.095,
    0.026,
    { tipSharpness: 1.15, waveAmp: 0.01, waveFreq: 2.0, wavePhase: 1.7, twistRad: 0.25 }
  );
  addRibbon(
    [
      [-0.04, 0.46, 0.21],
      [0.13, 0.425, 0.345],
      [0.28, 0.31, 0.355],
      [0.37, 0.175, 0.26],
    ],
    0.115,
    0.032,
    { tipSharpness: 1.3, waveAmp: 0.011, waveFreq: 1.7, wavePhase: 2.4 }
  );
  addRibbon(
    [
      [0.02, 0.495, 0.16],
      [0.21, 0.46, 0.25],
      [0.36, 0.34, 0.24],
      [0.42, 0.17, 0.14],
      [0.41, 0.05, 0.05],
    ],
    0.11,
    0.03,
    { tipSharpness: 1.2, waveAmp: 0.01, waveFreq: 1.8, wavePhase: 0.9 }
  );
  addRibbon(
    [
      [-0.08, 0.435, 0.28],
      [-0.03, 0.34, 0.408],
      [0.025, 0.23, 0.428],
      [0.06, 0.17, 0.418],
    ],
    0.062,
    0.02,
    { tipSharpness: 1.05, waveAmp: 0.009, waveFreq: 2.2, wavePhase: 0.3, twistRad: 0.3 }
  );

  addRibbon(
    [
      [-0.12, 0.455, 0.22],
      [-0.21, 0.4, 0.355],
      [-0.3, 0.285, 0.355],
      [-0.36, 0.175, 0.265],
    ],
    0.12,
    0.032,
    { tipSharpness: 1.25, waveAmp: 0.01, waveFreq: 1.8, wavePhase: 1.2, twistRad: -0.24 }
  );
  addRibbon(
    [
      [-0.11, 0.435, 0.26],
      [-0.17, 0.345, 0.39],
      [-0.23, 0.235, 0.392],
      [-0.28, 0.165, 0.345],
    ],
    0.082,
    0.024,
    { tipSharpness: 1.15, waveAmp: 0.009, waveFreq: 2.1, wavePhase: 2.6, twistRad: -0.22 }
  );
  addRibbon(
    [
      [-0.14, 0.47, 0.16],
      [-0.29, 0.42, 0.22],
      [-0.39, 0.275, 0.19],
      [-0.41, 0.12, 0.09],
    ],
    0.11,
    0.03,
    { tipSharpness: 1.25, waveAmp: 0.01, waveFreq: 1.6, wavePhase: 0.8 }
  );

  const wispySpecs: Array<{
    pts: Array<[number, number, number]>;
    w: number;
    t: number;
    phase: number;
  }> = [
    {
      pts: [
        [-0.09, 0.505, 0.06],
        [0.03, 0.578, 0.14],
        [0.18, 0.535, 0.19],
        [0.31, 0.42, 0.19],
      ],
      w: 0.088,
      t: 0.022,
      phase: 0.5,
    },
    {
      pts: [
        [-0.06, 0.51, 0.12],
        [0.08, 0.562, 0.23],
        [0.24, 0.46, 0.29],
        [0.34, 0.31, 0.28],
      ],
      w: 0.072,
      t: 0.018,
      phase: 1.6,
    },
    {
      pts: [
        [-0.12, 0.5, 0.09],
        [-0.22, 0.525, 0.16],
        [-0.34, 0.41, 0.2],
        [-0.4, 0.25, 0.17],
      ],
      w: 0.076,
      t: 0.019,
      phase: 2.3,
    },
    {
      pts: [
        [-0.05, 0.45, 0.27],
        [0.04, 0.365, 0.412],
        [0.12, 0.255, 0.426],
      ],
      w: 0.044,
      t: 0.013,
      phase: 0.9,
    },
    {
      pts: [
        [-0.02, 0.47, 0.25],
        [0.12, 0.41, 0.382],
        [0.24, 0.29, 0.39],
        [0.31, 0.19, 0.33],
      ],
      w: 0.05,
      t: 0.015,
      phase: 2.1,
    },
    {
      pts: [
        [-0.1, 0.44, 0.27],
        [-0.15, 0.34, 0.405],
        [-0.19, 0.22, 0.412],
      ],
      w: 0.042,
      t: 0.013,
      phase: 3.1,
    },
    {
      pts: [
        [-0.14, 0.46, 0.22],
        [-0.25, 0.38, 0.345],
        [-0.34, 0.24, 0.325],
      ],
      w: 0.052,
      t: 0.015,
      phase: 1.4,
    },
    {
      pts: [
        [0.37, 0.23, 0.15],
        [0.392, 0.12, 0.12],
        [0.385, 0.01, 0.09],
        [0.372, -0.06, 0.07],
      ],
      w: 0.055,
      t: 0.018,
      phase: 0.4,
    },
    {
      pts: [
        [-0.37, 0.23, 0.15],
        [-0.392, 0.12, 0.12],
        [-0.385, 0.01, 0.09],
        [-0.372, -0.06, 0.07],
      ],
      w: 0.055,
      t: 0.018,
      phase: 1.8,
    },
    {
      pts: [
        [0.04, 0.51, -0.12],
        [0.18, 0.42, -0.27],
        [0.24, 0.2, -0.34],
        [0.2, -0.04, -0.29],
      ],
      w: 0.16,
      t: 0.04,
      phase: 0.7,
    },
    {
      pts: [
        [-0.06, 0.51, -0.12],
        [-0.18, 0.42, -0.27],
        [-0.24, 0.2, -0.34],
        [-0.2, -0.04, -0.29],
      ],
      w: 0.16,
      t: 0.04,
      phase: 2.2,
    },
    {
      pts: [
        [0.0, 0.51, -0.15],
        [0.02, 0.36, -0.33],
        [0.01, 0.14, -0.37],
        [0.0, -0.08, -0.31],
      ],
      w: 0.18,
      t: 0.042,
      phase: 1.3,
    },
  ];

  for (const w of wispySpecs) {
    addRibbon(w.pts, w.w, w.t, {
      tipSharpness: 1.08,
      waveAmp: 0.012,
      waveFreq: 2.0,
      wavePhase: w.phase,
    });
  }

  return {
    root,
    bodyGroup,
    headGroup,
    leftEyelid: eyelids[0],
    rightEyelid: eyelids[1],
    leftEyeLook: eyeLooks[0],
    rightEyeLook: eyeLooks[1],
    leftBrow: brows[0],
    rightBrow: brows[1],
    dispose: () => {
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
    },
  };
}
