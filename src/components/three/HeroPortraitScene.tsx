'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Move3d } from 'lucide-react';
import {
  computeAdaptivePixelRatio,
  dampValue,
  detectSoftwareRendererName,
} from '@/lib/three/scene-math';
import {
  clampPortrait,
  computePortraitPoseTargets,
} from '@/lib/three/portrait-math';
import { buildPortraitBust } from '@/lib/three/portrait-builder';

interface HeroPortraitSceneProps {
  activePlateIdx: number;
  active?: boolean;
}

/**
 * Generates an ultra-lightweight (<1ms) equirectangular studio reflection map
 * with a warm overhead softbox and subtle side fill cards so glasses lenses,
 * hair sheen, and the brushed-brass tie bar catch crisp highlights immediately
 * without blocking startup on a heavy RoomEnvironment PMREM cubemap pass.
 */
function createFastStudioEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#fff7ea');
  grad.addColorStop(0.22, '#7d8794');
  grad.addColorStop(0.55, '#1d222b');
  grad.addColorStop(1, '#090b0f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 64);

  // Soft overhead studio softbox highlight
  const softbox = ctx.createRadialGradient(64, 10, 2, 64, 10, 28);
  softbox.addColorStop(0, 'rgba(255, 250, 240, 0.95)');
  softbox.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(0, 0, 128, 64);

  // Cool & warm rim bounce panels
  ctx.fillStyle = 'rgba(203, 224, 242, 0.38)';
  ctx.fillRect(10, 18, 18, 16);
  ctx.fillStyle = 'rgba(243, 212, 180, 0.34)';
  ctx.fillRect(100, 20, 18, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a pure pitch-black studio backdrop with a soft, natural top-down
 * spotlight glow radiating downward from an overhead light source.
 */
function createBlackSpotlightBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Pure matte pitch-black studio base
  ctx.fillStyle = '#030406';
  ctx.fillRect(0, 0, 512, 512);

  // Luminous overhead studio fixture glow right at top center
  const topSource = ctx.createRadialGradient(256, -12, 4, 256, 18, 200);
  topSource.addColorStop(0, 'rgba(255, 250, 240, 0.42)');
  topSource.addColorStop(0.24, 'rgba(242, 239, 234, 0.18)');
  topSource.addColorStop(0.55, 'rgba(170, 180, 192, 0.05)');
  topSource.addColorStop(1, 'rgba(3, 4, 6, 0)');
  ctx.fillStyle = topSource;
  ctx.fillRect(0, 0, 512, 512);

  // Feathered elliptical downward studio spotlight wash (zero sharp polygon edges!)
  ctx.save();
  ctx.translate(256, 130);
  ctx.scale(0.82, 1.45);
  const softBeam = ctx.createRadialGradient(0, -65, 10, 0, 15, 240);
  softBeam.addColorStop(0, 'rgba(255, 249, 238, 0.16)');
  softBeam.addColorStop(0.45, 'rgba(218, 224, 234, 0.065)');
  softBeam.addColorStop(0.8, 'rgba(120, 132, 146, 0.018)');
  softBeam.addColorStop(1, 'rgba(3, 4, 6, 0)');
  ctx.fillStyle = softBeam;
  ctx.fillRect(-360, -280, 720, 560);
  ctx.restore();

  // Edge vignette locking corners to pure black
  const vig = ctx.createRadialGradient(256, 175, 115, 256, 256, 330);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 3, 5, 0.78)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a soft 3D volumetric overhead spotlight cone with smooth view-angle
 * Fresnel feathering (zero hard geometric edges) so real stage light visibly
 * pours from above onto the character.
 */
function createOverheadLightCone(): {
  mesh: THREE.Mesh;
  geometry: THREE.ConeGeometry;
  material: THREE.ShaderMaterial;
} {
  const geometry = new THREE.ConeGeometry(1.75, 3.6, 40, 1, true);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xfff5e6) },
      uIntensity: { value: 0.21 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        // vUv.y = 1.0 at apex (top spotlight), 0.0 at bottom base
        float verticalFade = smoothstep(0.0, 0.78, vUv.y) * pow(vUv.y, 0.85);
        // Smooth edge feathering so cone silhouettes dissolve seamlessly into black
        float facing = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float edgeSoftness = pow(facing, 2.2);
        // Brighter concentrated core near the top fixture
        float topCore = smoothstep(0.45, 1.0, vUv.y) * 0.45;
        float alpha = (verticalFade * edgeSoftness + topCore * edgeSoftness) * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0.85, -0.35);
  mesh.renderOrder = 2;
  return { mesh, geometry, material };
}

