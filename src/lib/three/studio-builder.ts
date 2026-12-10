import * as THREE from 'three';
import {
  createActorShadowTexture,
  createScreenTexture,
  createSkylineWindowTexture,
  createSoftGlowTexture,
  createStudioFloorTexture,
  createWallPosterTexture,
  createWhiteboardTexture,
  createWoodGrainTexture,
} from './studio-textures';
import { STUDIO_ZONES, StudioZoneId } from './studio-world';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  shadowMesh: THREE.Mesh;
  footRing: THREE.Mesh;
}

export interface StudioDroneRig {
  root: THREE.Group;
  haloRing: THREE.Mesh;
  scanCone: THREE.Mesh;
  shadowMesh: THREE.Mesh;
}

export interface StudioZoneBeacon {
  id: StudioZoneId;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  outerMat: THREE.MeshStandardMaterial;
  innerMat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
}

export interface FootstepPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  active: boolean;
}

export interface StudioDioramaBuild {
  root: THREE.Group;
  groundHitPlane: THREE.Mesh;
  character: CharacterRig;
  drone: StudioDroneRig;
  zoneBeacons: Map<StudioZoneId, StudioZoneBeacon>;
  waypointGroup: THREE.Group;
  waypointOuterRing: THREE.Mesh;
  waypointDiamond: THREE.Mesh;
  footstepPuffs: FootstepPuff[];
  animated: {
    holoOuterRing: THREE.Mesh;
    holoMidRing: THREE.Mesh;
    holoInnerRing: THREE.Mesh;
    holoCore: THREE.Mesh;
    holoOrbitGroup: THREE.Group;
    posReceipt: THREE.Mesh;
    contactBeacon: THREE.Group;
    contactOrbitRing: THREE.Mesh;
    swivelChairs: THREE.Group[];
    steamPuffs: THREE.Mesh[];
    plantCrowns: THREE.Group[];
    serverFans: THREE.Mesh[];
    serverLedMesh: THREE.InstancedMesh;
    serverLedCount: number;
    serverLedPhase: Float32Array;
    ambientMotes: THREE.Points;
    moteBasePositions: Float32Array;
  };
  dispose: () => void;
}

/**
 * Creates a smooth rounded-rectangle slab with subtle architectural bevels
 * lying flat in the XZ plane (centered around X=0, Z=0, base at Y=0).
 */
function createRoundedSlabGeometry(
  width: number,
  depth: number,
  radius: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.48, hd * 0.48);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Constructs the upgraded architectural 3D studio floorplan diorama, 5 richly furnished
 * conceptual rooms, smooth sculpted stylized developer character, companion drone, and ambiance.
 */
