import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { isLake, SCALE, STEP, type FallingLeaf, type SwayProp } from './constants';
import type { Obstacle } from './Pathfinder';

export interface ForestRefs {
  swayProps: SwayProp[];
  fallingLeaves: FallingLeaf[];
  shakeChopTree: (treeIdx: 1 | 2, shakeOffsetPx: number) => void;
  shakeOrchardTree: (treeIdx: 1 | 2, shakeOffsetPx: number) => void;
  obstacles: Obstacle[];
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
  const obstacles: Obstacle[] = [];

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
    if (
      tex === lushTree ||
      tex === slimTree ||
      tex === appleTree ||
      tex === rockBig ||
      tex === rockSmall ||
      tex === stump1 ||
      tex === stump2 ||
      tex === logProp ||
      tex === berryBush ||
      tex === plainBush
    ) {
      obstacles.push({ c: Math.floor(col), r: Math.floor(row - 0.15) });
    }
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

  // Natural radial-gradient Timber Forest (Dense Top-Right Core -> Feathered Outer Edge, mostly timber trees!)
  const treeKinds = [
    lushTree,
    lushTree,
    slimTree,
    lushTree,
    slimTree,
    lushTree,
    lushTree,
    slimTree,
    lushTree,
    slimTree,
    lushTree,
    appleTree // rare occasional fruit tree (~8%)
  ];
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
      // Keep a clear walking corridor from the avenue into the woodcutting clearing
      if (tc > 36.2 && tc < 40.0 && tr > 7.2 && tr < 10.8) continue;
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
    [35.0, 13.6, lushTree, 1.2],
    [34.2, 16.0, lushTree, 1.16],
    [22.4, 5.6, lushTree, 1.25],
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

  // Timber forest floor undergrowth (mostly plain green bushes, logs, stumps & mushrooms)
  for (const [bc, br, bt, sc] of [
    [37.4, 10.6, plainBush, 1.2],
    [41.4, 10.8, plainBush, 1.25],
    [37.8, 12.8, plainBush, 1.15],
    [41.2, 12.6, plainBush, 1.2],
    [44.6, 13.8, plainBush, 1.25],
    [48.2, 14.6, berryBush, 1.2],
    [35.4, 14.8, plainBush, 1.15],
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
    obstacles.push({ c: Math.floor(col), r: Math.floor(row - 0.15) });
    return { sprite: sp, baseX: sp.x };
  };
  const chopTree1 = makeChopTree(40.1, 9.8, lushTree);
  const chopTree2 = makeChopTree(41.4, 11.2, slimTree);

  const shakeChopTree = (treeIdx: 1 | 2, shakeOffsetPx: number) => {
    const target = treeIdx === 1 ? chopTree1 : chopTree2;
    target.sprite.x = target.baseX + shakeOffsetPx;
  };

  // === ZONE 5 (BOTTOM-LEFT): WILD FRUIT ORCHARD / BERRY WOODS (cols 4..18, rows 19.8..27.2) ===
  const orchardTrees: [number, number, Texture, number][] = [
    [5.6, 20.2, appleTree, 1.38],
    [8.2, 20.0, appleTree, 1.32],
    [15.4, 21.6, appleTree, 1.28],
    [6.4, 22.8, lushTree, 1.35],
    [11.4, 24.0, appleTree, 1.4],
    [14.4, 24.2, appleTree, 1.3],
    [8.2, 25.2, appleTree, 1.38],
    [5.2, 25.6, slimTree, 1.3],
    [16.8, 24.8, lushTree, 1.28],
    [12.8, 26.2, appleTree, 1.34]
  ];
  for (const [oc, or, ot, oScale] of orchardTrees) {
    treeShadows
      .ellipse(oc * STEP, or * STEP - 4, 24 * oScale, 11 * oScale)
      .fill({ color: 0x3b7038, alpha: 0.14 });
    placeProp(ot, oc, or, 0, oScale, 0.028);
  }

  // 2 Interactive Wild Fruit Trees right beside the Orchard Path so the character shakes REAL fruit trees!
  const orchardTree1 = makeChopTree(11.6, 21.6, appleTree);
  const orchardTree2 = makeChopTree(9.2, 23.2, appleTree);

  const shakeOrchardTree = (treeIdx: 1 | 2, shakeOffsetPx: number) => {
    const target = treeIdx === 1 ? orchardTree1 : orchardTree2;
    target.sprite.x = target.baseX + shakeOffsetPx;
  };

  // Wild berry bushes, flowers, stumps & mushrooms carpeting the Bottom-Left Fruit Woods
  for (const [bc, br, bt, sc] of [
    [10.2, 20.6, berryBush, 1.25],
    [13.8, 23.0, berryBush, 1.25],
    [7.2, 22.4, berryBush, 1.2],
    [9.8, 24.6, berryBush, 1.28],
    [15.8, 24.4, berryBush, 1.2],
    [6.6, 25.6, plainBush, 1.2],
    [12.4, 24.0, redMush, 1.15],
    [8.6, 24.8, purpleMush, 1.15],
    [14.6, 21.2, flowerP, 1.1],
    [10.6, 22.4, flowerY, 1.1],
    [16.2, 21.6, stump1, 1.15]
  ] as [number, number, Texture, number][]) {
    placeProp(bt, bc, br, 0, sc);
  }

  return { swayProps, fallingLeaves, shakeChopTree, shakeOrchardTree, obstacles };
}
