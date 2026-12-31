import * as THREE from 'three';
import {
  createFoliagePixelTexture,
  createRoofTileTexture,
  createWoodPlankTexture
} from './pixelTextures';

/** Shared geometry cache to keep GPU memory minimal */
const unitBox = new THREE.BoxGeometry(1, 1, 1);

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(unitBox, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

export interface VoxelPalette {
  woodWall: THREE.MeshLambertMaterial;
  woodDark: THREE.MeshLambertMaterial;
  roofMain: THREE.MeshLambertMaterial;
  roofLight: THREE.MeshLambertMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  stone: THREE.MeshLambertMaterial;
  trunk: THREE.MeshLambertMaterial;
  leafDark: THREE.MeshLambertMaterial;
  leafMid: THREE.MeshLambertMaterial;
  leafLight: THREE.MeshLambertMaterial;
  appleRed: THREE.MeshLambertMaterial;
  orangeFruit: THREE.MeshLambertMaterial;
  berryPurple: THREE.MeshLambertMaterial;
  soilDark: THREE.MeshLambertMaterial;
  wheatGold: THREE.MeshLambertMaterial;
  cropGreen: THREE.MeshLambertMaterial;
  capyBrown: THREE.MeshLambertMaterial;
  capyHeadband: THREE.MeshLambertMaterial;
  boatWood: THREE.MeshLambertMaterial;
  cloudWhite: THREE.MeshLambertMaterial;
  reedGreen: THREE.MeshLambertMaterial;
  reedTip: THREE.MeshLambertMaterial;
  lilyGreen: THREE.MeshLambertMaterial;
  skin: THREE.MeshLambertMaterial;
  hair: THREE.MeshLambertMaterial;
  sweater: THREE.MeshLambertMaterial;
  cream: THREE.MeshLambertMaterial;
  pants: THREE.MeshLambertMaterial;
  sprout: THREE.MeshLambertMaterial;
  darkEye: THREE.MeshLambertMaterial;
}

export function createVoxelPalette(): VoxelPalette {
  const woodTex = createWoodPlankTexture();
  const roofTex = createRoofTileTexture();
  const leafDarkTex = createFoliagePixelTexture('#2e6f3e', '#3f8a4e', '#21542e');
  const leafMidTex = createFoliagePixelTexture('#469d52', '#64ba66', '#337d41');
  const leafLightTex = createFoliagePixelTexture('#72c863', '#9be57e', '#56a84c');

  return {
    woodWall: new THREE.MeshLambertMaterial({ map: woodTex }),
    woodDark: new THREE.MeshLambertMaterial({ color: 0x7c5033 }),
    roofMain: new THREE.MeshLambertMaterial({ map: roofTex }),
    roofLight: new THREE.MeshLambertMaterial({ color: 0xcc7257 }),
    windowGlow: new THREE.MeshStandardMaterial({
      color: 0xfff0a8,
      emissive: 0xffc857,
      emissiveIntensity: 0.35,
      roughness: 0.6
    }),
    stone: new THREE.MeshLambertMaterial({ color: 0xa6adb4 }),
    trunk: new THREE.MeshLambertMaterial({ color: 0x744c33 }),
    leafDark: new THREE.MeshLambertMaterial({ map: leafDarkTex }),
    leafMid: new THREE.MeshLambertMaterial({ map: leafMidTex }),
    leafLight: new THREE.MeshLambertMaterial({ map: leafLightTex }),
    appleRed: new THREE.MeshLambertMaterial({ color: 0xe84c3d }),
    orangeFruit: new THREE.MeshLambertMaterial({ color: 0xf59e0b }),
    berryPurple: new THREE.MeshLambertMaterial({ color: 0x9b5de5 }),
    soilDark: new THREE.MeshLambertMaterial({ color: 0x6f432a }),
    wheatGold: new THREE.MeshLambertMaterial({ color: 0xf2c14e }),
    cropGreen: new THREE.MeshLambertMaterial({ color: 0x66bb52 }),
    capyBrown: new THREE.MeshLambertMaterial({ color: 0xb0734c }),
    capyHeadband: new THREE.MeshLambertMaterial({ color: 0x9cc9f5 }),
    boatWood: new THREE.MeshLambertMaterial({ color: 0x9f683e }),
    cloudWhite: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    reedGreen: new THREE.MeshLambertMaterial({ color: 0x4b9448 }),
    reedTip: new THREE.MeshLambertMaterial({ color: 0xefe2c6 }),
    lilyGreen: new THREE.MeshLambertMaterial({ color: 0x6ec958 }),
    skin: new THREE.MeshLambertMaterial({ color: 0xfde0c4 }),
    hair: new THREE.MeshLambertMaterial({ color: 0xd99e62 }),
    sweater: new THREE.MeshLambertMaterial({ color: 0xc25450 }),
    cream: new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }),
    pants: new THREE.MeshLambertMaterial({ color: 0x4a5568 }),
    sprout: new THREE.MeshLambertMaterial({ color: 0x52b788 }),
    darkEye: new THREE.MeshLambertMaterial({ color: 0x1f2428 })
  };
}