export const HeroPortraitScene: React.FC<HeroPortraitSceneProps> = React.memo(
  function HeroPortraitScene({ activePlateIdx, active = true }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasMountRef = useRef<HTMLDivElement>(null);
    const activePlateRef = useRef<number>(activePlateIdx);
    const activePropRef = useRef<boolean>(active);
    const syncLoopRef = useRef<(() => void) | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);
    const [canvasReady, setCanvasReady] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
      activePlateRef.current = activePlateIdx;
    }, [activePlateIdx]);

    useEffect(() => {
      activePropRef.current = active;
      syncLoopRef.current?.();
    }, [active]);

    useEffect(() => {
      const container = containerRef.current;
      const mount = canvasMountRef.current;
      if (!container || !mount) return;

      // Single WebGLRenderer creation (avoids slow double context creation on startup)
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      // Detect software WebGL via GPU renderer string directly on the active context
      let isSoftwareGl = false;
      try {
        const gl = renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        isSoftwareGl = detectSoftwareRendererName(gpu);
      } catch {
        isSoftwareGl = false;
      }

      const initWidth = Math.max(container.clientWidth, 240);
      const initHeight = Math.max(container.clientHeight, 280);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.98;
      renderer.setPixelRatio(
        computeAdaptivePixelRatio(
          window.devicePixelRatio || 1,
          window.innerWidth,
          isSoftwareGl
        )
      );
      renderer.setSize(initWidth, initHeight, false);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      // ── Pure Black Studio Scene & Overhead Volumetric Spotlight ───────────
      const scene = new THREE.Scene();
      const backdropTex = createBlackSpotlightBackdropTexture();
      scene.background = backdropTex;

      const envTex = createFastStudioEnvTexture();
      scene.environment = envTex;
      scene.environmentIntensity = 0.52;

      const camera = new THREE.PerspectiveCamera(
        29,
        initWidth / initHeight,
        0.1,
        25
      );
      // Generous headroom for full overhead spotlight cone & hair crown on desktop & mobile
      camera.position.set(0, 0.24, 5.02);
      camera.lookAt(0, 0.08, 0);

      // 1. Primary Dramatic Overhead Studio SpotLight ("lampu menyorot dari atas")
      const topSpot = new THREE.SpotLight(
        0xfff6ea,
        42,
        14,
        Math.PI / 4.2,
        0.74,
        1.65
      );
      topSpot.position.set(0.08, 3.65, 1.35);
      topSpot.target.position.set(0, 0.12, 0);
      topSpot.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        topSpot.shadow.mapSize.set(512, 512);
        topSpot.shadow.camera.near = 1.0;
        topSpot.shadow.camera.far = 9.0;
        topSpot.shadow.bias = -0.0005;
        topSpot.shadow.normalBias = 0.02;
      }
      scene.add(topSpot);
      scene.add(topSpot.target);

      // 2. Soft Front Studio Fill so eyes, skin warmth, white collar & black tie read crisply
      const frontFill = new THREE.DirectionalLight(0xfff1e0, 0.92);
      frontFill.position.set(1.5, 1.7, 3.4);
      scene.add(frontFill);

      // 3. Subtle Cool-White Studio Edge Rim carving silky hair strands cleanly off pure black
      const leftRim = new THREE.DirectionalLight(0xcbe0f2, 1.15);
      leftRim.position.set(-2.3, 2.5, -2.1);
      scene.add(leftRim);

      // 4. Subtle Warm Counter-Rim on right cheek/hair & crisp white shoulder
      const rightRim = new THREE.DirectionalLight(0xf3d4b4, 0.85);
      rightRim.position.set(2.4, 2.1, -1.9);
      scene.add(rightRim);

      // 5. Minimal dark-floor ambient bounce so dark tie & chin shadows stay velvety, never crushed muddy
      const hemiLight = new THREE.HemisphereLight(0xd8e0ea, 0x161920, 0.36);
      scene.add(hemiLight);

      // 6. Volumetric 3D Overhead Spotlight Beam Cone
      const lightCone = createOverheadLightCone();
      scene.add(lightCone.mesh);

      // ── Build Character Bust Only (Zero Surrounding Rings) ────────────────
      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const bust = buildPortraitBust(maxAniso);
      bust.root.position.set(0, -0.08, 0);
      scene.add(bust.root);

      // ── Interactive Gaze & Drag State (Mutable Refs, Zero React Churn) ─────
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const interaction = {
        pointerX: 0,
        pointerY: 0,
        dragging: false,
        lastClientX: 0,
        lastClientY: 0,
        dragYaw: 0,
        dragPitch: 0,
        currentBodyYaw: -0.08,
        currentHeadYaw: 0,
        currentHeadPitch: 0,
        currentBreathY: 0,
      };

      const onWindowPointerMove = (e: PointerEvent) => {
        if (interaction.dragging) return;
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.45;
        interaction.pointerX = clampPortrait(
          (e.clientX - cx) / (window.innerWidth * 0.48),
          -1,
          1
        );
        interaction.pointerY = clampPortrait(
          (e.clientY - cy) / (window.innerHeight * 0.48),
          -1,
          1
        );
      };

      const onCanvasPointerDown = (e: PointerEvent) => {
        interaction.dragging = true;
        interaction.lastClientX = e.clientX;
        interaction.lastClientY = e.clientY;
        setIsDragging(true);
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active pointerId
        }
      };

      const onCanvasPointerMove = (e: PointerEvent) => {
        if (!interaction.dragging) return;
        const dx = e.clientX - interaction.lastClientX;
        const dy = e.clientY - interaction.lastClientY;
        interaction.lastClientX = e.clientX;
        interaction.lastClientY = e.clientY;
        interaction.dragYaw = clampPortrait(
          interaction.dragYaw + dx * 0.0085,
          -0.78,
          0.78
        );
        interaction.dragPitch = clampPortrait(
          interaction.dragPitch + dy * 0.005,
          -0.24,
          0.26
        );
      };

      const endDrag = () => {
        if (!interaction.dragging) return;
        interaction.dragging = false;
        setIsDragging(false);
      };

      window.addEventListener('pointermove', onWindowPointerMove, {
        passive: true,
      });
      container.addEventListener('pointerdown', onCanvasPointerDown);
      container.addEventListener('pointermove', onCanvasPointerMove);
      container.addEventListener('pointerup', endDrag);
      container.addEventListener('pointercancel', endDrag);

      // ── WebGL Context Loss Safeguard ───────────────────────────────────────
      const onContextLost = (e: Event) => {
        e.preventDefault();
        stopLoop();
        setWebglUnavailable(true);
      };
      const onContextRestored = () => {
        setWebglUnavailable(false);
        syncLoopState();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      // ── Resize Handling (ignore 0x0 while hidden in 3D Studio mode so GPU buffers stay warm) ──
      const syncSize = () => {
        if (!activePropRef.current) return;
        const w = Math.round(container.clientWidth);
        const h = Math.round(container.clientHeight);
        if (w < 80 || h < 80) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(
          computeAdaptivePixelRatio(
            window.devicePixelRatio || 1,
            window.innerWidth,
            isSoftwareGl
          )
        );
        renderer.setSize(w, h, false);
        renderer.render(scene, camera);
      };

      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !activePropRef.current) return;
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w < 80 || h < 80) return;
        syncSize();
      });
      resizeObserver.observe(container);

      // ── Render Loop with Software-WebGL afterDraw Pacing & Auto-Pause ─────
      let frameId = 0;
      let isRunning = false;
      let isIntersecting = true;
      let disposed = false;
      let lastTimeMs = performance.now();
      let elapsedSec = 0;

      const setLoopAttr = (val: boolean) => {
        container.setAttribute('data-loop-active', val ? 'true' : 'false');
      };

      const stopLoop = () => {
        if (!isRunning) return;
        isRunning = false;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        frameId = 0;
        setLoopAttr(false);
      };

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || !isRunning) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed || !isRunning) return;
        const now = performance.now();
        const dt = Math.min(0.06, Math.max(0.001, (now - lastTimeMs) / 1000));
        lastTimeMs = now;
        if (!reducedMotion) {
          elapsedSec += dt;
        }

        if (!interaction.dragging) {
          interaction.dragYaw = dampValue(interaction.dragYaw, 0, 3.6, dt);
          interaction.dragPitch = dampValue(interaction.dragPitch, 0, 3.6, dt);
        }

        const targets = computePortraitPoseTargets({
          pointerX: reducedMotion ? 0 : interaction.pointerX,
          pointerY: reducedMotion ? 0 : interaction.pointerY,
          dragYaw: interaction.dragYaw,
          dragPitch: interaction.dragPitch,
          activePillarIdx: activePlateRef.current,
          elapsedSec,
        });

        interaction.currentBodyYaw = dampValue(
          interaction.currentBodyYaw,
          targets.bodyYaw,
          6.5,
          dt
        );
        interaction.currentHeadYaw = dampValue(
          interaction.currentHeadYaw,
          targets.headYaw,
          8.5,
          dt
        );
        interaction.currentHeadPitch = dampValue(
          interaction.currentHeadPitch,
          targets.headPitch,
          8.5,
          dt
        );
        interaction.currentBreathY = dampValue(
          interaction.currentBreathY,
          targets.breathingY,
          5.0,
          dt
        );

        bust.bodyGroup.rotation.y = interaction.currentBodyYaw;
        bust.bodyGroup.position.y = interaction.currentBreathY;
        bust.headGroup.rotation.y = interaction.currentHeadYaw;
        bust.headGroup.rotation.x = interaction.currentHeadPitch;

        const lidRotX = -0.04 - (targets.blinkScaleY - 0.08) * (0.88 / 0.92);
        bust.leftEyelid.rotation.x = lidRotX;
        bust.rightEyelid.rotation.x = lidRotX;

        // Subtle organic spotlight breathing shimmer
        lightCone.material.uniforms.uIntensity.value =
          0.205 + Math.sin(elapsedSec * 0.9) * 0.014;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const startLoop = () => {
        if (disposed || isRunning) return;
        isRunning = true;
        lastTimeMs = performance.now();
        setLoopAttr(true);
        tick();
      };

      const syncLoopState = () => {
        const shouldRun =
          !disposed &&
          activePropRef.current &&
          isIntersecting &&
          document.visibilityState === 'visible';
        if (shouldRun) {
          syncSize();
          startLoop();
        } else {
          stopLoop();
        }
      };

      syncLoopRef.current = syncLoopState;

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          isIntersecting = entries[0]?.isIntersecting ?? true;
          syncLoopState();
        },
        { threshold: 0.05 }
      );
      intersectionObserver.observe(container);

      const onVisibilityChange = () => syncLoopState();
      document.addEventListener('visibilitychange', onVisibilityChange);

      // Paint first frame immediately with poised initial pose, then reveal canvas smoothly over poster
      bust.bodyGroup.rotation.y = interaction.currentBodyYaw;
      renderer.render(scene, camera);
      setCanvasReady(true);
      syncLoopState();

      return () => {
        disposed = true;
        syncLoopRef.current = null;
        stopLoop();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pointermove', onWindowPointerMove);
        container.removeEventListener('pointerdown', onCanvasPointerDown);
        container.removeEventListener('pointermove', onCanvasPointerMove);
        container.removeEventListener('pointerup', endDrag);
        container.removeEventListener('pointercancel', endDrag);
        renderer.domElement.removeEventListener(
          'webglcontextlost',
          onContextLost
        );
        renderer.domElement.removeEventListener(
          'webglcontextrestored',
          onContextRestored
        );
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        bust.dispose();
        lightCone.geometry.dispose();
        lightCone.material.dispose();
        backdropTex.dispose();
        envTex.dispose();
        renderer.dispose();
        mount.innerHTML = '';
      };
    }, []);

    return (
      <div
        ref={containerRef}
        data-testid="hero-portrait-canvas"
        data-loop-active="false"
        data-canvas-ready={canvasReady ? 'true' : 'false'}
        aria-label="Karakter 3D interaktif Ahmat Setiadi — geser untuk memutar sudut pandang"
        className={`relative w-full h-full select-none touch-none bg-[#040507] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Instant-paint studio poster eliminates any black flash during initial page reload/hydration */}
        <img
          src="/assets/hero-3d-poster.png"
          alt="Karakter 3D Ahmat Setiadi"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          aria-hidden={canvasReady && !webglUnavailable}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
        />

        {!webglUnavailable && (
          <>
            <div
              ref={canvasMountRef}
              className={`absolute inset-0 transition-opacity duration-200 ease-out ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {/* Discreet corner tactile hint icon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-5 right-5 z-10 w-8 h-8 rounded-full bg-white/10 border border-white/15 text-[#F4F1EA]/85 flex items-center justify-center"
            >
              <Move3d className="w-4 h-4" strokeWidth={1.75} />
            </div>
          </>
        )}
      </div>
    );
  }
);
