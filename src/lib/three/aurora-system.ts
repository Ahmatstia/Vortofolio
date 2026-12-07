import * as THREE from 'three';
import {
  WINTER_AURORA_RIBBONS,
  buildAuroraRibbonGeometryData,
  buildSnowfieldData,
} from './aurora-math';

export interface WinterAuroraSystem {
  root: THREE.Group;
  windowMaterial: THREE.ShaderMaterial;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

// ── Shared GLSL Noise Helpers (Smooth Value Noise + 2-Octave FBM) ────────────
const GLSL_NOISE_CHUNK = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  v += a * vnoise(p);
  p = rot * p * 2.04 + vec2(17.1, 31.7);
  a *= 0.48;
  v += a * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  v += a * vnoise(p);
  p = rot * p * 2.03 + vec2(13.7, 29.3);
  a *= 0.5;
  v += a * vnoise(p);
  p = rot * p * 2.05 + vec2(41.2, 11.9);
  a *= 0.45;
  v += a * vnoise(p);
  return v;
}
`;

// ── 1. Arctic Starry Night Sky Dome with Overhead Aurora Glow ────────────────
const SKY_DOME_VERT = /* glsl */ `
varying vec3 vWorldDir;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_DOME_FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
varying vec3 vWorldDir;

${GLSL_NOISE_CHUNK}

void main() {
  vec3 dir = normalize(vWorldDir);
  float elev = clamp(dir.y, -0.3, 1.0);

  // Deep Arctic winter sky gradient: obsidian midnight zenith -> boreal teal-indigo horizon
  vec3 zenithCol = vec3(0.012, 0.024, 0.058);
  vec3 midSkyCol = vec3(0.022, 0.062, 0.115);
  vec3 horizonCol = vec3(0.038, 0.125, 0.165);

  float horizonMix = smoothstep(0.45, -0.04, elev);
  vec3 sky = mix(zenithCol, midSkyCol, smoothstep(0.82, 0.12, elev));
  sky = mix(sky, horizonCol, horizonMix * 0.85);

  // Soft distant atmospheric aurora wash projected onto upper sky dome
  float skyBandMask = smoothstep(-0.08, 0.14, elev) * smoothstep(0.88, 0.24, elev);
  vec2 skyProj = dir.xz / (abs(dir.y) + 0.36);

  float flowT = uTime * 0.14;
  float warp = fbm2(skyProj * 0.55 + vec2(flowT, -flowT * 0.65));
  float band1 = fbm3(vec2(skyProj.x * 0.72 + warp * 1.45, skyProj.y * 0.48 - flowT * 0.8));
  float band2 = fbm2(vec2(skyProj.x * 1.35 - flowT * 0.5, skyProj.y * 0.85 + warp * 1.2));

  float veil = smoothstep(0.36, 0.84, band1) * (0.45 + 0.55 * band2) * skyBandMask;
  // Slightly richer toward North (-Z)
  float northBias = 0.55 + 0.45 * smoothstep(0.35, -0.65, dir.z);

  vec3 emeraldWash = vec3(0.08, 0.78, 0.52);
  vec3 tealWash = vec3(0.08, 0.56, 0.74);
  vec3 violetWash = vec3(0.42, 0.22, 0.78);

  vec3 washCol = mix(emeraldWash, tealWash, smoothstep(0.05, 0.36, elev));
  washCol = mix(washCol, violetWash, smoothstep(0.32, 0.72, elev));
  sky += washCol * veil * northBias * 0.42;

  // Crisp twinkling arctic starfield above horizon
  if (elev > -0.02) {
    vec2 starUv = vec2(atan(dir.x, dir.z) * 26.0, asin(clamp(dir.y, -1.0, 1.0)) * 52.0);
    vec2 cell = floor(starUv);
    vec2 local = fract(starUv) - 0.5;
    float rnd = hash21(cell);
    if (rnd > 0.962) {
      vec2 jitter = vec2(hash21(cell + 7.3), hash21(cell + 19.1)) - 0.5;
      float d = length(local - jitter * 0.55);
      float starCore = smoothstep(0.11, 0.015, d);
      float twinkle = 0.62 + 0.38 * sin(uTime * (1.8 + fract(rnd * 73.1) * 3.4) + rnd * 91.0);
      float starVis = smoothstep(0.0, 0.14, elev) * (1.0 - veil * 0.55);
      vec3 starTint = mix(vec3(0.82, 0.92, 1.0), vec3(0.98, 0.94, 0.84), fract(rnd * 17.0));
      sky += starTint * starCore * twinkle * starVis * 0.95;
    }
  }

  gl_FragColor = vec4(sky, 1.0);
}
`;

// ── 2. Silky Volumetric-Style Flowing Aurora Borealis Curtain Shader ─────────
const AURORA_CURTAIN_VERT = /* glsl */ `
uniform float uTime;
uniform float uSpeed;
uniform float uPhase;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Fluid, organic billowing motion along the magnetic curtain (stronger toward top)
  float t = uTime * uSpeed + uPhase;
  float lift = 0.35 + 0.65 * uv.y;

  float sway1 = sin(uv.x * 8.5 + t * 1.15) * 0.78;
  float sway2 = cos(uv.x * 15.0 - t * 0.85 + uv.y * 1.6) * 0.36;
  float sway3 = sin(uv.x * 23.0 + t * 1.45 - uv.y * 2.2) * 0.14;

  // Displace smoothly perpendicular to the curtain arc
  vec2 radial = normalize(vec2(pos.x, pos.z) + vec2(0.0001));
  float radialDisp = (sway1 + sway2 + sway3) * lift;
  pos.x += radial.x * radialDisp;
  pos.z += radial.y * radialDisp;

  // Gentle vertical breathing of the luminous lower edge
  pos.y += sin(uv.x * 6.5 - t * 0.9) * 0.28 * (1.0 - uv.y * 0.45);

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const AURORA_CURTAIN_FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uSpeed;
uniform float uPhase;
uniform float uIntensity;
uniform vec3 uColorBottom;
uniform vec3 uColorMid;
uniform vec3 uColorTop;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