/** Cozy 3D voxel wooden house with stepped roof, porch, glowing windows & chimney */
export function buildVoxelHouse(p: VoxelPalette): { group: THREE.Group; chimneyTop: THREE.Vector3 } {
  const g = new THREE.Group();

  // Stone foundation & wooden porch
  g.add(makeBox(4.6, 0.4, 4.0, p.stone, 0, 0.2, 0));
  g.add(makeBox(2.4, 0.25, 1.3, p.woodDark, 0, 0.22, 2.35));

  // Main timber cabin walls
  g.add(makeBox(4.2, 2.4, 3.6, p.woodWall, 0, 1.6, 0));
  // Corner timber posts
  for (const sx of [-2.05, 2.05]) {
    for (const sz of [-1.75, 1.75]) {
      g.add(makeBox(0.32, 2.45, 0.32, p.woodDark, sx, 1.6, sz));
    }
  }

  // Front door
  g.add(makeBox(0.9, 1.65, 0.16, p.woodDark, 0, 1.22, 1.82));
  g.add(makeBox(0.12, 0.12, 0.2, p.wheatGold, 0.28, 1.15, 1.86, false, false));

  // Warm glowing windows (front & sides)
  g.add(makeBox(0.85, 0.85, 0.16, p.windowGlow, -1.25, 1.7, 1.82, false, false));
  g.add(makeBox(0.85, 0.85, 0.16, p.windowGlow, 1.25, 1.7, 1.82, false, false));
  g.add(makeBox(0.16, 0.85, 0.9, p.windowGlow, 2.12, 1.7, 0, false, false));
  g.add(makeBox(0.16, 0.85, 0.9, p.windowGlow, -2.12, 1.7, 0, false, false));

  // Stepped voxel pitched roof
  g.add(makeBox(5.2, 0.45, 4.4, p.roofMain, 0, 2.95, 0));
  g.add(makeBox(4.4, 0.45, 3.8, p.roofLight, 0, 3.38, 0));
  g.add(makeBox(3.4, 0.45, 3.2, p.roofMain, 0, 3.8, 0));
  g.add(makeBox(2.2, 0.42, 2.6, p.roofLight, 0, 4.2, 0));
  g.add(makeBox(1.0, 0.35, 2.2, p.roofMain, 0, 4.55, 0));

  // Brick chimney
  g.add(makeBox(0.65, 1.6, 0.65, p.stone, 1.35, 4.15, -0.75));
  g.add(makeBox(0.82, 0.22, 0.82, p.woodDark, 1.35, 4.98, -0.75));

  return { group: g, chimneyTop: new THREE.Vector3(1.35, 5.2, -0.75) };
}

