'use client';

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStudioDiorama } from '@/lib/three/studio-builder';
import { buildWinterAuroraSystem } from '@/lib/three/aurora-system';
import { computeAuroraAmbientTint } from '@/lib/three/aurora-math';
import {
  computeAdaptivePixelRatio,
  dampValue,
  detectSoftwareRendererName,
  shouldApplyStudioResize,
  shouldEmitStudioSnapshot,
} from '@/lib/three/scene-math';
import {
  AUTO_TOUR_ORDER,
  StudioCameraMode,
  StudioZoneId,
  applyMouseLookDelta,
  clampToStudioBounds,
  computeCameraRelativeMove,
  computeCompassHeadingDeg,
  computeTppCameraPose,
  computeWalkCycleAngles,
  dampAngle,
  findActiveStudioZone,
  getStudioZoneById,
  resolveCharacterMovement,
} from '@/lib/three/studio-world';

export interface StudioLiveSnapshot {
  activeZoneId: StudioZoneId;
  playerX: number;
  playerZ: number;
  cameraYaw: number;
  autoTour: boolean;
  isMoving: boolean;
  isAirborne: boolean;
}

export interface StudioWalkCommand {
  zoneId: StudioZoneId;
  seq: number;
}

export interface StudioSceneHandle {
  enterPointerLock: () => void;
  exitPointerLock: () => void;
  setVirtualMove: (forward: number, right: number) => void;
}

interface StudioOfficeSceneProps {
  active?: boolean;
  needsLiveTelemetry?: boolean;
  cameraMode: StudioCameraMode;
  gamePaused: boolean;
  autoTour: boolean;
  walkCommand: StudioWalkCommand | null;
  jumpSeq: number;
  onSnapshot?: (snapshot: StudioLiveSnapshot) => void;
  onAutoTourChange?: (enabled: boolean) => void;
  onPointerLockChange?: (locked: boolean, fallbackFreeLook: boolean) => void;
  onGamePausedChange?: (paused: boolean) => void;
}

const WALK_SPEED = 3.6;
const GRAVITY = -15.5;
const JUMP_VELOCITY = 5.2;