${GLSL_NOISE_CHUNK}

void main() {
  float t = uTime * uSpeed + uPhase;

  // Soft horizontal ribbon edge taper (zero hard seam at ribbon ends)
  float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

  // Real aurora vertical profile: crisp luminous ionization base -> feathery tapering rays upward
  float bottomEdgeWarp = (fbm2(vec2(vUv.x * 4.6 + t * 0.38, t * 0.16)) - 0.5) * 0.12;
  float yShifted = clamp(vUv.y + bottomEdgeWarp, 0.0, 1.0);

  float bottomCrisp = smoothstep(0.0, 0.085, yShifted);
  float topFeather = pow(1.0 - smoothstep(0.08, 1.0, yShifted), 1.45);

  // Domain-warped flowing plasma folds
  float foldWarp = fbm2(vec2(vUv.x * 4.2 - t * 0.26, yShifted * 0.65 + t * 0.1));

  // Anisotropic vertical velvet striations ("dancing magnetic field pillars")
  // High horizontal frequency + very low vertical frequency creates genuine silky vertical aurora streaks
  float rayX = vUv.x * 42.0 + foldWarp * 5.4 + sin(t * 0.42 + vUv.x * 6.0) * 0.85;
  float raysSilky = fbm3(vec2(rayX, yShifted * 0.48 - t * 0.32));
  float raysUltraFine = vnoise(vec2(vUv.x * 92.0 + foldWarp * 7.8 - t * 0.65, yShifted * 0.32 - t * 0.45));
  float raysBroad = fbm2(vec2(vUv.x * 11.5 + foldWarp * 2.4 - t * 0.2, yShifted * 0.45 - t * 0.18));

  // Luminous glowing ribbon edge along lower ~100km oxygen ionization rim
  float lowerCore = exp(-pow((yShifted - 0.095) / 0.072, 2.0));

  float rayStructure = smoothstep(0.14, 0.86, raysBroad * 0.45 + raysSilky * 0.4 + raysUltraFine * 0.25);
  float verticalPillars = pow(clamp(raysSilky * 0.72 + raysUltraFine * 0.36, 0.0, 1.0), 1.35);
  float shimmer = 0.82 + 0.18 * sin(vUv.x * 46.0 - t * 2.1 + foldWarp * 6.5);

  // Optical fold brightening: looking tangent along a folded curtain intensifies luminance naturally
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float ndv = abs(dot(normalize(vWorldNormal), viewDir));
  float foldLuminance = 0.76 + 0.68 * pow(1.0 - ndv, 1.35);

  // Authentic physical altitude emission spectrum:
  // Low (~100km O2) vivid mint-emerald -> mid arctic cyan-teal -> upper (~250km N2/O) luminous violet-magenta
  vec3 col = mix(uColorBottom, uColorMid, smoothstep(0.06, 0.36, yShifted));
  col = mix(col, uColorTop, smoothstep(0.30, 0.72, yShifted));
  vec3 roseCrown = vec3(0.92, 0.32, 0.82);
  col = mix(col, roseCrown, smoothstep(0.56, 0.92, yShifted) * 0.46);

  // Radiant luminous core right along the sharpest lower ionization edge
  col += vec3(0.32, 0.64, 0.48) * lowerCore * (0.55 + 0.55 * raysBroad) * 0.72;

  float density =
    edgeX *
    bottomCrisp *
    (topFeather * (0.34 + 1.05 * rayStructure + 0.55 * verticalPillars) +
      lowerCore * (0.52 + 0.58 * raysBroad));

  float alpha = clamp(density * shimmer * foldLuminance * uIntensity * 0.76, 0.0, 0.96);

  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

// ── 3. Animated Winter Aurora & Snowy Mountain Panoramic Window Shader ───────
const WINDOW_AURORA_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const WINDOW_AURORA_FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
varying vec2 vUv;

${GLSL_NOISE_CHUNK}

void main() {
  // Deep winter polar night gradient seen through studio panoramic glass
  vec3 skyTop = vec3(0.018, 0.042, 0.095);
  vec3 skyBot = vec3(0.055, 0.145, 0.195);
  vec3 col = mix(skyBot, skyTop, smoothstep(0.18, 0.95, vUv.y));

  // Flowing live aurora ribbons reflected outside the north windows
  float t = uTime * 0.32;
  float warp = fbm2(vec2(vUv.x * 3.8 + t * 0.35, vUv.y * 2.2));
  float curtainY = 0.52 + sin(vUv.x * 5.2 + t * 0.85) * 0.11 + (warp - 0.5) * 0.16;
  float dy = vUv.y - curtainY;
  float rays = fbm2(vec2(vUv.x * 18.0 + warp * 3.0 - t * 0.5, vUv.y * 2.5 - t * 0.3));
  float band = smoothstep(-0.04, 0.05, dy) * exp(-max(dy, 0.0) * 4.2) * (0.55 + 0.75 * rays);

  vec3 aurCol = mix(vec3(0.16, 1.0, 0.64), vec3(0.14, 0.85, 0.9), smoothstep(0.0, 0.18, dy));
  aurCol = mix(aurCol, vec3(0.56, 0.32, 0.96), smoothstep(0.15, 0.38, dy));
  col += aurCol * band * 0.85;

  // Soft stars
  vec2 sg = floor(vUv * vec2(48.0, 24.0));
  vec2 sl = fract(vUv * vec2(48.0, 24.0)) - 0.5;
  float sr = hash21(sg);
  if (sr > 0.955 && vUv.y > 0.38) {
    float s = smoothstep(0.18, 0.03, length(sl));
    float tw = 0.6 + 0.4 * sin(uTime * 2.4 + sr * 40.0);
    col += vec3(0.88, 0.95, 1.0) * s * tw * 0.7;
  }

  // Soft snowy alpine mountain ridge silhouette
  float ridgeBack = 0.25 + 0.11 * sin(vUv.x * 6.8 + 0.7) + 0.06 * sin(vUv.x * 16.5);
  float ridgeFront = 0.17 + 0.075 * sin(vUv.x * 9.4 + 2.3) + 0.04 * cos(vUv.x * 21.0);

  if (vUv.y < ridgeBack) {
    // Distant snow-dusted mountain catching cool aurora light
    float snowRim = smoothstep(ridgeBack - 0.045, ridgeBack, vUv.y);
    vec3 mtnBack = mix(vec3(0.035, 0.075, 0.12), vec3(0.24, 0.52, 0.55), snowRim * 0.65);
    col = mtnBack;
  }
  if (vUv.y < ridgeFront) {
    // Closer dark alpine forest ridge with tiny warm cabin lights
    float rim = smoothstep(ridgeFront - 0.025, ridgeFront, vUv.y);
    vec3 mtnFront = mix(vec3(0.022, 0.042, 0.072), vec3(0.16, 0.42, 0.42), rim * 0.5);
    col = mtnFront;

    // Warm distant Nordic cabin windows in the snowy valley
    vec2 cg = floor(vUv * vec2(36.0, 26.0));
    vec2 cl = fract(vUv * vec2(36.0, 26.0));
    float cr = hash21(cg + 51.2);
    if (cr > 0.968 && vUv.y < ridgeFront - 0.04 && vUv.y > 0.04) {
      if (cl.x > 0.32 && cl.x < 0.68 && cl.y > 0.32 && cl.y < 0.68) {
        col = vec3(1.0, 0.82, 0.48);
      }
    }
  }

  // Subtle falling snow motes across the window glass
  vec2 snowUv = vec2(vUv.x * 14.0 + sin(uTime * 0.5 + vUv.y * 4.0) * 0.25, vUv.y * 7.0 + uTime * 0.35);
  vec2 sCell = floor(snowUv);
  vec2 sLoc = fract(snowUv) - 0.5;
  float sRnd = hash21(sCell + 99.1);
  if (sRnd > 0.88) {
    float flake = smoothstep(0.14, 0.02, length(sLoc));
    col += vec3(0.84, 0.96, 1.0) * flake * 0.42;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

// ── 4. Smooth GPU-Animated Winter Snowfall Shader ────────────────────────────
const SNOW_VERT = /* glsl */ `
attribute vec3 aSeed;
attribute float aSize;

uniform float uTime;
uniform float uPixelRatio;

varying float vAlpha;
varying float vTintMix;

void main() {
  vec3 pos = position;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float sway = aSeed.z;

  // Smooth continuous vertical snowfall loop across [minY..maxY]
  float minY = -0.2;
  float spanY = 13.7;
  float fallen = mod(pos.y - minY - uTime * speed * 0.72, spanY);
  pos.y = minY + fallen;

  // Gentle arctic breeze drift
  pos.x += sin(uTime * 0.55 * speed + phase + pos.y * 0.35) * sway;
  pos.z += cos(uTime * 0.42 * speed + phase * 1.3 + pos.y * 0.25) * sway * 0.75;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(2.5, -mvPosition.z);
  gl_PointSize = clamp(aSize * (240.0 / dist) * uPixelRatio, 1.8, 11.5);

  // Soft fade near ground & ceiling so flakes never pop abruptly
  float yFade = smoothstep(minY, minY + 1.2, pos.y) * smoothstep(minY + spanY, minY + spanY - 1.6, pos.y);
  vAlpha = yFade * (0.48 + 0.32 * sin(uTime * 1.6 + phase));
  vTintMix = 0.5 + 0.5 * sin(phase * 2.1 + uTime * 0.3);
}
`;

const SNOW_FRAG = /* glsl */ `
precision highp float;

varying float vAlpha;
varying float vTintMix;

void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float r = length(c);
  if (r > 0.5) discard;

  // Silky circular snow bokeh with luminous soft frost core
  float soft = smoothstep(0.5, 0.06, r);
  float core = smoothstep(0.24, 0.0, r);

  vec3 snowWhite = vec3(0.92, 0.97, 1.0);
  vec3 auroraFrost = vec3(0.58, 0.98, 0.88);
  vec3 col = mix(snowWhite, auroraFrost, vTintMix * 0.36) + vec3(0.15) * core;

  gl_FragColor = vec4(col, soft * vAlpha * 0.85);
}
`;

// ── 5. Frosted Arctic Snowfield Horizon Base & Distant Snowy Mountains ───────
const SNOW_GROUND_VERT = /* glsl */ `
varying vec2 vWorldXZ;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldXZ = wp.xz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SNOW_GROUND_FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
varying vec2 vWorldXZ;

${GLSL_NOISE_CHUNK}

void main() {
  float dist = length(vWorldXZ);
  // Radial fade into deep horizon fog
  float radial = smoothstep(38.0, 7.5, dist);

  // Subtle snowdrift contour & aurora reflection shimmer on winter snow outside the studio plinth
  float drift = fbm2(vWorldXZ * 0.16);
  float shimmer = fbm2(vWorldXZ * 0.24 + vec2(uTime * 0.08, -uTime * 0.06));
  float auroraPool = smoothstep(0.28, 0.82, shimmer) * smoothstep(28.0, 6.2, dist);

  vec3 baseSnow = mix(vec3(0.032, 0.066, 0.105), vec3(0.088, 0.165, 0.215), drift);
  vec3 auroraRefl = mix(vec3(0.09, 0.64, 0.48), vec3(0.28, 0.32, 0.74), smoothstep(-10.0, 10.0, vWorldXZ.x));

  vec3 col = baseSnow + auroraRefl * auroraPool * 0.44;
  gl_FragColor = vec4(col, radial * 0.86);
}
`;

const MOUNTAIN_RING_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const MOUNTAIN_RING_FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
varying vec2 vUv;

${GLSL_NOISE_CHUNK}

void main() {
  float ang = vUv.x * 6.2831853;
  // Multi-harmonic jagged alpine peaks encircling the Arctic valley horizon
  float peak =
    0.34 +
    0.22 * abs(sin(ang * 3.0 + 0.6)) +
    0.16 * abs(sin(ang * 7.0 + 1.9)) +
    0.09 * fbm2(vec2(vUv.x * 24.0, 1.5));

  if (vUv.y > peak) discard;

  // Snow-capped ridges catching emerald-teal aurora moonlight
  float ridgeProximity = smoothstep(peak - 0.18, peak, vUv.y);
  float snowStreaks = fbm2(vec2(vUv.x * 36.0, vUv.y * 12.0));
  float snowMask = smoothstep(0.32, 0.78, ridgeProximity * 0.85 + snowStreaks * 0.35);

  float auraBreath = 0.75 + 0.25 * sin(uTime * 0.35 + ang * 2.0);
  vec3 rockDark = vec3(0.022, 0.044, 0.075);
  vec3 snowLit = vec3(0.16, 0.42, 0.46) * auraBreath + vec3(0.08, 0.12, 0.22);

  vec3 col = mix(rockDark, snowLit, snowMask);
  float baseFade = smoothstep(0.0, 0.14, vUv.y);
  gl_FragColor = vec4(col, 0.92 * (0.65 + 0.35 * baseFade));
}
`;

/**
 * Builds the complete Winter Aurora Borealis atmosphere:
 * 1. Procedural starry Arctic sky dome with overhead aurora wash
 * 2. Five 3D sinuous multi-layered GLSL aurora curtains with vertical plasma rays
 * 3. Live synced snowy-aurora panoramic window shader material
 * 4. GPU-animated winter snowfall particles (260 flakes)
 * 5. Soft aurora-reflecting arctic snowfield around the studio base
 */
export function buildWinterAuroraSystem(pixelRatio: number): WinterAuroraSystem {
  const root = new THREE.Group();
  root.name = 'WinterAuroraAtmosphere';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const timeUniforms: Array<{ value: number }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Arctic Night Sky Dome
  const skyGeo = trackGeo(new THREE.SphereGeometry(54, 40, 28));
  const skyTime = { value: 0 };
  timeUniforms.push(skyTime);
  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: skyTime,
      },
      vertexShader: SKY_DOME_VERT,
      fragmentShader: SKY_DOME_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  root.add(skyDome);

  // 2. Five Sweeping 3D Volumetric-Style Aurora Borealis Curtains
  const auroraGroup = new THREE.Group();
  auroraGroup.name = 'AuroraCurtainRibbons';
  for (let i = 0; i < WINTER_AURORA_RIBBONS.length; i++) {
    const spec = WINTER_AURORA_RIBBONS[i];
    const data = buildAuroraRibbonGeometryData(spec, 76, 14);
    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
    geo.computeVertexNormals();

    const uTime = { value: 0 };
    timeUniforms.push(uTime);

    const mat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime,
          uSpeed: { value: spec.speed },
          uPhase: { value: spec.phase },
          uIntensity: { value: spec.intensity },
          uColorBottom: { value: new THREE.Color(...spec.colorBottom) },
          uColorMid: { value: new THREE.Color(...spec.colorMid) },
          uColorTop: { value: new THREE.Color(...spec.colorTop) },
        },
        vertexShader: AURORA_CURTAIN_VERT,
        fragmentShader: AURORA_CURTAIN_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );

    const ribbonMesh = new THREE.Mesh(geo, mat);
    ribbonMesh.name = `Aurora_${spec.id}`;
    ribbonMesh.renderOrder = 2 + i;
    ribbonMesh.frustumCulled = false;
    auroraGroup.add(ribbonMesh);
  }
  root.add(auroraGroup);

  // 3. Live Animated Aurora + Snowy Mountain Window Glass Shader (mounted in studio north windows)
  const winTime = { value: 0 };
  timeUniforms.push(winTime);
  const windowMaterial = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: winTime,
      },
      vertexShader: WINDOW_AURORA_VERT,
      fragmentShader: WINDOW_AURORA_FRAG,
    })
  );

  // 4. GPU-Animated Soft Winter Snowfall
  const snowData = buildSnowfieldData(260);
  const snowGeo = trackGeo(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowData.positions, 3));
  snowGeo.setAttribute('aSeed', new THREE.BufferAttribute(snowData.seeds, 3));
  snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowData.sizes, 1));

  const snowTime = { value: 0 };
  timeUniforms.push(snowTime);
  const snowMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: snowTime,
        uPixelRatio: { value: Math.min(pixelRatio, 2) },
      },
      vertexShader: SNOW_VERT,
      fragmentShader: SNOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.name = 'WinterSnowfall';
  snowPoints.renderOrder = 8;
  snowPoints.frustumCulled = false;
  root.add(snowPoints);

  // 5. Soft Aurora-Reflecting Arctic Snowfield Ground Plane under the Studio Plinth
  const snowGroundGeo = trackGeo(new THREE.PlaneGeometry(76, 76));
  const groundTime = { value: 0 };
  timeUniforms.push(groundTime);
  const snowGroundMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: groundTime,
      },
      vertexShader: SNOW_GROUND_VERT,
      fragmentShader: SNOW_GROUND_FRAG,
      transparent: true,
      depthWrite: false,
    })
  );
  const snowGround = new THREE.Mesh(snowGroundGeo, snowGroundMat);
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.y = -0.37;
  snowGround.renderOrder = -2;
  root.add(snowGround);

  // 6. Distant Snow-Capped Arctic Mountain Silhouette Ring Encircling the Horizon
  const mtnGeo = trackGeo(new THREE.CylinderGeometry(34, 34, 5.2, 64, 1, true));
  const mtnTime = { value: 0 };
  timeUniforms.push(mtnTime);
  const mtnMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: mtnTime,
      },
      vertexShader: MOUNTAIN_RING_VERT,
      fragmentShader: MOUNTAIN_RING_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
    })
  );
  const mountainRing = new THREE.Mesh(mtnGeo, mtnMat);
  mountainRing.position.set(0, 1.9, -1.5);
  mountainRing.renderOrder = -1;
  mountainRing.frustumCulled = false;
  root.add(mountainRing);

  const update = (elapsedSec: number) => {
    for (let i = 0; i < timeUniforms.length; i++) {
      timeUniforms[i].value = elapsedSec;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    root,
    windowMaterial,
    update,
    dispose,
  };
}
