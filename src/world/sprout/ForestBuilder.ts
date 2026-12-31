import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { isLake, SCALE, STEP, type FallingLeaf, type SwayProp } from './constants';

export interface ForestRefs {
  swayProps: SwayProp[];
  fallingLeaves: FallingLeaf[];
  shakeChopTree: (treeIdx: 1 | 2, shakeOffsetPx: number) => void;
}

/**
 * Builds the Top-Right Natural Forest (dense core -> sparse edge),
 * scattered lone trees, boulders, farm mushrooms, lakeside flowers,
 * forest undergrowth, and drifting pixel leaves.
 */
export function buildForestAndProps(
  sheets: SproutSheets,
  groundLayer: Container,
  depthLayer: Container
): ForestRefs {
  const { biomSheet } = sheets;
  const swayProps: SwayProp[] = [];
  const fallingLeaves: FallingLeaf[] = [];

  const slimTree = sliceTex(biomSheet, 0, 0, 16, 32);
  const lushTree = sliceTex(biomSheet, 16, 0, 32, 32);
  const appleTree = sliceTex(biomSheet, 48, 0, 32, 32);
  const redMush = sliceTex(biomSheet, 80, 0, 16, 16);
  const redMushSingle = sliceTex(biomSheet, 96, 0, 16, 16);
  const purpleMush = sliceTex(biomSheet, 128, 0, 16, 16);
  const rockSmall = sliceTex(biomSheet, 112, 16, 16, 16);
  const rockBig = sliceTex(biomSheet, 128, 16, 16, 16);
  const stump1 = sliceTex(biomSheet, 48, 32, 16, 16);
  const stump2 = sliceTex(biomSheet, 64, 32, 16, 16);
  const logProp = sliceTex(biomSheet, 80, 32, 16, 16);
  const flowerY = sliceTex(biomSheet, 112, 32, 16, 16);
  const flowerP = sliceTex(biomSheet, 112, 48, 16, 16);
  const berryBush = sliceTex(biomSheet, 0, 48, 16, 16);
  const plainBush = sliceTex(biomSheet, 16, 48, 16, 16);

  const placeProp = (
    tex: Texture,
    col: number,
    row: number,
    zOff = 0,
    scaleMult = 1,
    swayAmp = 0
  ) => {
    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 1);
    sp.scale.set(SCALE * scaleMult);
    sp.x = col * STEP;
    sp.y = row * STEP;
    sp.zIndex = Math.round(sp.y + zOff);
    depthLayer.addChild(sp);
    if (swayAmp > 0) {
      swayProps.push({
        sprite: sp,
        phase: col * 0.32 + row * 0.22,
        amp: swayAmp,
        speed: 1.25 + ((col * 7 + row * 3) % 5) * 0.1
      });
    }
  };

  const treeShadows = new Graphics();
  groundLayer.addChild(treeShadows);

  // Lakeside flowers
  for (const [fc, fr, ft] of [
    [44.5, 16.7, flowerY],
    [39.8, 17.4, flowerP],
    [35.2, 23.2, flowerY],
    [53.4, 16.8, flowerP]
  ] as [number, number, Texture][]) {
    placeProp(ft, fc, fr, 0, 1.05);
  }

  // Large, well-spaced boulders ONLY in Forest & Lakeside
  const mapBoulders: [number, number, Texture, number][] = [
    [35.2, 6.2, rockBig, 1.5],
    [44.4, 15.2, rockBig, 1.6],
    [55.2, 15.6, rockBig, 1.55],
    [34.2, 15.0, rockSmall, 1.3],
    [37.2, 20.8, rockBig, 1.45],
    [33.4, 25.4, rockBig, 1.6],
    [51.2, 16.6, rockSmall, 1.35]
  ];
  for (const [rc, rr, rt, rScale] of mapBoulders) {
    placeProp(rt, rc, rr, 0, rScale);
  }

  // Scattered mushrooms around House & Farm area (no rocks in farm!)
  const farmMushrooms: [number, number, Texture, number][] = [
    [6.0, 9.4, redMush, 1.15],
    [18.8, 6.4, purpleMush, 1.15],
    [8.4, 19.6, redMushSingle, 1.15],
    [21.8, 15.2, redMush, 1.1],
    [24.4, 18.6, purpleMush, 1.15],
    [12.6, 18.8, redMushSingle, 1.1]
  ];
  for (const [mc, mr, mt, mScale] of farmMushrooms) {
    placeProp(mt, mc, mr, 0, mScale);
  }

  // Natural radial-gradient Forest (Dense Top-Right Core -> Feathered Outer Edge)
  const treeKinds = [lushTree, appleTree, lushTree, slimTree];
  for (let r = 2.0; r <= 15.8; r += 1.45) {
    for (let c = 35.5; c <= 66.0; c += 1.55) {
      const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const frac2 = Math.abs(Math.sin(c * 31.7 + r * 17.3));
      const frac3 = Math.abs(Math.cos(c * 19.1 + r * 43.7));

      const tc = c + (frac - 0.5) * 0.95;
      const tr = r + (frac2 - 0.5) * 0.8;

      const westEdge = 36.2 + Math.pow(Math.max(0, tr - 3) / 13, 1.5) * 4.5;
      if (tc < westEdge) continue;
      if (Math.hypot(tc - 39.2, tr - 10.6) < 1.85) continue;
      if (isLake(Math.round(tc), Math.round(tr)) || isLake(Math.round(tc), Math.round(tr + 1))) {
        continue;
      }

      const westDepth = Math.min(1, (tc - westEdge) / 9.5);
      const southDepth = Math.min(1, (16.2 - tr) / 5.5);
      const depth = Math.max(0, Math.min(1, westDepth * 0.6 + southDepth * 0.4));

      const spawnProb = 0.28 + Math.pow(depth, 0.75) * 0.68;
      if (frac3 > spawnProb) continue;

      const tex = treeKinds[Math.floor((frac * 10 + frac2 * 7) % treeKinds.length)];
      const treeScale = 1.2 + depth * 0.48 + frac * 0.2;

      treeShadows
        .ellipse(tc * STEP, tr * STEP - 4, 24 * treeScale, 11 * treeScale)
        .fill({ color: 0x3b7038, alpha: 0.14 });

      placeProp(tex, tc, tr, 0, treeScale, 0.026 + frac * 0.012);
    }
  }

  // Scattered lone trees outside forest edge
  const scatteredTrees: [number, number, Texture, number][] = [
    [33.8, 5.2, lushTree, 1.22],
    [28.6, 5.4, slimTree, 1.15],
    [35.0, 13.6, appleTree, 1.2],
    [34.2, 16.0, lushTree, 1.16],
    [22.4, 5.6, appleTree, 1.25],
    [6.0, 6.2, lushTree, 1.25],
    [4.8, 13.6, appleTree, 1.18],
    [22.5, 22.4, lushTree, 1.22]
  ];
  for (const [sc, sr, st, sScale] of scatteredTrees) {
    treeShadows
      .ellipse(sc * STEP, sr * STEP - 4, 24 * sScale, 11 * sScale)
      .fill({ color: 0x3b7038, alpha: 0.14 });
    placeProp(st, sc, sr, 0, sScale, 0.028);
  }

  // Drifting pixel leaves in forest breeze
  const leafColors = [0x8ee878, 0x64ba66, 0xff9ebb];
  for (let i = 0; i < 10; i++) {
    const lg = new Graphics();
    lg.rect(0, 0, 5, 3).fill(leafColors[i % leafColors.length]);
    const ox = (35 + ((i * 2.9) % 24)) * STEP;
    const oy = (3 + ((i * 1.8) % 10)) * STEP;
    lg.x = ox;
    lg.y = oy;
    lg.zIndex = 9000;
    depthLayer.addChild(lg);
    fallingLeaves.push({
      gfx: lg,
      ox,
      oy,
      life: i * 0.55,
      maxLife: 5.5,
      speed: 14 + (i % 3) * 5
    });
  }

  // Forest floor undergrowth
  for (const [bc, br, bt, sc] of [
    [37.4, 10.6, berryBush, 1.2],
    [41.4, 10.8, berryBush, 1.25],
    [37.8, 12.8, plainBush, 1.15],
    [41.2, 12.6, berryBush, 1.2],
    [44.6, 13.8, plainBush, 1.25],
    [48.2, 14.6, berryBush, 1.2],
    [35.4, 14.8, berryBush, 1.15],
    [38.2, 12.0, redMush, 1.1],
    [40.6, 12.2, purpleMush, 1.15],
    [36.4, 9.6, redMush, 1.1],
    [43.8, 11.8, purpleMush, 1.1],
    [39.8, 9.8, logProp, 1.25],
    [37.2, 11.6, stump1, 1.2],
    [41.8, 11.6, stump2, 1.2],
    [39.4, 16.6, rockBig, 1.25],
    [36.4, 21.8, rockBig, 1.2]
  ] as [number, number, Texture, number][]) {
    placeProp(bt, bc, br, 0, sc);
  }

  // 2 Dedicated Harvestable Trees right beside the forest clearing waypoints so the axe hits REAL trees!
  const makeChopTree = (col: number, row: number, tex: Texture) => {
    treeShadows
      .ellipse(col * STEP, row * STEP - 4, 28, 12)
      .fill({ color: 0x3b7038, alpha: 0.16 });
    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 1);
    sp.scale.set(SCALE * 1.28);
    sp.x = col * STEP;
    sp.y = row * STEP;
    sp.zIndex = Math.round(sp.y);
    depthLayer.addChild(sp);
    swayProps.push({ sprite: sp, phase: col * 0.4, amp: 0.025, speed: 1.3 });
    return { sprite: sp, baseX: sp.x };
  };
  const chopTree1 = makeChopTree(40.1, 9.8, lushTree);
  const chopTree2 = makeChopTree(41.4, 11.2, appleTree);

  const shakeChopTree = (treeIdx: 1 | 2, shakeOffsetPx: number) => {
    const target = treeIdx === 1 ? chopTree1 : chopTree2;
    target.sprite.x = target.baseX + shakeOffsetPx;
  };

  return { swayProps, fallingLeaves, shakeChopTree };
}