export const StudioOfficeScene = forwardRef<StudioSceneHandle, StudioOfficeSceneProps>(
  function StudioOfficeScene(
    {
      active = true,
      needsLiveTelemetry = false,
      cameraMode,
      gamePaused,
      autoTour,
      walkCommand,
      jumpSeq,
      onSnapshot,
      onAutoTourChange,
      onPointerLockChange,
      onGamePausedChange,
    },
    ref
  ) {
    const outerRef = useRef<HTMLDivElement>(null);
    const mountRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fallbackFreeLookRef = useRef<boolean>(false);
    const virtualMoveRef = useRef<{ forward: number; right: number }>({ forward: 0, right: 0 });
    const syncLoopRef = useRef<(() => void) | null>(null);

    // Refs to pass reactive commands into the single-mount WebGL loop without remounting
    const activeRef = useRef<boolean>(active);
    const needsLiveTelemetryRef = useRef<boolean>(needsLiveTelemetry);
    const cameraModeRef = useRef<StudioCameraMode>(cameraMode);
    const gamePausedRef = useRef<boolean>(gamePaused);
    const autoTourRef = useRef<boolean>(autoTour);
    const walkCommandRef = useRef<StudioWalkCommand | null>(walkCommand);
    const lastHandledWalkSeqRef = useRef<number>(-1);
    const jumpSeqRef = useRef<number>(jumpSeq);
    const lastHandledJumpSeqRef = useRef<number>(jumpSeq);
    const onSnapshotRef = useRef(onSnapshot);
    const onAutoTourChangeRef = useRef(onAutoTourChange);
    const onPointerLockChangeRef = useRef(onPointerLockChange);
    const onGamePausedChangeRef = useRef(onGamePausedChange);

    activeRef.current = active;
    needsLiveTelemetryRef.current = needsLiveTelemetry;
    cameraModeRef.current = cameraMode;
    gamePausedRef.current = gamePaused;
    autoTourRef.current = autoTour;
    walkCommandRef.current = walkCommand;
    jumpSeqRef.current = jumpSeq;
    onSnapshotRef.current = onSnapshot;
    onAutoTourChangeRef.current = onAutoTourChange;
    onPointerLockChangeRef.current = onPointerLockChange;
    onGamePausedChangeRef.current = onGamePausedChange;

    // Immediately pause or resume the WebGL animation loop when switching modes (zero teardown)
    useEffect(() => {
      activeRef.current = active;
      syncLoopRef.current?.();
    }, [active]);

    // Imperative pointer-lock API called synchronously inside user click gestures
    useImperativeHandle(ref, () => ({
      enterPointerLock: () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const enableFallback = () => {
          fallbackFreeLookRef.current = true;
          onPointerLockChangeRef.current?.(false, true);
        };
        if (typeof canvas.requestPointerLock !== 'function') {
          enableFallback();
          return;
        }
        try {
          const maybePromise = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {
              enableFallback();
            });
          }
          // If pointer lock didn't engage synchronously or asynchronously (e.g. sandboxed iframe),
          // seamlessly keep free-look mouse capture active so the user can still look around smoothly.
          window.setTimeout(() => {
            if (
              cameraModeRef.current === 'tpp' &&
              !gamePausedRef.current &&
              document.pointerLockElement !== canvas
            ) {
              enableFallback();
            }
          }, 180);
        } catch {
          enableFallback();
        }
      },
      exitPointerLock: () => {
        fallbackFreeLookRef.current = false;
        virtualMoveRef.current = { forward: 0, right: 0 };
        if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
          try {
            document.exitPointerLock();
          } catch {
            // ignore
          }
        }
        onPointerLockChangeRef.current?.(false, false);
      },
      setVirtualMove: (forward: number, right: number) => {
        virtualMoveRef.current = {
          forward: Math.max(-1, Math.min(1, forward)),
          right: Math.max(-1, Math.min(1, right)),
        };
      },
    }));

    // Sync canvas cursor & touch-action cleanly whenever mode or pause state changes
    useEffect(() => {
      const canvas = canvasRef.current;
      const outer = outerRef.current;
      const isPlayingPov = cameraMode === 'tpp' && !gamePaused;
      if (!isPlayingPov) {
        virtualMoveRef.current = { forward: 0, right: 0 };
      }
      if (canvas) {
        canvas.style.cursor = isPlayingPov ? 'none' : cameraMode === 'overview' ? 'pointer' : 'default';
        canvas.style.touchAction = isPlayingPov ? 'none' : 'pan-y';
      }
      if (outer) {
        outer.style.cursor = isPlayingPov ? 'none' : 'default';
        outer.style.touchAction = isPlayingPov ? 'none' : 'pan-y';
        outer.dataset.gameActive = isPlayingPov ? 'true' : 'false';
      }
      if (cameraMode === 'overview') {
        fallbackFreeLookRef.current = false;
        if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
          try {
            document.exitPointerLock();
          } catch {
            // ignore
          }
        }
      }
    }, [cameraMode, gamePaused]);

    useEffect(() => {
      const container = mountRef.current;
      const outer = outerRef.current;
      if (!container || !outer) return;

      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);

      const isMobileTouch =
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

      // ── Single-Context Renderer (preserveDrawingBuffer on mobile stops iOS/Android scroll-compositor flashes) ─
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          preserveDrawingBuffer: isMobileTouch,
        });
      } catch {
        outer.dataset.sceneReady = 'fallback';
        return;
      }

      let isSoftwareGl = false;
      try {
        const ctx = renderer.getContext();
        const ext = ctx.getExtension('WEBGL_debug_renderer_info');
        if (ext) {
          const rendererName = String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
          isSoftwareGl = detectSoftwareRendererName(rendererName);
        }
      } catch {
        isSoftwareGl = false;
      }

      const initialPixelRatio = computeAdaptivePixelRatio(
        window.devicePixelRatio || 1,
        window.innerWidth,
        isSoftwareGl
      );
      renderer.setPixelRatio(initialPixelRatio);
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.cursor = 'pointer';
      renderer.domElement.style.touchAction = 'pan-y';
      renderer.domElement.style.transform = 'translateZ(0)';
      renderer.domElement.style.backfaceVisibility = 'hidden';
      canvasRef.current = renderer.domElement;
      container.appendChild(renderer.domElement);

    // ── Scene & Studio IBL Environment ───────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040914);
    scene.fog = new THREE.FogExp2(0x050e19, 0.014);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    // ── Camera (Three-Quarter Architectural Isometric View Framing Aurora Sky) ─
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 120);
    camera.position.set(0.2, 8.2, 13.5);
    camera.lookAt(0, 0.85, -0.45);

    // ── Warm/Cool Arctic Studio Lighting (<= 4 shadow/point lights) ──────────
    const hemiLight = new THREE.HemisphereLight(0x8be8d8, 0x161b26, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.45);
    keyLight.position.set(8.5, 13.5, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 32;
      keyLight.shadow.bias = -0.0006;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x52e8c0, 1.18);
    rimLight.position.set(-9, 7.5, -9.5);
    scene.add(rimLight);

    const mobileLampLight = new THREE.PointLight(0xffcb80, 3.3, 6.4, 1.6);
    mobileLampLight.position.set(-3.9, 1.48, -2.75);
    scene.add(mobileLampLight);

    const aiHoloLight = new THREE.PointLight(0x5294ff, 3.5, 6.8, 1.6);
    aiHoloLight.position.set(3.8, 1.68, -2.65);
    scene.add(aiHoloLight);

    const loungeGlowLight = new THREE.PointLight(0xffcf88, 2.4, 5.8, 1.6);
    loungeGlowLight.position.set(4.5, 1.55, 2.75);
    scene.add(loungeGlowLight);

    // ── Build Winter Aurora Borealis Sky, Curtains & Snowfall ────────────────
    const aurora = buildWinterAuroraSystem(renderer.getPixelRatio());
    scene.add(aurora.root);

    // ── Build Studio Floorplan Diorama, Character & Companion Drone ──────────
    const maxAniso = isSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const diorama = buildStudioDiorama(maxAniso, aurora.windowMaterial);
    scene.add(diorama.root);

    // Pre-compile all PBR & Aurora shaders once on hardware GPUs to eliminate first-frame stutter
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastStepPuffDist = 0;
    let nextPuffIndex = 0;

    // ── Mutable Character & Navigation State ─────────────────────────────────
    const lobby = getStudioZoneById('lobby');
    const charState = {
      x: lobby.standX,
      z: lobby.standZ,
      y: 0,
      vy: 0,
      facing: lobby.faceAngle,
      walkDistance: 0,
      speedRatio: 0,
      squashY: 1,
      squashXZ: 1,
    };

    let activeZoneId: StudioZoneId = 'lobby';
    let targetPoint: { x: number; z: number; faceAngle?: number; isUserClick: boolean } | null =
      null;
    let tourIndex = 1; // Start heading to Mobile Lab after initial greeting pause
    let tourWaitRemaining = 0.85;
    let cameraOrbitYaw = 0;
    let targetCameraOrbitYaw = 0;

    // PUBG-style over-the-shoulder TPP camera orientation state (yaw = 0 faces North into studio)
    let prevCameraMode: StudioCameraMode = cameraModeRef.current;
    let tppYaw = 0;
    let targetTppYaw = 0;
    let tppPitch = 0.14;
    let targetTppPitch = 0.14;

    // Keyboard state
    const heldKeys = new Set<string>();
    const MOVE_KEYS = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ]);
    const LOOK_KEYS = new Set(['KeyQ', 'KeyE']);

    const triggerJump = () => {
      if (charState.y <= 0.02 && charState.vy <= 0.05) {
        charState.vy = JUMP_VELOCITY;
        charState.squashY = 1.18;
        charState.squashXZ = 0.88;
      }
    };

    const setManualControl = () => {
      if (autoTourRef.current) {
        autoTourRef.current = false;
        onAutoTourChangeRef.current?.(false);
      }
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (!activeRef.current) return;
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target as HTMLElement | null)?.isContentEditable) {
        return;
      }
      if (cameraModeRef.current === 'tpp' && gamePausedRef.current) {
        return;
      }
      if (MOVE_KEYS.has(ev.code)) {
        if (ev.code.startsWith('Arrow')) ev.preventDefault();
        heldKeys.add(ev.code);
        targetPoint = null;
        diorama.waypointGroup.visible = false;
        setManualControl();
      } else if (LOOK_KEYS.has(ev.code)) {
        heldKeys.add(ev.code);
      } else if (ev.code === 'Space') {
        ev.preventDefault();
        triggerJump();
      }
    };

    const onKeyUp = (ev: KeyboardEvent) => {
      heldKeys.delete(ev.code);
    };

    const clearHeldKeys = () => {
      heldKeys.clear();
      virtualMoveRef.current = { forward: 0, right: 0 };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeldKeys);

    // ── Pointer Lock & Dual-Mode Camera Interaction ──────────────────────────
    const pointerNdc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastHoverX: number | null = null;
    let lastHoverY: number | null = null;
    let wasPointerLocked = false;

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === renderer.domElement;
      outer.dataset.pointerLocked = locked ? 'true' : 'false';
      if (locked) {
        wasPointerLocked = true;
        fallbackFreeLookRef.current = false;
        lastHoverX = null;
        lastHoverY = null;
        onPointerLockChangeRef.current?.(true, false);
        if (gamePausedRef.current) {
          onGamePausedChangeRef.current?.(false);
        }
      } else {
        onPointerLockChangeRef.current?.(false, fallbackFreeLookRef.current);
        // Pressing ESC while locked unlocks pointer -> cleanly pause POV so OS cursor returns safely
        if (wasPointerLocked && cameraModeRef.current === 'tpp' && !gamePausedRef.current) {
          heldKeys.clear();
          onGamePausedChangeRef.current?.(true);
        }
        wasPointerLocked = false;
      }
    };

    const onPointerLockError = () => {
      if (cameraModeRef.current === 'tpp' && !gamePausedRef.current) {
        fallbackFreeLookRef.current = true;
        onPointerLockChangeRef.current?.(false, true);
      }
    };

    // Native Pointer Lock free-look (zero clicking!) + iframe-safe hover free-look fallback
    const onMouseMove = (ev: MouseEvent) => {
      if (!activeRef.current || cameraModeRef.current !== 'tpp' || gamePausedRef.current) {
        lastHoverX = null;
        lastHoverY = null;
        return;
      }
      if (document.pointerLockElement === renderer.domElement) {
        const next = applyMouseLookDelta(targetTppYaw, targetTppPitch, ev.movementX, ev.movementY, 0.0026);
        targetTppYaw = next.yaw;
        targetTppPitch = next.pitch;
        return;
      }
      // Sandboxed iframe fallback: smooth hover free-look over canvas without requiring click-drag
      if (fallbackFreeLookRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        const inside =
          ev.clientX >= rect.left &&
          ev.clientX <= rect.right &&
          ev.clientY >= rect.top &&
          ev.clientY <= rect.bottom;
        if (!inside) {
          lastHoverX = null;
          lastHoverY = null;
          return;
        }
        if (lastHoverX !== null && lastHoverY !== null) {
          const dx = ev.clientX - lastHoverX;
          const dy = ev.clientY - lastHoverY;
          const next = applyMouseLookDelta(targetTppYaw, targetTppPitch, dx, dy, 0.0038);
          targetTppYaw = next.yaw;
          targetTppPitch = next.pitch;
        }
        lastHoverX = ev.clientX;
        lastHoverY = ev.clientY;
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.button !== 0 && ev.pointerType !== 'touch') return;
      // In POV Game Mode, desktop engages pointer lock; touch/mobile uses smooth drag-look
      if (cameraModeRef.current === 'tpp') {
        const isMobileViewport = window.innerWidth < 768;
        if (ev.pointerType === 'touch' || isMobileViewport) {
          if (!gamePausedRef.current) {
            pointerDownX = ev.clientX;
            pointerDownY = ev.clientY;
            lastDragX = ev.clientX;
            lastDragY = ev.clientY;
            isDragging = true;
          }
          return;
        }
        if (!gamePausedRef.current && document.pointerLockElement !== renderer.domElement) {
          if (typeof renderer.domElement.requestPointerLock === 'function') {
            try {
              const maybePromise = renderer.domElement.requestPointerLock() as unknown as
                | Promise<void>
                | undefined;
              if (maybePromise && typeof maybePromise.catch === 'function') {
                maybePromise.catch(() => {
                  fallbackFreeLookRef.current = true;
                  onPointerLockChangeRef.current?.(false, true);
                });
              }
            } catch {
              fallbackFreeLookRef.current = true;
              onPointerLockChangeRef.current?.(false, true);
            }
          }
        }
        return;
      }
      pointerDownX = ev.clientX;
      pointerDownY = ev.clientY;
      lastDragX = ev.clientX;
      lastDragY = ev.clientY;
      isDragging = true;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!isDragging) return;
      const dx = ev.clientX - lastDragX;
      const dy = ev.clientY - lastDragY;
      lastDragX = ev.clientX;
      lastDragY = ev.clientY;
      if (cameraModeRef.current === 'tpp') {
        if (ev.pointerType === 'touch' || window.innerWidth < 768) {
          const next = applyMouseLookDelta(targetTppYaw, targetTppPitch, dx, dy, 0.0055);
          targetTppYaw = next.yaw;
          targetTppPitch = next.pitch;
        }
        return;
      }
      const totalDx = ev.clientX - pointerDownX;
      const totalDy = ev.clientY - pointerDownY;
      // On touch in Overview mode, ignore vertical page-scroll swipes so camera never jitters during scroll
      if (ev.pointerType === 'touch') {
        if (Math.abs(totalDx) > Math.abs(totalDy) * 1.35 && Math.abs(totalDx) > 10) {
          targetCameraOrbitYaw = Math.max(-0.42, Math.min(0.42, targetCameraOrbitYaw - dx * 0.0032));
        }
        return;
      }
      if (Math.hypot(totalDx, totalDy) > 5) {
        targetCameraOrbitYaw = Math.max(-0.42, Math.min(0.42, targetCameraOrbitYaw - dx * 0.0032));
      }
    };

    const onPointerCancel = () => {
      // Browser took over gesture (e.g. mobile vertical scroll) — abort drag cleanly without floor click
      isDragging = false;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      // Never trigger floor click-to-walk while in PUBG POV Game Mode
      if (cameraModeRef.current === 'tpp') return;
      const moveDist = Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY);
      if (moveDist < 7) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(diorama.groundHitPlane, false);
        if (hits.length > 0) {
          const hit = clampToStudioBounds(hits[0].point.x, hits[0].point.z);
          targetPoint = { x: hit.x, z: hit.z, isUserClick: true };
          diorama.waypointGroup.position.set(hit.x, 0, hit.z);
          diorama.waypointGroup.visible = true;
          setManualControl();
        }
      }
    };

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      stopLoop();
    };
    const onContextRestored = () => {
      renderer.render(scene, camera);
      syncLoop();
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('pointerlockerror', onPointerLockError);
    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    // Resize observer: ignores 0x0 while hidden AND mobile address-bar jitter during scroll;
    // synchronously re-renders immediately after setSize so a cleared drawing buffer is never painted!
    let lastRenderWidth = width;
    let lastRenderHeight = height;
    const handleResize = () => {
      if (!container || !activeRef.current) return;
      const w = Math.round(container.clientWidth);
      const h = Math.round(container.clientHeight);
      const isNarrowViewport = isMobileTouch || window.innerWidth < 768;
      if (
        !shouldApplyStudioResize({
          prevWidth: lastRenderWidth,
          prevHeight: lastRenderHeight,
          nextWidth: w,
          nextHeight: h,
          isMobileViewport: isNarrowViewport,
        })
      ) {
        return;
      }
      const nextPixelRatio = computeAdaptivePixelRatio(
        window.devicePixelRatio || 1,
        window.innerWidth,
        isSoftwareGl
      );
      if (renderer.getPixelRatio() !== nextPixelRatio) {
        renderer.setPixelRatio(nextPixelRatio);
      }
      lastRenderWidth = w;
      lastRenderHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pre-allocated scratch colors/vectors for zero-GC render loop
    const ledColor = new THREE.Color();
    const ledGold = new THREE.Color(0xd8a85c);
    const ledBlue = new THREE.Color(0x4f8bff);
    const ledMint = new THREE.Color(0x34d399);
    const ledDim = new THREE.Color(0x161b29);
    const camLookTarget = new THREE.Vector3(0, 0.85, -0.45);
    const camDesiredPos = new THREE.Vector3(0.2, 8.2, 13.5);

    // Software WebGL loop pacing + smart pause/resume when hidden, off-screen, or tab inactive
    const gl = renderer.getContext();
    let destroyed = false;
    let loopRunning = false;
    let isIntersecting = true;
    let isDocumentVisible = typeof document === 'undefined' ? true : !document.hidden;
    let rafId = 0;
    let timerId = 0;

    const afterDraw = (next: () => void) => {
      if (destroyed || !loopRunning) return;
      if (gl instanceof WebGL2RenderingContext && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (destroyed || !loopRunning) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              timerId = window.setTimeout(next, 65);
            } else {
              timerId = window.setTimeout(poll, 16);
            }
          };
          poll();
          return;
        }
      }
      timerId = window.setTimeout(next, 80);
    };

    // Initial state DOM attributes
    outer.dataset.sceneReady = 'true';
    outer.dataset.loopActive = activeRef.current ? 'true' : 'false';
    outer.dataset.activeZone = activeZoneId;
    outer.dataset.autoTour = autoTourRef.current ? 'true' : 'false';
    outer.dataset.playerX = charState.x.toFixed(2);
    outer.dataset.playerZ = charState.z.toFixed(2);

    let lastTime = performance.now();
    let elapsed = 0;
    let lastEmitTime = 0;
    let lastLedUpdate = 0;
    let lastMoteUpdate = 0;
    let lastEmittedZone: StudioZoneId = activeZoneId;
    let lastEmittedAutoTour = autoTourRef.current;

    const tick = () => {
      if (destroyed || !loopRunning) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // 1. Check external room walk command
      const cmd = walkCommandRef.current;
      if (cmd && cmd.seq !== lastHandledWalkSeqRef.current) {
        lastHandledWalkSeqRef.current = cmd.seq;
        const zone = getStudioZoneById(cmd.zoneId);
        targetPoint = {
          x: zone.standX,
          z: zone.standZ,
          faceAngle: zone.faceAngle,
          isUserClick: true,
        };
        diorama.waypointGroup.position.set(zone.standX, 0, zone.standZ);
        diorama.waypointGroup.visible = true;
      }

      // 2. Check external jump trigger
      if (jumpSeqRef.current !== lastHandledJumpSeqRef.current) {
        lastHandledJumpSeqRef.current = jumpSeqRef.current;
        triggerJump();
      }

      // 2b. Detect switch into PUBG TPP mode and orient camera cleanly behind shoulder into studio
      const currentMode = cameraModeRef.current;
      if (currentMode !== prevCameraMode) {
        if (currentMode === 'tpp') {
          // If facing South toward empty front edge, turn smoothly North to face the illuminated studio rooms
          if (Math.cos(charState.facing) > 0.45 && charState.z > -1.5) {
            targetTppYaw = 0;
            tppYaw = 0;
            charState.facing = Math.PI;
          } else {
            const alignedYaw = Math.atan2(-Math.sin(charState.facing), -Math.cos(charState.facing));
            targetTppYaw = alignedYaw;
            tppYaw = alignedYaw;
          }
          targetTppPitch = 0.14;
        }
        prevCameraMode = currentMode;
      }

      // Keyboard Q/E camera yaw rotation in PUBG TPP mode
      if (currentMode === 'tpp') {
        if (heldKeys.has('KeyQ')) targetTppYaw += 2.2 * dt;
        if (heldKeys.has('KeyE')) targetTppYaw -= 2.2 * dt;
      }
      tppYaw = dampAngle(tppYaw, targetTppYaw, 10, dt);
      tppPitch = dampValue(tppPitch, targetTppPitch, 10, dt);

      // 3. Determine desired planar movement vector (Manual WASD/Touch > Click/Room Waypoint > Auto-Tour)
      let moveX = 0;
      let moveZ = 0;
      let forwardInput = 0;
      let rightInput = 0;

      if (!(currentMode === 'tpp' && gamePausedRef.current)) {
        if (heldKeys.has('KeyW') || heldKeys.has('ArrowUp')) forwardInput += 1;
        if (heldKeys.has('KeyS') || heldKeys.has('ArrowDown')) forwardInput -= 1;
        if (heldKeys.has('KeyD') || heldKeys.has('ArrowRight')) rightInput += 1;
        if (heldKeys.has('KeyA') || heldKeys.has('ArrowLeft')) rightInput -= 1;

        if (virtualMoveRef.current.forward !== 0 || virtualMoveRef.current.right !== 0) {
          forwardInput = Math.max(-1, Math.min(1, forwardInput + virtualMoveRef.current.forward));
          rightInput = Math.max(-1, Math.min(1, rightInput + virtualMoveRef.current.right));
          targetPoint = null;
          diorama.waypointGroup.visible = false;
          setManualControl();
        }
      }

      const hasManualInput = forwardInput !== 0 || rightInput !== 0;

      if (hasManualInput) {
        const inputMagnitude = Math.min(1, Math.hypot(forwardInput, rightInput));
        if (currentMode === 'tpp') {
          const rel = computeCameraRelativeMove(forwardInput, rightInput, tppYaw);
          moveX = rel.moveX * inputMagnitude;
          moveZ = rel.moveZ * inputMagnitude;
        } else {
          const rel = computeCameraRelativeMove(forwardInput, rightInput, 0);
          moveX = rel.moveX * inputMagnitude;
          moveZ = rel.moveZ * inputMagnitude;
        }
      } else {
        // Auto-tour planner assigns next station waypoint when idle
        if (autoTourRef.current && !targetPoint) {
          tourWaitRemaining -= dt;
          if (tourWaitRemaining <= 0) {
            const nextZone = getStudioZoneById(AUTO_TOUR_ORDER[tourIndex % AUTO_TOUR_ORDER.length]);
            tourIndex = (tourIndex + 1) % AUTO_TOUR_ORDER.length;
            targetPoint = {
              x: nextZone.standX,
              z: nextZone.standZ,
              faceAngle: nextZone.faceAngle,
              isUserClick: false,
            };
          }
        }

        // Navigate toward active targetPoint
        if (targetPoint) {
          const dx = targetPoint.x - charState.x;
          const dz = targetPoint.z - charState.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.14) {
            if (targetPoint.faceAngle !== undefined) {
              charState.facing = dampAngle(charState.facing, targetPoint.faceAngle, 9, dt);
            }
            targetPoint = null;
            diorama.waypointGroup.visible = false;
            if (autoTourRef.current) {
              tourWaitRemaining = 2.4;
            }
          } else {
            moveX = dx / dist;
            moveZ = dz / dist;
            // Gently align PUBG follow-cam behind character while auto-walking to a room
            if (currentMode === 'tpp' && !isDragging) {
              const walkYaw = Math.atan2(-moveX, -moveZ);
              targetTppYaw = dampAngle(targetTppYaw, walkYaw, 3.2, dt);
            }
          }
        }
      }

      // 4. Resolve collision-safe character movement
      let moved = 0;
      if (moveX !== 0 || moveZ !== 0) {
        const res = resolveCharacterMovement(
          charState.x,
          charState.z,
          moveX * WALK_SPEED * dt,
          moveZ * WALK_SPEED * dt
        );
        moved = res.movedDistance;
        charState.x = res.x;
        charState.z = res.z;
        charState.walkDistance += moved;

        // If blocked against furniture while walking to a user waypoint, stop cleanly
        if (targetPoint && moved < 0.002) {
          targetPoint = null;
          diorama.waypointGroup.visible = false;
        }

        const desiredFacing = Math.atan2(moveX, moveZ);
        charState.facing = dampAngle(charState.facing, desiredFacing, 13, dt);
      }

      const targetSpeedRatio = moved > 0.001 ? Math.min(1, moved / (WALK_SPEED * dt)) : 0;
      charState.speedRatio = dampValue(charState.speedRatio, targetSpeedRatio, 12, dt);

      // 5. Jump vertical arc + squash-and-stretch recovery
      if (charState.y > 0 || charState.vy !== 0) {
        charState.vy += GRAVITY * dt;
        charState.y += charState.vy * dt;
        if (charState.y <= 0) {
          charState.y = 0;
          charState.vy = 0;
          charState.squashY = 0.85;
          charState.squashXZ = 1.14;
        }
      }
      charState.squashY = dampValue(charState.squashY, 1, 12, dt);
      charState.squashXZ = dampValue(charState.squashXZ, 1, 12, dt);

      // 6. Apply articulated walk cycle, expressive torso lean, breathing & footstep puffs
      const gait = computeWalkCycleAngles(charState.walkDistance, charState.speedRatio);
      const { character } = diorama;
      character.root.position.set(charState.x, 0, charState.z);
      character.bodyGroup.position.y = charState.y + gait.bodyBob;
      character.bodyGroup.rotation.y = charState.facing;
      character.bodyGroup.scale.set(charState.squashXZ, charState.squashY, charState.squashXZ);

      character.leftLegPivot.rotation.x = gait.leftLeg;
      character.rightLegPivot.rotation.x = gait.rightLeg;
      character.leftArmPivot.rotation.x = gait.leftArm;
      character.rightArmPivot.rotation.x = gait.rightArm;

      // Expressive forward lean + shoulder counter-twist when walking, gentle breathing when idle
      const desiredLeanX = charState.speedRatio * 0.11;
      character.torsoGroup.rotation.x = dampValue(
        character.torsoGroup.rotation.x,
        desiredLeanX,
        10,
        dt
      );
      character.torsoGroup.rotation.y = gait.rightArm * 0.16;
      character.torsoGroup.rotation.z = -gait.leftLeg * 0.05;
      const breathScale = 1 + (1 - charState.speedRatio) * Math.sin(elapsed * 2.4) * 0.014;
      character.torsoGroup.scale.set(1, breathScale, 1);

      // Curious idle head glance + subtle tilt
      const idleLook = (1 - charState.speedRatio) * Math.sin(elapsed * 1.35) * 0.28;
      const idleTilt = (1 - charState.speedRatio) * Math.sin(elapsed * 0.9) * 0.05;
      character.headGroup.rotation.y = dampValue(character.headGroup.rotation.y, idleLook, 8, dt);
      character.headGroup.rotation.z = dampValue(character.headGroup.rotation.z, idleTilt, 8, dt);

      // Pooled footstep rings behind walking sneakers (zero GC)
      if (charState.y <= 0.02 && charState.walkDistance - lastStepPuffDist >= 0.62) {
        lastStepPuffDist = charState.walkDistance;
        const puff = diorama.footstepPuffs[nextPuffIndex];
        nextPuffIndex = (nextPuffIndex + 1) % diorama.footstepPuffs.length;
        puff.active = true;
        puff.age = 0;
        puff.mesh.position.set(charState.x, 0.026, charState.z);
        puff.mesh.scale.setScalar(0.55);
        puff.mesh.visible = true;
      }
      for (let i = 0; i < diorama.footstepPuffs.length; i++) {
        const puff = diorama.footstepPuffs[i];
        if (!puff.active) continue;
        puff.age += dt * 1.9;
        if (puff.age >= 1) {
          puff.active = false;
          puff.mesh.visible = false;
        } else {
          puff.mesh.scale.setScalar(0.55 + puff.age * 1.35);
          puff.mat.opacity = (1 - puff.age) * 0.42;
        }
      }

      // Scale ground shadow inversely with jump height
      const shadowScale = Math.max(0.58, 1 - charState.y * 0.22);
      character.shadowMesh.scale.setScalar(shadowScale);
      character.footRing.rotation.z = elapsed * 0.7;

      // 7. Animate Hovering Companion Drone (LEXA-Bot figure-8 flight + banking + scan beam)
      const droneX = Math.sin(elapsed * 0.44) * 4.55;
      const droneZ = Math.sin(elapsed * 0.88) * 2.15;
      const droneY = 2.08 + Math.sin(elapsed * 2.6) * 0.14;
      const droneNextX = Math.sin((elapsed + 0.05) * 0.44) * 4.55;
      const droneNextZ = Math.sin((elapsed + 0.05) * 0.88) * 2.15;
      diorama.drone.root.position.set(droneX, droneY, droneZ);
      diorama.drone.root.rotation.y = Math.atan2(droneNextX - droneX, droneNextZ - droneZ);
      diorama.drone.root.rotation.z = Math.cos(elapsed * 0.44) * 0.14;
      diorama.drone.haloRing.rotation.z = elapsed * 2.8;
      const scanMat = diorama.drone.scanCone.material as THREE.MeshBasicMaterial;
      scanMat.opacity = 0.075 + Math.sin(elapsed * 3.4) * 0.03;
      diorama.drone.shadowMesh.position.set(droneX, 0.015, droneZ);

      // 8. Animate Living Office Props & Ambient Motes
      const { animated } = diorama;
      animated.holoOuterRing.rotation.x = elapsed * 0.85;
      animated.holoOuterRing.rotation.y = elapsed * 0.65;
      animated.holoMidRing.rotation.x = -elapsed * 0.95;
      animated.holoMidRing.rotation.z = elapsed * 0.72;
      animated.holoInnerRing.rotation.y = -elapsed * 1.35;
      animated.holoInnerRing.rotation.z = elapsed * 0.92;
      animated.holoCore.rotation.y = elapsed * 1.5;
      animated.holoCore.position.y = 1.44 + Math.sin(elapsed * 2.4) * 0.055;
      animated.holoOrbitGroup.rotation.y = elapsed * 0.95;

      // POS Thermal Receipt gently feeding & cycling in Mobile Lab
      const receiptCycle = (elapsed * 0.35) % 1;
      animated.posReceipt.position.y = 0.92 + Math.sin(receiptCycle * Math.PI) * 0.055;

      animated.contactBeacon.rotation.y = elapsed * 1.05;
      animated.contactBeacon.position.y = 1.24 + Math.sin(elapsed * 2.1) * 0.065;
      animated.contactOrbitRing.rotation.z = -elapsed * 1.8;

      for (let i = 0; i < animated.swivelChairs.length; i++) {
        animated.swivelChairs[i].rotation.y += Math.sin(elapsed * 0.85 + i * 2.1) * 0.0026;
      }

      for (let i = 0; i < animated.plantCrowns.length; i++) {
        animated.plantCrowns[i].rotation.z = Math.sin(elapsed * 1.2 + i * 1.5) * 0.042;
      }

      for (let i = 0; i < animated.serverFans.length; i++) {
        animated.serverFans[i].rotation.y = elapsed * (5.2 + i * 1.4);
      }

      // Rising coffee steam puffs in Mobile Lab
      for (let i = 0; i < animated.steamPuffs.length; i++) {
        const puff = animated.steamPuffs[i];
        const phase = (elapsed * 0.52 + i * 0.33) % 1;
        puff.position.y = 0.98 + phase * 0.48;
        puff.position.x = -5.08 + Math.sin(elapsed * 2.2 + i * 2) * 0.04;
        const s = 0.7 + phase * 0.95;
        puff.scale.setScalar(s);
        const mat = puff.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(phase * Math.PI) * 0.38;
      }

      // Blinking GPU Server Rack LEDs (throttled ~12Hz GPU upload, zero allocations)
      if (now - lastLedUpdate >= 85) {
        lastLedUpdate = now;
        for (let i = 0; i < animated.serverLedCount; i++) {
          const pulse = Math.sin(elapsed * (3.2 + (i % 5) * 0.9) + animated.serverLedPhase[i]);
          if (pulse > -0.15) {
            ledColor.copy(i % 3 === 0 ? ledGold : i % 3 === 1 ? ledBlue : ledMint);
          } else {
            ledColor.copy(ledDim);
          }
          animated.serverLedMesh.setColorAt(i, ledColor);
        }
        if (animated.serverLedMesh.instanceColor) {
          animated.serverLedMesh.instanceColor.needsUpdate = true;
        }
      }

      // Ambient drifting studio dust/light motes (throttled ~24Hz vertex buffer upload)
      if (now - lastMoteUpdate >= 42) {
        lastMoteUpdate = now;
        const moteAttr = animated.ambientMotes.geometry.getAttribute('position') as THREE.BufferAttribute;
        const moteArr = moteAttr.array as Float32Array;
        const baseArr = animated.moteBasePositions;
        for (let i = 0; i < moteAttr.count; i++) {
          const idx = i * 3;
          moteArr[idx] = baseArr[idx] + Math.sin(elapsed * 0.35 + i * 1.3) * 0.16;
          moteArr[idx + 1] = baseArr[idx + 1] + Math.sin(elapsed * 0.52 + i * 0.9) * 0.14;
          moteArr[idx + 2] = baseArr[idx + 2] + Math.cos(elapsed * 0.32 + i * 1.7) * 0.16;
        }
        moteAttr.needsUpdate = true;
      }

      // Animate Waypoint indicator
      if (diorama.waypointGroup.visible) {
        const pulseScale = 1 + Math.sin(elapsed * 6.5) * 0.14;
        diorama.waypointOuterRing.scale.setScalar(pulseScale);
        diorama.waypointDiamond.rotation.y = elapsed * 2.8;
        diorama.waypointDiamond.position.y = 0.42 + Math.sin(elapsed * 4.5) * 0.08;
      }

      // 9. Active Zone Detection & Floor Beacon Highlight
      const detected = findActiveStudioZone(charState.x, charState.z);
      if (detected) {
        activeZoneId = detected.id;
      }

      diorama.zoneBeacons.forEach((beacon, zoneId) => {
        const isCurrent = zoneId === activeZoneId;
        const targetOuterIntensity = isCurrent ? 1.15 + Math.sin(elapsed * 3.8) * 0.25 : 0.3;
        const targetInnerOpacity = isCurrent ? 0.36 : 0.12;
        beacon.outerMat.emissiveIntensity = dampValue(
          beacon.outerMat.emissiveIntensity,
          targetOuterIntensity,
          8,
          dt
        );
        beacon.innerMat.opacity = dampValue(beacon.innerMat.opacity, targetInnerOpacity, 8, dt);
        const ringScale = isCurrent ? 1.08 + Math.sin(elapsed * 3.2) * 0.04 : 1.0;
        beacon.outerRing.scale.setScalar(ringScale);
      });

      // 9b. Animate Winter Aurora Borealis Curtains, Snowfall & Live Sky Bounce Lighting
      aurora.update(elapsed);
      const [ar, ag, ab] = computeAuroraAmbientTint(elapsed);
      rimLight.color.setRGB(ar, ag, ab);
      hemiLight.color.setRGB(0.42 + ar * 0.48, 0.56 + ag * 0.36, 0.62 + ab * 0.32);

      // 10. Smooth Dual-Mode Camera (Architectural Overview <-> PUBG Over-the-Shoulder TPP)
      const targetFov = currentMode === 'tpp' ? 56 : 38;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = dampValue(camera.fov, targetFov, 7, dt);
        camera.updateProjectionMatrix();
      }

      if (currentMode === 'tpp') {
        const pose = computeTppCameraPose(
          charState.x,
          charState.z,
          charState.y,
          tppYaw,
          tppPitch
        );
        camera.position.x = dampValue(camera.position.x, pose.camX, 8.5, dt);
        camera.position.y = dampValue(camera.position.y, pose.camY, 8.5, dt);
        camera.position.z = dampValue(camera.position.z, pose.camZ, 8.5, dt);

        camLookTarget.x = dampValue(camLookTarget.x, pose.lookX, 10, dt);
        camLookTarget.y = dampValue(camLookTarget.y, pose.lookY, 10, dt);
        camLookTarget.z = dampValue(camLookTarget.z, pose.lookZ, 10, dt);
      } else {
        cameraOrbitYaw = dampValue(cameraOrbitYaw, targetCameraOrbitYaw, 7, dt);
        const radiusZ = 13.5;
        const desiredX = charState.x * 0.26 + Math.sin(cameraOrbitYaw) * radiusZ;
        const desiredZ = charState.z * 0.26 + Math.cos(cameraOrbitYaw) * radiusZ;
        camDesiredPos.set(desiredX, 8.2, desiredZ);

        camera.position.x = dampValue(camera.position.x, camDesiredPos.x, 5.5, dt);
        camera.position.y = dampValue(camera.position.y, camDesiredPos.y, 5.5, dt);
        camera.position.z = dampValue(camera.position.z, camDesiredPos.z, 5.5, dt);

        camLookTarget.x = dampValue(camLookTarget.x, charState.x * 0.34, 6, dt);
        camLookTarget.y = dampValue(camLookTarget.y, 0.85, 6, dt);
        camLookTarget.z = dampValue(camLookTarget.z, charState.z * 0.28 - 0.45, 6, dt);
      }
      camera.lookAt(camLookTarget);

      renderer.render(scene, camera);

      // 11. Update DOM test markers & emit throttled React snapshot
      outer.dataset.activeZone = activeZoneId;
      outer.dataset.cameraMode = currentMode;
      outer.dataset.gameActive = currentMode === 'tpp' && !gamePausedRef.current ? 'true' : 'false';
      outer.dataset.pointerLocked =
        document.pointerLockElement === renderer.domElement ? 'true' : 'false';
      outer.dataset.headingDeg = String(Math.round(computeCompassHeadingDeg(tppYaw)));
      outer.dataset.autoTour = autoTourRef.current ? 'true' : 'false';
      outer.dataset.playerX = charState.x.toFixed(2);
      outer.dataset.playerZ = charState.z.toFixed(2);

      const zoneChanged = activeZoneId !== lastEmittedZone;
      const tourChanged = autoTourRef.current !== lastEmittedAutoTour;
      const emitIntervalMs = currentMode === 'tpp' ? 60 : 140;
      if (
        shouldEmitStudioSnapshot({
          zoneChanged,
          tourChanged,
          needsLiveTelemetry: needsLiveTelemetryRef.current,
          elapsedSinceEmitMs: now - lastEmitTime,
          emitIntervalMs,
        })
      ) {
        lastEmitTime = now;
        lastEmittedZone = activeZoneId;
        lastEmittedAutoTour = autoTourRef.current;
        onSnapshotRef.current?.({
          activeZoneId,
          playerX: charState.x,
          playerZ: charState.z,
          cameraYaw: tppYaw,
          autoTour: autoTourRef.current,
          isMoving: charState.speedRatio > 0.08,
          isAirborne: charState.y > 0.05,
        });
      }

      if (!loopRunning) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      loopRunning = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      rafId = 0;
      timerId = 0;
      clearHeldKeys();
      outer.dataset.loopActive = 'false';
    };

    const syncLoop = () => {
      const shouldRun = !destroyed && activeRef.current && isIntersecting && isDocumentVisible;
      if (!shouldRun) {
        if (loopRunning || outer.dataset.loopActive !== 'false') {
          stopLoop();
        }
        return;
      }
      handleResize();
      if (!loopRunning) {
        loopRunning = true;
        lastTime = performance.now();
        outer.dataset.loopActive = 'true';
        // Paint immediately on resume/mount so mobile scroll never glimpses an empty swapchain
        renderer.render(scene, camera);
        if (isSoftwareGl) {
          tick();
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    syncLoopRef.current = syncLoop;

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
      if (!isDocumentVisible) clearHeldKeys();
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isIntersecting = entry.isIntersecting;
          syncLoop();
        },
        { rootMargin: '260px 0px', threshold: 0.01 }
      );
      intersectionObserver.observe(outer);
    }

    syncLoop();

    return () => {
      destroyed = true;
      syncLoopRef.current = null;
      stopLoop();
      intersectionObserver?.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeldKeys);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('pointerlockerror', onPointerLockError);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      if (document.pointerLockElement === renderer.domElement && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch {
          // ignore
        }
      }
      canvasRef.current = null;
      aurora.dispose();
      diorama.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={outerRef}
      data-testid="studio-3d-stage"
      data-scene-ready="false"
      className="relative w-full h-full select-none"
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
});