/** Cozy layered 3D voxel tree (pine or rounded fruit tree) */
export function buildVoxelTree(
  p: VoxelPalette,
  kind: 'fruit' | 'pine' = 'fruit',
  scale = 1,
  withFruit = true
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'pine') {
    g.add(makeBox(0.48, 1.5, 0.48, p.trunk, 0, 0.75, 0));
    g.add(makeBox(2.1, 0.85, 2.1, p.leafDark, 0, 1.75, 0));
    g.add(makeBox(1.6, 0.85, 1.6, p.leafMid, 0, 2.45, 0));
    g.add(makeBox(1.05, 0.8, 1.05, p.leafLight, 0, 3.15, 0));
    g.add(makeBox(0.5, 0.55, 0.5, p.leafLight, 0, 3.7, 0));
  } else {
    g.add(makeBox(0.52, 1.7, 0.52, p.trunk, 0, 0.85, 0));
    g.add(makeBox(2.3, 1.15, 2.3, p.leafDark, 0, 2.15, 0));
    g.add(makeBox(1.9, 1.05, 1.9, p.leafMid, 0, 2.95, 0));
    g.add(makeBox(1.2, 0.65, 1.2, p.leafLight, 0, 3.55, 0));
    if (withFruit) {
      const fMat = Math.random() > 0.35 ? p.appleRed : p.orangeFruit;
      const spots: [number, number, number][] = [
        [1.18, 2.2, 0.45],
        [-1.18, 2.35, -0.35],
        [0.45, 2.15, 1.18],
        [-0.55, 2.85, 0.98],
        [0.65, 2.95, -0.98]
      ];
      for (const [fx, fy, fz] of spots) {
        g.add(makeBox(0.24, 0.24, 0.24, fMat, fx, fy, fz, false, false));
      }
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/** Cozy 3D farm field with fenced tilled soil rows & golden wheat / leafy crops */
export function buildFarmField(p: VoxelPalette): { group: THREE.Group; crops: THREE.Object3D[] } {
  const g = new THREE.Group();
  const crops: THREE.Object3D[] = [];

  // 4 tilled soil strips
  for (let row = 0; row < 4; row++) {
    const rz = -2.2 + row * 1.45;
    g.add(makeBox(5.2, 0.22, 0.95, p.soilDark, 0, 0.11, rz, false, true));

    // Crops along each row
    for (let col = 0; col < 6; col++) {
      const cx = -2.1 + col * 0.84;
      const crop = new THREE.Group();
      crop.position.set(cx, 0.22, rz);
      const isWheat = row < 2;
      crop.add(makeBox(0.18, isWheat ? 0.65 : 0.36, 0.18, p.cropGreen, 0, isWheat ? 0.32 : 0.18, 0));
      if (isWheat) {
        crop.add(makeBox(0.26, 0.34, 0.26, p.wheatGold, 0, 0.72, 0));
      } else {
        crop.add(makeBox(0.32, 0.22, 0.32, p.leafLight, 0, 0.38, 0));
      }
      g.add(crop);
      crops.push(crop);
    }
  }

  // Cute low wooden fence along back & left edges
  for (let i = 0; i < 6; i++) {
    g.add(makeBox(0.18, 0.75, 0.18, p.woodDark, -2.75 + i * 1.1, 0.38, -3.15));
  }
  g.add(makeBox(5.6, 0.14, 0.12, p.woodWall, 0, 0.56, -3.15));
  g.add(makeBox(5.6, 0.14, 0.12, p.woodWall, 0, 0.28, -3.15));

  for (let i = 0; i < 5; i++) {
    g.add(makeBox(0.18, 0.75, 0.18, p.woodDark, -2.95, 0.38, -2.9 + i * 1.45));
  }
  g.add(makeBox(0.12, 0.14, 5.9, p.woodWall, -2.95, 0.56, 0));

  return { group: g, crops };
}

/** Wooden lakeside pier for fishing */
export function buildLakePier(p: VoxelPalette): THREE.Group {
  const g = new THREE.Group();
  // Planks
  for (let i = 0; i < 5; i++) {
    g.add(makeBox(1.5, 0.14, 0.42, i % 2 === 0 ? p.woodWall : p.boatWood, 0, 0.24, i * 0.5));
  }
  // Support posts
  for (const sx of [-0.62, 0.62]) {
    for (const sz of [0.2, 2.0]) {
      g.add(makeBox(0.18, 0.9, 0.18, p.woodDark, sx, -0.1, sz));
    }
  }
  return g;
}

/** Chill voxel capybara canoe floating on the lake */
export function buildCapybaraCanoe(p: VoxelPalette): THREE.Group {
  const g = new THREE.Group();
  // Canoe hull
  g.add(makeBox(1.85, 0.3, 0.78, p.cream, 0, 0.14, 0));
  g.add(makeBox(1.6, 0.16, 0.64, p.boatWood, 0, 0.26, 0));

  // Two chill capybaras with blue headbands
  for (const cx of [-0.36, 0.38]) {
    g.add(makeBox(0.42, 0.42, 0.42, p.capyBrown, cx, 0.52, 0));
    g.add(makeBox(0.36, 0.3, 0.36, p.capyBrown, cx + 0.08, 0.76, 0));
    g.add(makeBox(0.38, 0.08, 0.38, p.capyHeadband, cx + 0.08, 0.88, 0, false, false));
  }
  return g;
}

/** Cute 3D unisex voxel character with leaf sprout on head & animated limbs */
export interface CharacterRig {
  root: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  fishingRod: THREE.Group;
}

export function buildVoxelCharacter(p: VoxelPalette): CharacterRig {
  const root = new THREE.Group();

  const leftLeg = makeBox(0.24, 0.48, 0.24, p.pants, -0.15, 0.24, 0);
  const rightLeg = makeBox(0.24, 0.48, 0.24, p.pants, 0.15, 0.24, 0);

  // Cozy sweater torso + cream scarf
  const torso = makeBox(0.58, 0.62, 0.36, p.sweater, 0, 0.78, 0);
  const scarf = makeBox(0.62, 0.14, 0.4, p.cream, 0, 1.06, 0);

  const leftArm = makeBox(0.2, 0.52, 0.2, p.sweater, -0.4, 0.78, 0);
  const rightArm = makeBox(0.2, 0.52, 0.2, p.sweater, 0.4, 0.78, 0);

  // Head + warm hair + cute eyes + leaf sprout
  const head = makeBox(0.62, 0.58, 0.58, p.skin, 0, 1.42, 0);
  const hairTop = makeBox(0.68, 0.22, 0.64, p.hair, 0, 1.72, -0.02);
  const hairBack = makeBox(0.68, 0.48, 0.22, p.hair, 0, 1.46, -0.24);
  const eyeL = makeBox(0.08, 0.1, 0.04, p.darkEye, -0.14, 1.4, 0.3, false, false);
  const eyeR = makeBox(0.08, 0.1, 0.04, p.darkEye, 0.14, 1.4, 0.3, false, false);

  // Tiny green sprout on top of head
  const stem = makeBox(0.07, 0.24, 0.07, p.sprout, 0, 1.92, 0, false, false);
  const leaf = makeBox(0.22, 0.12, 0.1, p.leafLight, 0.12, 2.02, 0, false, false);

  // Fishing rod (shown only when fishing at the lake)
  const fishingRod = new THREE.Group();
  fishingRod.position.set(0.36, 0.9, 0.2);
  const rodStick = makeBox(0.06, 0.06, 1.65, p.woodDark, 0, 0.32, 0.75, false, false);
  rodStick.rotation.x = -0.35;
  const line = makeBox(0.02, 1.1, 0.02, p.cream, 0, 0.05, 1.48, false, false);
  const bobber = makeBox(0.14, 0.14, 0.14, p.appleRed, 0, -0.48, 1.48, false, false);
  fishingRod.add(rodStick, line, bobber);
  fishingRod.visible = false;

  root.add(
    leftLeg,
    rightLeg,
    torso,
    scarf,
    leftArm,
    rightArm,
    head,
    hairTop,
    hairBack,
    eyeL,
    eyeR,
    stem,
    leaf,
    fishingRod
  );

  return { root, leftLeg, rightLeg, leftArm, rightArm, fishingRod };
}

/** Fluffy 3D stepped voxel cloud floating in the sky */
export function buildVoxelCloud(p: VoxelPalette, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.add(makeBox(3.4, 0.75, 1.6, p.cloudWhite, 0, 0, 0, false, false));
  g.add(makeBox(2.0, 0.7, 1.4, p.cloudWhite, -0.35, 0.6, 0, false, false));
  g.add(makeBox(1.3, 0.5, 1.2, p.cloudWhite, 0.85, 0.45, 0.1, false, false));
  g.scale.setScalar(scale);
  return g;
}