export function buildStudioDiorama(
  maxAnisotropy: number,
  windowGlassMat?: THREE.Material
): StudioDioramaBuild {
  const root = new THREE.Group();
  root.name = 'StudioOfficeDiorama';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // ── Shared Procedural Textures ─────────────────────────────────────────────
  const floorTex = trackTex(createStudioFloorTexture(maxAnisotropy));
  const woodTex = trackTex(createWoodGrainTexture(maxAnisotropy));
  const skylineTex = windowGlassMat ? null : trackTex(createSkylineWindowTexture(maxAnisotropy));
  const blueprintPosterTex = trackTex(createWallPosterTexture('blueprint', maxAnisotropy));
  const aiPosterTex = trackTex(createWallPosterTexture('ai-poster', maxAnisotropy));
  const codeScreenTex = trackTex(createScreenTexture('code', maxAnisotropy));
  const visionScreenTex = trackTex(createScreenTexture('vision', maxAnisotropy));
  const webScreenTex = trackTex(createScreenTexture('web', maxAnisotropy));
  const whiteboardTex = trackTex(createWhiteboardTexture(maxAnisotropy));
  const shadowTex = trackTex(createActorShadowTexture());
  const glowTex = trackTex(createSoftGlowTexture());

  // ── Physically Contrasting Architectural & Character Materials ─────────────
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xffffff,
      roughness: 0.74,
      metalness: 0.1,
    })
  );
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f121b,
      roughness: 0.62,
      metalness: 0.32,
    })
  );
  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161b28,
      roughness: 0.84,
      metalness: 0.06,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xffffff,
      roughness: 0.48,
      metalness: 0.06,
    })
  );
  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1c2130,
      roughness: 0.3,
      metalness: 0.84,
    })
  );
  const brushedAluminumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9aa4b8,
      roughness: 0.24,
      metalness: 0.88,
    })
  );
  const goldMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8a85c,
      roughness: 0.2,
      metalness: 0.94,
    })
  );
  const cobaltMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.26,
      metalness: 0.78,
    })
  );
  const fabricChairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263148,
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const cognacLeatherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6e472d,
      roughness: 0.54,
      metalness: 0.06,
    })
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7cb3ff,
      roughness: 0.12,
      metalness: 0.22,
      transparent: true,
      opacity: 0.24,
    })
  );
  const warmCoveLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe4b8,
      emissive: 0xd8a85c,
      emissiveIntensity: 1.05,
      roughness: 0.2,
    })
  );
  const ceramicWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1ece3,
      roughness: 0.34,
      metalness: 0.04,
    })
  );
  const potMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x242a38,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f8767,
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const leafDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22684f,
      roughness: 0.68,
      metalness: 0.04,
    })
  );
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );

  // ── 1. Architectural Floorplan Base Slab & Cutaway Walls ──────────────────
  const floorSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.4, 0.28, 9.4)), floorMat);
  floorSlab.position.set(0, -0.14, 0);
  floorSlab.receiveShadow = true;
  root.add(floorSlab);

  const groundHitPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(13.0, 9.0)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  groundHitPlane.rotation.x = -Math.PI / 2;
  groundHitPlane.position.y = 0.005;
  groundHitPlane.name = 'StudioGroundHitPlane';
  root.add(groundHitPlane);

  // Architectural plinth rim strictly below y = 0 so dark slate tile floor stays unobstructed
  const plinthSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.76, 0.16, 9.76)), plinthMat);
  plinthSlab.position.set(0, -0.26, 0);
  root.add(plinthSlab);

  const goldBaseTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.56, 0.04, 9.56)), goldMetalMat);
  goldBaseTrim.position.set(0, -0.175, 0);
  root.add(goldBaseTrim);

  // Exterior subtle frosted arctic grid below diorama
  const outerGrid = new THREE.GridHelper(34, 34, 0x1d3f4d, 0x0d1f2b);
  outerGrid.position.y = -0.35;
  root.add(outerGrid);

  // Cutaway North Wall (z = -4.65) & West Wall (x = -6.65)
  const northWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.54, 2.55, 0.22)), wallMat);
  northWall.position.set(0, 1.275, -4.65);
  northWall.receiveShadow = true;
  root.add(northWall);

  const westWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 2.55, 9.44)), wallMat);
  westWall.position.set(-6.65, 1.275, 0);
  westWall.receiveShadow = true;
  root.add(westWall);

  // Warm walnut wainscoting + recessed warm cove LED wash strip
  const northWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.32, 0.66, 0.06)), woodMat);
  northWainscot.position.set(0, 0.33, -4.52);
  root.add(northWainscot);

  const westWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.66, 9.22)), woodMat);
  westWainscot.position.set(-6.52, 0.33, 0);
  root.add(westWainscot);

  const northCoveLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.28, 0.035, 0.04)), warmCoveLedMat);
  northCoveLed.position.set(0, 0.67, -4.51);
  root.add(northCoveLed);

  const westCoveLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.035, 9.18)), warmCoveLedMat);
  westCoveLed.position.set(-6.51, 0.67, 0);
  root.add(westCoveLed);

  // Brushed gold cornice caps
  const northCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.6, 0.06, 0.28)), goldMetalMat);
  northCap.position.set(0, 2.56, -4.65);
  root.add(northCap);

  const westCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.06, 9.5)), goldMetalMat);
  westCap.position.set(-6.65, 2.56, 0);
  root.add(westCap);

  // Three panoramic winter aurora windows along North Wall
  const skylineWindowMat =
    windowGlassMat ??
    trackMat(
      new THREE.MeshStandardMaterial({
        map: skylineTex ?? undefined,
        emissiveMap: skylineTex ?? undefined,
        emissive: 0xffffff,
        emissiveIntensity: 0.78,
        roughness: 0.18,
        metalness: 0.1,
      })
    );
  const windowPositionsX = [-4.2, 0, 4.2];
  for (const wx of windowPositionsX) {
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 1.24, 0.09)), darkMetalMat);
    frame.position.set(wx, 1.62, -4.52);
    root.add(frame);

    const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.54, 0.055, 0.16)), woodMat);
    sill.position.set(wx, 1.0, -4.48);
    root.add(sill);

    const glass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.26, 1.04)), skylineWindowMat);
    glass.position.set(wx, 1.62, -4.47);
    root.add(glass);

    for (const mx of [-0.72, 0.72]) {
      const mullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 1.06, 0.05)), darkMetalMat);
      mullion.position.set(wx + mx, 1.62, -4.46);
      root.add(mullion);
    }
  }

  // Suspended architectural linear light accent bar on North center
  const signBacking = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.75, 0.18, 0.07)), darkMetalMat);
  signBacking.position.set(0, 2.36, -4.5);
  root.add(signBacking);
  const signGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 0.045, 0.04)), warmCoveLedMat);
  signGlow.position.set(0, 2.36, -4.46);
  root.add(signGlow);

  // West Wall Gallery: Two Framed Studio Art Posters + Floating Oak Bookshelf
  const addWallPoster = (zPos: number, tex: THREE.Texture) => {
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.08, 0.82)), goldMetalMat);
    frame.position.set(-6.52, 1.66, zPos);
    root.add(frame);

    const art = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.74, 1.0)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: 0xffffff,
          emissiveIntensity: 0.28,
          roughness: 0.45,
        })
      )
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-6.49, 1.66, zPos);
    root.add(art);
  };
  addWallPoster(-1.15, blueprintPosterTex);
  addWallPoster(1.25, aiPosterTex);

  // Floating walnut shelf on West Wall between posters
  const wallShelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.045, 1.1)), woodMat);
  wallShelf.position.set(-6.42, 1.12, 0.05);
  root.add(wallShelf);
  const bookColors = [0xd8a85c, 0x4f8bff, 0x34d399, 0xe8e3d9];
  for (let b = 0; b < 4; b++) {
    const book = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 0.22 + (b % 2) * 0.05, 0.065)),
      trackMat(new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.6 }))
    );
    book.position.set(-6.41, 1.25 + (b % 2) * 0.02, -0.3 + b * 0.085);
    root.add(book);
  }
  const shelfOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 16, 14)), goldMetalMat);
  shelfOrb.position.set(-6.4, 1.24, 0.34);
  root.add(shelfOrb);

  // Architectural low glass-and-brass room partition fins at outer edges (outside walkways)
  const addRoomDivider = (x: number, z: number, w: number, d: number) => {
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.34, d)), wallMat);
    base.position.set(x, 0.17, z);
    base.castShadow = true;
    root.add(base);
    const glassPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.96, 0.46, d * 0.55)), glassMat);
    glassPanel.position.set(x, 0.57, z);
    root.add(glassPanel);
    const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.03, 0.04, d + 0.03)), goldMetalMat);
    topBar.position.set(x, 0.81, z);
    root.add(topBar);
  };
  addRoomDivider(0, -3.95, 0.12, 1.15);
  addRoomDivider(-5.95, 0.25, 1.1, 0.12);
  addRoomDivider(5.95, 0.25, 1.1, 0.12);

  // Glowing floorplan corridor inlays
  const inlayMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8a85c,
      emissive: 0xd8a85c,
      emissiveIntensity: 0.32,
      roughness: 0.35,
      metalness: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const corridorH = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.4, 0.055)), inlayMat);
  corridorH.rotation.x = -Math.PI / 2;
  corridorH.position.set(0, 0.008, 0.25);
  root.add(corridorH);

  const corridorV = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.055, 7.5)), inlayMat);
  corridorV.rotation.x = -Math.PI / 2;
  corridorV.position.set(0, 0.008, 0.0);
  root.add(corridorV);

  // ── 2. Sculpted Circular Central Lobby Hub ────────────────────────────────
  const rugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d2232,
      roughness: 0.92,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const lobbyRug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.58, 1.62, 0.028, 48)), rugMat);
  lobbyRug.position.set(0, 0.014, 0.72);
  lobbyRug.receiveShadow = true;
  root.add(lobbyRug);

  const lobbyOuterBrass = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.48, 1.54, 48)), inlayMat);
  lobbyOuterBrass.rotation.x = -Math.PI / 2;
  lobbyOuterBrass.position.set(0, 0.03, 0.72);
  root.add(lobbyOuterBrass);

  const lobbyInnerBrass = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.95, 0.99, 48)), inlayMat);
  lobbyInnerBrass.rotation.x = -Math.PI / 2;
  lobbyInnerBrass.position.set(0, 0.03, 0.72);
  root.add(lobbyInnerBrass);

  // ── Helper: Smooth Ergonomic Swivel Chair (curved backrest + armrests) ────
  const swivelChairs: THREE.Group[] = [];
  const createSwivelChair = (x: number, z: number, rotY: number) => {
    const chairBase = new THREE.Group();
    chairBase.position.set(x, 0, z);

    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.046, 0.42, 14)), darkMetalMat);
    stem.position.y = 0.22;
    chairBase.add(stem);

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.018, 0.24, 4, 8)), darkMetalMat);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = -angle;
      spoke.position.set(Math.cos(angle) * 0.14, 0.055, Math.sin(angle) * 0.14);
      chairBase.add(spoke);

      const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 10)), brushedAluminumMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(Math.cos(angle) * 0.25, 0.028, Math.sin(angle) * 0.25);
      chairBase.add(wheel);
    }

    const upper = new THREE.Group();
    upper.rotation.y = rotY;

    // Rounded contoured seat cushion
    const seatGeo = trackGeo(createRoundedSlabGeometry(0.5, 0.48, 0.12, 0.07));
    const seat = new THREE.Mesh(seatGeo, fabricChairMat);
    seat.position.y = 0.42;
    seat.castShadow = true;
    upper.add(seat);

    // Smooth curved mesh backrest shell
    const backGeo = trackGeo(
      new THREE.CylinderGeometry(0.26, 0.26, 0.5, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76)
    );
    const back = new THREE.Mesh(
      backGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x263148,
          roughness: 0.85,
          side: THREE.DoubleSide,
        })
      )
    );
    back.position.set(0, 0.74, -0.02);
    back.castShadow = true;
    upper.add(back);

    // Sculpted armrests
    for (const side of [-0.26, 0.26]) {
      const armPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8)), darkMetalMat);
      armPost.position.set(side, 0.54, 0.02);
      upper.add(armPost);

      const armPad = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.026, 0.22, 4, 8)), darkMetalMat);
      armPad.rotation.x = Math.PI / 2;
      armPad.position.set(side, 0.65, 0.04);
      upper.add(armPad);
    }

    // Gold accented headrest pill
    const headrest = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.055, 0.2, 6, 12)), goldMetalMat);
    headrest.rotation.z = Math.PI / 2;
    headrest.position.set(0, 1.04, -0.25);
    upper.add(headrest);

    chairBase.add(upper);
    root.add(chairBase);
    swivelChairs.push(upper);
  };

  // ── Helper: Sculpted Potted Studio Plant ──────────────────────────────────
  const plantCrowns: THREE.Group[] = [];
  const createPottedPlant = (x: number, z: number, scale = 1) => {
    const plant = new THREE.Group();
    plant.position.set(x, 0, z);
    plant.scale.setScalar(scale);

    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.27, 0.19, 0.44, 22)), potMat);
    pot.position.y = 0.22;
    pot.castShadow = true;
    plant.add(pot);

    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.268, 0.022, 10, 28)), goldMetalMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.44;
    plant.add(rim);

    const soil = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.24, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x2a1f18, roughness: 0.95 }))
    );
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.425;
    plant.add(soil);

    const crown = new THREE.Group();
    crown.position.y = 0.43;

    // Layered smooth sculpted foliage fronds
    const leafGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 8));
    leafGeo.scale(0.65, 2.35, 0.24);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tier = i % 2;
      const leaf = new THREE.Mesh(leafGeo, tier === 0 ? leafMat : leafDarkMat);
      leaf.position.set(Math.cos(a) * (0.12 + tier * 0.06), 0.34 + tier * 0.12, Math.sin(a) * (0.12 + tier * 0.06));
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.35 + tier * 0.2;
      leaf.castShadow = true;
      crown.add(leaf);
    }

    plant.add(crown);
    root.add(plant);
    plantCrowns.push(crown);
  };

  // ── Helper: Beveled Curved Monitor Assembly ───────────────────────────────
  const addMonitor = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    screenMat: THREE.Material
  ) => {
    const mon = new THREE.Group();
    mon.position.set(x, y, z);
    mon.rotation.y = rotY;

    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.036, 0.26, 12)), brushedAluminumMat);
    stand.position.y = 0.13;
    mon.add(stand);

    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.022, 18)), darkMetalMat);
    foot.scale.set(1.2, 1, 0.78);
    foot.position.y = 0.011;
    mon.add(foot);

    const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.038)), darkMetalMat);
    bezel.position.y = 0.26 + h * 0.5;
    bezel.castShadow = true;
    mon.add(bezel);

    const panel = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), screenMat);
    panel.position.set(0, 0.26 + h * 0.5, 0.021);
    mon.add(panel);

    parent.add(mon);
  };

  // ── 3. ROOM 1 (NW): MOBILE CRAFT LAB (Flutter POS & MyMoney) ──────────────
  const mobileGroup = new THREE.Group();
  root.add(mobileGroup);

  // Rounded-bevel L-shaped walnut desk matching obstacle x:[-5.7..-3.45], z:[-3.65..-2.05]
  const mDeskTop = new THREE.Mesh(trackGeo(createRoundedSlabGeometry(2.08, 1.02, 0.14, 0.065)), woodMat);
  mDeskTop.position.set(-4.6, 0.73, -3.05);
  mDeskTop.castShadow = true;
  mDeskTop.receiveShadow = true;
  mobileGroup.add(mDeskTop);

  const mDeskReturn = new THREE.Mesh(trackGeo(createRoundedSlabGeometry(0.84, 0.74, 0.12, 0.065)), woodMat);
  mDeskReturn.position.set(-5.2, 0.73, -2.35);
  mDeskReturn.castShadow = true;
  mobileGroup.add(mDeskReturn);

  // Cylindrical matte steel legs with brass floor feet (shared geometries)
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.026, 0.73, 10));
  const footCapGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.034, 0.04, 10));
  const mLegCoords: Array<[number, number]> = [
    [-5.52, -3.48],
    [-3.68, -3.48],
    [-3.68, -2.62],
    [-5.52, -2.08],
    [-4.88, -2.08],
  ];
  for (const [lx, lz] of mLegCoords) {
    const leg = new THREE.Mesh(legGeo, darkMetalMat);
    leg.position.set(lx, 0.365, lz);
    leg.castShadow = true;
    mobileGroup.add(leg);
    const footCap = new THREE.Mesh(footCapGeo, goldMetalMat);
    footCap.position.set(lx, 0.02, lz);
    mobileGroup.add(footCap);
  }

  // Desk mat
  const deskMat = new THREE.Mesh(
    trackGeo(createRoundedSlabGeometry(0.82, 0.36, 0.05, 0.008)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x161c2a, roughness: 0.92 }))
  );
  deskMat.position.set(-4.52, 0.81, -2.8);
  mobileGroup.add(deskMat);

  // Dual curved-feel monitors
  const codeScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: codeScreenTex,
      emissiveMap: codeScreenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    })
  );
  addMonitor(mobileGroup, -4.85, 0.805, -3.28, 0.18, 0.82, 0.46, codeScreenMat);
  addMonitor(mobileGroup, -4.02, 0.805, -3.22, -0.24, 0.62, 0.44, codeScreenMat);

  // Miniature POS Thermal Printer + animated sliding receipt paper!
  const printerBody = new THREE.Mesh(trackGeo(createRoundedSlabGeometry(0.22, 0.24, 0.04, 0.12)), darkMetalMat);
  printerBody.position.set(-5.34, 0.805, -2.68);
  mobileGroup.add(printerBody);
  const posReceipt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.14, 0.008)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8f6f0,
        emissive: 0xfff0d4,
        emissiveIntensity: 0.18,
        roughness: 0.7,
      })
    )
  );
  posReceipt.position.set(-5.34, 0.96, -2.68);
  posReceipt.rotation.x = 0.22;
  mobileGroup.add(posReceipt);

  // Smartphone test cradle & warm brass architect lamp
  const phoneStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.19, 0.022)), cobaltMetalMat);
  phoneStand.position.set(-5.05, 0.91, -2.42);
  phoneStand.rotation.set(-0.32, 0.48, 0);
  mobileGroup.add(phoneStand);

  const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.11, 0.032, 18)), goldMetalMat);
  lampBase.position.set(-3.75, 0.82, -2.75);
  mobileGroup.add(lampBase);
  const lampArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 10)), goldMetalMat);
  lampArm.position.set(-3.75, 1.03, -2.78);
  lampArm.rotation.z = 0.22;
  mobileGroup.add(lampArm);
  const lampShade = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.14, 0.16, 20, 1, true)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8a85c,
        emissive: 0xffcf80,
        emissiveIntensity: 1.0,
        roughness: 0.22,
        side: THREE.DoubleSide,
      })
    )
  );
  lampShade.position.set(-3.85, 1.2, -2.74);
  lampShade.rotation.z = 0.42;
  mobileGroup.add(lampShade);

  // Ceramic mug + animated rising coffee steam puffs
  const mug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.054, 0.048, 0.12, 16)), ceramicWhiteMat);
  mug.position.set(-5.08, 0.87, -2.18);
  mobileGroup.add(mug);

  const steamPuffs: THREE.Mesh[] = [];
  const steamGeo = trackGeo(new THREE.SphereGeometry(0.036, 10, 10));
  for (let i = 0; i < 3; i++) {
    const puffMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf4f2ec,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
    );
    const puff = new THREE.Mesh(steamGeo, puffMat);
    puff.position.set(-5.08, 0.99 + i * 0.14, -2.18);
    mobileGroup.add(puff);
    steamPuffs.push(puff);
  }

  createSwivelChair(-4.22, -2.24, Math.PI * 0.85);

  // ── 4. ROOM 2 (NE): AI & VISION LAB (GPU Rack + Volumetric Holographic CNN) ─
  const aiGroup = new THREE.Group();
  root.add(aiGroup);

  // Sleek chamfered GPU Server Rack matching ai-rack x:[4.65..5.85], z:[-3.75..-2.35]
  const rackBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 2.04, 1.06)), darkMetalMat);
  rackBody.position.set(5.25, 1.02, -3.12);
  rackBody.castShadow = true;
  rackBody.receiveShadow = true;
  aiGroup.add(rackBody);

  const rackGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 1.8, 0.04)), glassMat);
  rackGlass.position.set(5.25, 1.03, -2.57);
  aiGroup.add(rackGlass);

  // Glowing side coolant pipe rails on GPU rack
  const coolantMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4f8bff,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    })
  );
  for (const cx of [4.76, 5.74]) {
    const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.82, 10)), coolantMat);
    pipe.position.set(cx, 1.02, -2.57);
    aiGroup.add(pipe);
  }

  const rackGoldCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.055, 1.12)), goldMetalMat);
  rackGoldCap.position.set(5.25, 2.06, -3.12);
  aiGroup.add(rackGoldCap);

  // Top spinning server cooling turbines
  const serverFans: THREE.Mesh[] = [];
  const fanGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.025, 0.065));
  for (let f = 0; f < 2; f++) {
    const fanRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.018, 8, 22)), brushedAluminumMat);
    fanRing.rotation.x = Math.PI / 2;
    fanRing.position.set(5.02 + f * 0.46, 2.09, -3.12);
    aiGroup.add(fanRing);

    const fan = new THREE.Mesh(fanGeo, goldMetalMat);
    fan.position.set(5.02 + f * 0.46, 2.1, -3.12);
    aiGroup.add(fan);
    serverFans.push(fan);
  }

  // Animated InstancedMesh blinking GPU status LEDs (24 LEDs)
  const serverLedCount = 24;
  const ledGeo = trackGeo(new THREE.BoxGeometry(0.058, 0.036, 0.03));
  const ledMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const serverLedMesh = new THREE.InstancedMesh(ledGeo, ledMat, serverLedCount);
  const serverLedPhase = new Float32Array(serverLedCount);
  const dummy = new THREE.Object3D();
  const cGold = new THREE.Color(0xd8a85c);
  const cBlue = new THREE.Color(0x4f8bff);
  const cMint = new THREE.Color(0x34d399);
  for (let i = 0; i < serverLedCount; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    dummy.position.set(4.92 + col * 0.21, 0.42 + row * 0.25, -2.55);
    dummy.updateMatrix();
    serverLedMesh.setMatrixAt(i, dummy.matrix);
    serverLedMesh.setColorAt(i, i % 3 === 0 ? cGold : i % 3 === 1 ? cBlue : cMint);
    serverLedPhase[i] = i * 0.73;
  }
  serverLedMesh.instanceMatrix.needsUpdate = true;
  if (serverLedMesh.instanceColor) serverLedMesh.instanceColor.needsUpdate = true;
  aiGroup.add(serverLedMesh);

  // Sculpted Cylindrical AI Vision Holotable matching ai-table x:[3.15..4.45], z:[-3.25..-2.05]
  const holoBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.65, 0.82, 24)), darkMetalMat);
  holoBase.position.set(3.8, 0.41, -2.65);
  holoBase.castShadow = true;
  aiGroup.add(holoBase);

  const holoWaistRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.61, 0.02, 10, 36)), goldMetalMat);
  holoWaistRing.rotation.x = Math.PI / 2;
  holoWaistRing.position.set(3.8, 0.18, -2.65);
  aiGroup.add(holoWaistRing);

  const holoRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.56, 0.032, 12, 36)), goldMetalMat);
  holoRim.rotation.x = Math.PI / 2;
  holoRim.position.set(3.8, 0.83, -2.65);
  aiGroup.add(holoRim);

  const holoPad = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.52, 32)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x162440,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.85,
        roughness: 0.18,
      })
    )
  );
  holoPad.rotation.x = -Math.PI / 2;
  holoPad.position.set(3.8, 0.835, -2.65);
  aiGroup.add(holoPad);

  // Soft translucent volumetric projection cone rising from holotable
  const holoCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.48, 0.72, 28, 1, true)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x4f8bff,
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  holoCone.rotation.x = Math.PI;
  holoCone.position.set(3.8, 1.2, -2.65);
  aiGroup.add(holoCone);

  // Triple counter-rotating holographic CNN iris + orbiting neural nodes
  const holoOuterRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.44, 0.022, 12, 42)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8a85c,
        emissive: 0xd8a85c,
        emissiveIntensity: 1.05,
        roughness: 0.15,
        metalness: 0.9,
      })
    )
  );
  holoOuterRing.position.set(3.8, 1.44, -2.65);
  aiGroup.add(holoOuterRing);

  const holoMidRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.34, 0.016, 10, 36)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x34d399,
        emissiveIntensity: 0.95,
        roughness: 0.18,
      })
    )
  );
  holoMidRing.position.set(3.8, 1.44, -2.65);
  aiGroup.add(holoMidRing);

  const holoInnerRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.24, 0.016, 10, 32)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4f8bff,
        emissive: 0x4f8bff,
        emissiveIntensity: 1.15,
        roughness: 0.15,
      })
    )
  );
  holoInnerRing.position.set(3.8, 1.44, -2.65);
  aiGroup.add(holoInnerRing);

  const holoCore = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.125, 1)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff0d4,
        emissive: 0xd8a85c,
        emissiveIntensity: 1.3,
        roughness: 0.1,
        metalness: 0.85,
      })
    )
  );
  holoCore.position.set(3.8, 1.44, -2.65);
  aiGroup.add(holoCore);

  const holoOrbitGroup = new THREE.Group();
  holoOrbitGroup.position.set(3.8, 1.44, -2.65);
  const nodeGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 10));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, n % 2 === 0 ? goldMetalMat : coolantMat);
    node.position.set(Math.cos(a) * 0.52, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.52);
    holoOrbitGroup.add(node);
  }
  aiGroup.add(holoOrbitGroup);

  const visionScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: visionScreenTex,
      emissiveMap: visionScreenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.74,
      roughness: 0.2,
    })
  );
  addMonitor(aiGroup, 3.65, 0.82, -3.14, -0.25, 0.84, 0.5, visionScreenMat);

  // ── 5. ROOM 3 (SW): WEB & AUTOMATION STUDIO ───────────────────────────────
  const webGroup = new THREE.Group();
  root.add(webGroup);

  // Smooth rounded walnut studio desk matching web-desk x:[-5.65..-3.6], z:[2.05..3.55]
  const wDeskTop = new THREE.Mesh(trackGeo(createRoundedSlabGeometry(1.9, 0.94, 0.14, 0.065)), woodMat);
  wDeskTop.position.set(-4.65, 0.73, 2.85);
  wDeskTop.castShadow = true;
  wDeskTop.receiveShadow = true;
  webGroup.add(wDeskTop);

  const wLegCoords: Array<[number, number]> = [
    [-5.48, 2.48],
    [-3.82, 2.48],
    [-5.48, 3.22],
    [-3.82, 3.22],
  ];
  for (const [lx, lz] of wLegCoords) {
    const leg = new THREE.Mesh(legGeo, darkMetalMat);
    leg.position.set(lx, 0.365, lz);
    leg.castShadow = true;
    webGroup.add(leg);
    const footCap = new THREE.Mesh(footCapGeo, goldMetalMat);
    footCap.position.set(lx, 0.02, lz);
    webGroup.add(footCap);
  }

  const webScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: webScreenTex,
      emissiveMap: webScreenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    })
  );
  // Curved triple-monitor dev cockpit
  addMonitor(webGroup, -4.65, 0.805, 3.08, Math.PI, 0.82, 0.46, webScreenMat);
  addMonitor(webGroup, -5.26, 0.805, 2.98, Math.PI - 0.38, 0.46, 0.42, webScreenMat);
  addMonitor(webGroup, -4.04, 0.805, 2.98, Math.PI + 0.38, 0.46, 0.42, webScreenMat);

  // Twin studio speakers + mini glowing desktop tower
  for (const sx of [-5.42, -3.88]) {
    const spk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.16)), darkMetalMat);
    spk.position.set(sx, 0.91, 2.66);
    webGroup.add(spk);
    const cone = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.042, 0.01, 8, 16)), goldMetalMat);
    cone.position.set(sx, 0.91, 2.575);
    webGroup.add(cone);
  }

  // Studio Whiteboard Easel beside desk
  const wbGroup = new THREE.Group();
  wbGroup.position.set(-5.76, 0, 1.85);
  wbGroup.rotation.y = Math.PI * 0.38;
  const wbFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22, 0.82, 0.05)), darkMetalMat);
  wbFrame.position.y = 1.32;
  wbFrame.castShadow = true;
  wbGroup.add(wbFrame);
  const wbTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.035, 0.08)), goldMetalMat);
  wbTrim.position.set(0, 0.91, 0.02);
  wbGroup.add(wbTrim);
  const wbFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.12, 0.72)),
    trackMat(new THREE.MeshStandardMaterial({ map: whiteboardTex, color: 0xffffff, roughness: 0.52 }))
  );
  wbFace.position.set(0, 1.32, 0.03);
  wbGroup.add(wbFace);
  for (const sx of [-0.46, 0.46]) {
    const standLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.025, 1.68, 10)), darkMetalMat);
    standLeg.position.set(sx, 0.84, 0);
    wbGroup.add(standLeg);
  }
  webGroup.add(wbGroup);

  createSwivelChair(-4.52, 2.24, 0.25);

  // ── 6. ROOM 4 (SE): COLLABORATION & CONTACT LOUNGE ────────────────────────
  const contactGroup = new THREE.Group();
  root.add(contactGroup);

  // Smooth oval beveled walnut lounge table matching contact-table x:[3.55..5.45], z:[2.05..3.45]
  const cTableTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 0.075, 36)), woodMat);
  cTableTop.scale.set(1.06, 1, 0.68);
  cTableTop.position.set(4.5, 0.74, 2.75);
  cTableTop.castShadow = true;
  cTableTop.receiveShadow = true;
  contactGroup.add(cTableTop);

  const cTableRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.86, 0.018, 10, 42)), goldMetalMat);
  cTableRim.rotation.x = Math.PI / 2;
  cTableRim.scale.set(1.06, 0.68, 1);
  cTableRim.position.set(4.5, 0.74, 2.75);
  contactGroup.add(cTableRim);

  for (const px of [4.05, 4.95]) {
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.13, 0.72, 18)), goldMetalMat);
    pedestal.position.set(px, 0.36, 2.75);
    pedestal.castShadow = true;
    contactGroup.add(pedestal);
  }

  // Two smooth curved mid-century lounge armchairs
  const addLoungeChair = (x: number, z: number, rotY: number) => {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;

    // 4 tapered brass legs
    for (const [lx, lz] of [
      [-0.2, -0.18],
      [0.2, -0.18],
      [-0.2, 0.18],
      [0.2, 0.18],
    ]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.014, 0.42, 10)), goldMetalMat);
      leg.position.set(lx, 0.21, lz);
      c.add(leg);
    }

    // Rounded seat cushion
    const cushion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.27, 0.11, 22)), cognacLeatherMat);
    cushion.position.y = 0.45;
    cushion.castShadow = true;
    c.add(cushion);

    // Smooth curved wrap-around backrest shell
    const shell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.29, 0.28, 0.38, 22, 1, true, Math.PI * 0.52, Math.PI * 0.96)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5c3a24,
          roughness: 0.56,
          side: THREE.DoubleSide,
        })
      )
    );
    shell.position.set(0, 0.66, 0.0);
    shell.castShadow = true;
    c.add(shell);

    contactGroup.add(c);
  };
  addLoungeChair(4.5, 2.0, 0);
  addLoungeChair(4.5, 3.5, Math.PI);

  // Espresso cups on table
  for (const [cx, cz] of [
    [3.92, 2.58],
    [5.06, 2.92],
  ]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.036, 0.085, 14)), ceramicWhiteMat);
    cup.position.set(cx, 0.82, cz);
    contactGroup.add(cup);
  }

  // Floating golden communication beacon with orbiting signal ring
  const contactBeacon = new THREE.Group();
  contactBeacon.position.set(4.5, 1.24, 2.75);
  const envBody = new THREE.Mesh(
    trackGeo(createRoundedSlabGeometry(0.44, 0.28, 0.05, 0.045)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8a85c,
        emissive: 0xd8a85c,
        emissiveIntensity: 0.78,
        roughness: 0.2,
        metalness: 0.9,
      })
    )
  );
  envBody.rotation.x = Math.PI / 2;
  contactBeacon.add(envBody);

  const contactOrbitRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.016, 10, 36)), goldMetalMat);
  contactOrbitRing.rotation.x = Math.PI / 2.6;
  contactBeacon.add(contactOrbitRing);
  contactGroup.add(contactBeacon);

  // Studio sculptural potted plants in corners
  createPottedPlant(-5.95, -3.95, 1.12);
  createPottedPlant(5.95, -3.95, 1.02);
  createPottedPlant(5.95, 3.85, 0.96);

  // ── 7. Floor Zone Beacon Rings for all 5 Interactive Rooms ────────────────
  const zoneBeacons = new Map<StudioZoneId, StudioZoneBeacon>();
  for (const zone of STUDIO_ZONES) {
    const baseColor = new THREE.Color(zone.accentHex);
    const outerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        transparent: true,
        opacity: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    const innerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.22,
        roughness: 0.32,
        transparent: true,
        opacity: 0.24,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );

    const outerRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.56, 0.65, 42)), outerMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.set(zone.standX, 0.024, zone.standZ);
    root.add(outerRing);

    const innerRing = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.52, 36)), innerMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(zone.standX, 0.022, zone.standZ);
    root.add(innerRing);

    zoneBeacons.set(zone.id, {
      id: zone.id,
      outerRing,
      innerRing,
      outerMat,
      innerMat,
      baseColor,
    });
  }

  // ── 8. Click-to-Walk Target Waypoint Marker ───────────────────────────────
  const waypointGroup = new THREE.Group();
  waypointGroup.visible = false;
  const waypointMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8a85c,
      emissive: 0xd8a85c,
      emissiveIntensity: 1.05,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    })
  );
  const waypointOuterRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.28, 0.36, 32)), waypointMat);
  waypointOuterRing.rotation.x = -Math.PI / 2;
  waypointOuterRing.position.y = 0.032;
  waypointGroup.add(waypointOuterRing);

  const waypointDiamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), waypointMat);
  waypointDiamond.position.y = 0.44;
  waypointGroup.add(waypointDiamond);
  root.add(waypointGroup);

  // ── 9. Smooth Sculpted Stylized Developer Character (Capsule/Organic Rig) ─
  const charRoot = new THREE.Group();
  charRoot.name = 'PlayableDeveloperCharacter';
  const bodyGroup = new THREE.Group();
  const torsoGroup = new THREE.Group();
  bodyGroup.add(torsoGroup);
  charRoot.add(bodyGroup);

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xefc0a3,
      roughness: 0.58,
      metalness: 0.02,
    })
  );
  const hoodieMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x26549e,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const hoodieTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b3a70,
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181d2a,
      roughness: 0.8,
      metalness: 0.05,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4ee,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x151722,
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const eyeWhiteMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );

  // Ground contact shadow + rotating golden foot compass ring
  const charShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.18, 1.18)), shadowMat);
  charShadow.rotation.x = -Math.PI / 2;
  charShadow.position.y = 0.018;
  charRoot.add(charShadow);

  const footRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.38, 0.43, 36)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd8a85c,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      })
    )
  );
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.028;
  charRoot.add(footRing);

  // Smooth Capsule Legs + Sculpted Rounded Sneakers (pivoted at hip y = 0.54)
  const makeLeg = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 0.54, 0);

    const legMesh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.082, 0.24, 8, 16)), pantsMat);
    legMesh.position.y = -0.2;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const cuff = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.08, 0.018, 8, 16)), hoodieTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.37;
    pivot.add(cuff);

    // Sculpted modern sneaker (rounded capsule body + curved sole + gold heel stabilizer)
    const sneaker = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.072, 0.13, 8, 14)), shoeMat);
    sneaker.rotation.x = Math.PI / 2;
    sneaker.scale.set(1.08, 0.85, 1.0);
    sneaker.position.set(0, -0.465, 0.045);
    sneaker.castShadow = true;
    pivot.add(sneaker);

    const soleStrip = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.135, 6, 12)), goldMetalMat);
    soleStrip.rotation.x = Math.PI / 2;
    soleStrip.scale.set(1.1, 0.32, 1.02);
    soleStrip.position.set(0, -0.51, 0.045);
    pivot.add(soleStrip);

    return pivot;
  };
  const leftLegPivot = makeLeg(-0.115);
  const rightLegPivot = makeLeg(0.115);
  bodyGroup.add(leftLegPivot, rightLegPivot);

  // Smooth Contoured Developer Hoodie Torso (capsule silhouette + hood + tech backpack)
  const torsoMain = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.215, 0.24, 10, 20)), hoodieMat);
  torsoMain.scale.set(1.08, 1.0, 0.78);
  torsoMain.position.y = 0.82;
  torsoMain.castShadow = true;
  torsoGroup.add(torsoMain);

  // Ribbed hoodie waist hem & chest kangaroo pocket
  const waistHem = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.205, 0.036, 10, 24)), hoodieTrimMat);
  waistHem.rotation.x = Math.PI / 2;
  waistHem.scale.set(1.06, 0.78, 1);
  waistHem.position.y = 0.59;
  torsoGroup.add(waistHem);

  const pocket = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.06, 0.14, 6, 12)), hoodieTrimMat);
  pocket.rotation.z = Math.PI / 2;
  pocket.scale.set(1, 1, 0.45);
  pocket.position.set(0, 0.68, 0.155);
  torsoGroup.add(pocket);

  // Cozy resting hoodie collar/hood around neck
  const hoodCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.052, 10, 22)), hoodieTrimMat);
  hoodCollar.rotation.x = Math.PI / 2 + 0.22;
  hoodCollar.position.set(0, 1.06, -0.04);
  torsoGroup.add(hoodCollar);

  // Warm gold lanyard ID badge on chest
  const lanyard = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.012, 8, 18, Math.PI)), goldMetalMat);
  lanyard.rotation.z = Math.PI;
  lanyard.position.set(0.02, 1.02, 0.14);
  torsoGroup.add(lanyard);

  const badge = new THREE.Mesh(trackGeo(createRoundedSlabGeometry(0.1, 0.12, 0.025, 0.02)), goldMetalMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0.06, 0.86, 0.175);
  torsoGroup.add(badge);

  // Sleek Rounded Tech Backpack with glowing amber accent strip
  const backpack = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.16, 0.18, 10, 18)), darkMetalMat);
  backpack.scale.set(1.08, 1.0, 0.56);
  backpack.position.set(0, 0.84, -0.2);
  backpack.castShadow = true;
  torsoGroup.add(backpack);

  const backpackAccent = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.016, 0.2, 6, 10)), warmCoveLedMat);
  backpackAccent.rotation.z = Math.PI / 2;
  backpackAccent.position.set(0, 0.93, -0.29);
  torsoGroup.add(backpackAccent);

  // Smooth Capsule Arms + Rounded Hands (pivoted at shoulder y = 1.02)
  const makeArm = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 1.01, 0);

    const shoulder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.088, 14, 12)), hoodieMat);
    pivot.add(shoulder);

    const sleeve = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.22, 8, 14)), hoodieMat);
    sleeve.position.y = -0.17;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const cuff = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.062, 0.016, 8, 14)), hoodieTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.31;
    pivot.add(cuff);

    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 14, 12)), skinMat);
    hand.position.y = -0.37;
    pivot.add(hand);

    return pivot;
  };
  const leftArmPivot = makeArm(-0.295);
  const rightArmPivot = makeArm(0.295);
  torsoGroup.add(leftArmPivot, rightArmPivot);

  // Smooth Stylized Sculpted Head + Layered Swept Hair + Glasses + Studio Headphones
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.13;

  // Neck
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.08, 0.1, 14)), skinMat);
  neck.position.y = 0.02;
  headGroup.add(neck);

  // Smooth rounded stylized head
  const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 24, 20)), skinMat);
  head.scale.set(0.98, 1.04, 0.96);
  head.position.y = 0.22;
  head.castShadow = true;
  headGroup.add(head);

  // Expressive glossy dark eyes + crisp white specular catchlight dots
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.032, 12, 10));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.012, 8, 8));
  for (const ex of [-0.078, 0.078]) {
    const eye = new THREE.Mesh(eyeGeo, hairMat);
    eye.position.set(ex, 0.225, 0.196);
    headGroup.add(eye);

    const catchlight = new THREE.Mesh(catchGeo, eyeWhiteMat);
    catchlight.position.set(ex + 0.011, 0.236, 0.222);
    headGroup.add(catchlight);
  }

  // Sleek thin round brushed-gold developer glasses
  const glassRimGeo = trackGeo(new THREE.TorusGeometry(0.056, 0.0085, 8, 22));
  const leftRim = new THREE.Mesh(glassRimGeo, goldMetalMat);
  leftRim.position.set(-0.078, 0.225, 0.212);
  const rightRim = new THREE.Mesh(glassRimGeo, goldMetalMat);
  rightRim.position.set(0.078, 0.225, 0.212);
  const bridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.045, 8)), goldMetalMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.232, 0.215);
  headGroup.add(leftRim, rightRim, bridge);

  // Sculpted layered swept hair (smooth overlapping organic domes & waves)
  const hairCrown = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.232, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat);
  hairCrown.position.set(0, 0.235, -0.015);
  hairCrown.rotation.x = -0.18;
  headGroup.add(hairCrown);

  const hairBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.225, 18, 14)), hairMat);
  hairBack.scale.set(0.96, 0.95, 0.65);
  hairBack.position.set(0, 0.22, -0.095);
  headGroup.add(hairBack);

  const frontSweep = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.18, 8, 14)), hairMat);
  frontSweep.rotation.z = Math.PI / 2 - 0.25;
  frontSweep.rotation.y = 0.15;
  frontSweep.position.set(-0.03, 0.375, 0.13);
  headGroup.add(frontSweep);

  const sideLock = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.052, 0.12, 8, 12)), hairMat);
  sideLock.rotation.z = 0.52;
  sideLock.position.set(0.11, 0.36, 0.11);
  headGroup.add(sideLock);

  // Premium Studio Over-Ear Headphones (curved padded band + plush cups + gold metallic shells)
  const headBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.245, 0.025, 10, 28, Math.PI)),
    darkMetalMat
  );
  headBand.position.set(0, 0.23, -0.01);
  headGroup.add(headBand);

  const cushionGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.024, 10, 20));
  const cupShellGeo = trackGeo(new THREE.SphereGeometry(0.078, 16, 12));
  const cupRingGeo = trackGeo(new THREE.TorusGeometry(0.052, 0.009, 8, 20));
  for (const sx of [-1, 1]) {
    const cushion = new THREE.Mesh(cushionGeo, darkMetalMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(sx * 0.215, 0.215, -0.01);
    headGroup.add(cushion);

    const cup = new THREE.Mesh(cupShellGeo, goldMetalMat);
    cup.scale.set(0.55, 1.0, 1.0);
    cup.position.set(sx * 0.242, 0.215, -0.01);
    headGroup.add(cup);

    const glowRing = new THREE.Mesh(cupRingGeo, warmCoveLedMat);
    glowRing.rotation.y = Math.PI / 2;
    glowRing.position.set(sx * 0.285, 0.215, -0.01);
    headGroup.add(glowRing);
  }

  torsoGroup.add(headGroup);
  root.add(charRoot);

  // ── 10. Pooled Footstep Dust Puffs (8 zero-GC reusable rings) ─────────────
  const footstepPuffs: FootstepPuff[] = [];
  const puffRingGeo = trackGeo(new THREE.RingGeometry(0.08, 0.14, 18));
  for (let i = 0; i < 8; i++) {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd8a85c,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    const mesh = new THREE.Mesh(puffRingGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.025;
    mesh.visible = false;
    root.add(mesh);
    footstepPuffs.push({ mesh, mat, age: 1, active: false });
  }

  // ── 11. Upgraded Companion Drone (LEXA-Bot with Visor, Thrusters & Cone) ──
  const droneRoot = new THREE.Group();
  droneRoot.name = 'StudioCompanionDrone';

  const droneCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 22, 18)), darkMetalMat);
  droneCore.scale.set(1.06, 0.92, 1.08);
  droneCore.castShadow = true;
  droneRoot.add(droneCore);

  const droneTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.185, 0.018, 10, 28)), goldMetalMat);
  droneTrim.rotation.x = Math.PI / 2;
  droneRoot.add(droneTrim);

  // Expressive glowing optical visor + eyes
  const droneVisor = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.13, 18, 12, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.32, Math.PI * 0.36)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0e182c,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.65,
        roughness: 0.1,
      })
    )
  );
  droneVisor.rotation.y = Math.PI / 2;
  droneVisor.position.z = 0.072;
  droneRoot.add(droneVisor);

  for (const ex of [-0.048, 0.048]) {
    const dEye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 10, 8)), warmCoveLedMat);
    dEye.position.set(ex, 0.015, 0.192);
    droneRoot.add(dEye);
  }

  // Side thruster pods
  for (const sx of [-0.23, 0.23]) {
    const pod = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.038, 0.09, 6, 12)), brushedAluminumMat);
    pod.position.set(sx, -0.02, 0);
    droneRoot.add(pod);
  }

  const droneHalo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.31, 0.018, 10, 32)), goldMetalMat);
  droneHalo.rotation.x = Math.PI / 2;
  droneHalo.position.y = 0.06;
  droneRoot.add(droneHalo);

  // Translucent downward scanner beam cone
  const scanCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.42, 1.35, 22, 1, true)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd8a85c,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  scanCone.position.y = -0.82;
  droneRoot.add(scanCone);

  const droneShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.7, 0.7)), shadowMat);
  droneShadow.rotation.x = -Math.PI / 2;
  droneShadow.position.y = 0.015;
  root.add(droneRoot, droneShadow);

  // ── 12. Ambient Floating Studio Dust/Light Motes (48 Points) ──────────────
  const moteCount = 48;
  const motePositions = new Float32Array(moteCount * 3);
  const moteBasePositions = new Float32Array(moteCount * 3);
  let mSeed = 9091;
  const mRand = () => {
    mSeed = (mSeed * 16807) % 2147483647;
    return (mSeed - 1) / 2147483646;
  };
  for (let i = 0; i < moteCount; i++) {
    const mx = (mRand() - 0.5) * 11.8;
    const my = 0.55 + mRand() * 2.55;
    const mz = (mRand() - 0.5) * 7.8;
    motePositions[i * 3] = mx;
    motePositions[i * 3 + 1] = my;
    motePositions[i * 3 + 2] = mz;
    moteBasePositions[i * 3] = mx;
    moteBasePositions[i * 3 + 1] = my;
    moteBasePositions[i * 3 + 2] = mz;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = trackMat(
    new THREE.PointsMaterial({
      map: glowTex,
      size: 0.14,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const ambientMotes = new THREE.Points(moteGeo, moteMat);
  root.add(ambientMotes);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    groundHitPlane,
    character: {
      root: charRoot,
      bodyGroup,
      torsoGroup,
      headGroup,
      leftLegPivot,
      rightLegPivot,
      leftArmPivot,
      rightArmPivot,
      shadowMesh: charShadow,
      footRing,
    },
    drone: {
      root: droneRoot,
      haloRing: droneHalo,
      scanCone,
      shadowMesh: droneShadow,
    },
    zoneBeacons,
    waypointGroup,
    waypointOuterRing,
    waypointDiamond,
    footstepPuffs,
    animated: {
      holoOuterRing,
      holoMidRing,
      holoInnerRing,
      holoCore,
      holoOrbitGroup,
      posReceipt,
      contactBeacon,
      contactOrbitRing,
      swivelChairs,
      steamPuffs,
      plantCrowns,
      serverFans,
      serverLedMesh,
      serverLedCount,
      serverLedPhase,
      ambientMotes,
      moteBasePositions,
    },
    dispose,
  };
}
