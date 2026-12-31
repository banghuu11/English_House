import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { SCALE, STEP, type SmokePuff, type SwayProp } from './constants';

export type CropStage = 'empty' | 'sprout' | 'young' | 'mid' | 'mature';
export type PlotIndex = 1 | 2 | 3 | 4;
export type CampfireState = 'off' | 'lit' | 'cooking';

export interface CropPlotController {
  getPlotStage: (plotIndex: PlotIndex) => CropStage;
  setPlotStage: (plotIndex: PlotIndex, stage: CropStage) => void;
  setPlotWet: (plotIndex: PlotIndex, wet: boolean) => void;
  startGradualGrowth: (plotIndex: PlotIndex) => void;
  setWeatherEffect: (raining: boolean, growthMult: number) => void;
  update: (dt: number, worldTime: number) => void;
}

export interface CampfireController {
  setState: (state: CampfireState) => void;
  update: (worldTime: number) => void;
}

export interface HomesteadRefs {
  chestFrames: Texture[];
  homeChestSp: Sprite;
  feedChestSp: Sprite;
  smokePuffs: SmokePuff[];
  swayProps: SwayProp[];
  cropController: CropPlotController;
  campfireController: CampfireController;
}

/**
 * Builds the Cozy Wooden House (walls, windows, door, pitched roof, chimney + smoke),
 * Home Storage Chest, Sunflowers, Crop Farm 4-sided fence + interactive growing crops,
 * and Livestock Pen 4-sided fence + Chicken Coop + Feed Chest.
 */
export function buildHomestead(
  sheets: SproutSheets,
  groundLayer: Container,
  depthLayer: Container
): HomesteadRefs {
  const {
    roofSheet,
    wallSheet,
    doorSheet,
    fenceSheet,
    biomSheet,
    plantsSheet,
    coopSheet,
    chestSheet
  } = sheets;

  const smokePuffs: SmokePuff[] = [];
  const swayProps: SwayProp[] = [];

  // === 1. COZY WOODEN HOUSE (Top-Left) ===
  const houseGroup = new Container();
  const wallLeft = sliceTex(wallSheet, 0, 32, 16, 16);
  const wallMid = sliceTex(wallSheet, 16, 32, 16, 16);
  const wallWin = sliceTex(wallSheet, 48, 32, 16, 16);
  const wallRight = sliceTex(wallSheet, 32, 32, 16, 16);
  const doorClosed = sliceTex(doorSheet, 0, 16, 16, 16);

  const roofBackL = sliceTex(roofSheet, 0, 16, 16, 16);
  const roofBackM = sliceTex(roofSheet, 16, 16, 16, 16);
  const roofBackR = sliceTex(roofSheet, 32, 16, 16, 16);
  const roofRidgeL = sliceTex(roofSheet, 0, 40, 16, 16);
  const roofRidgeM = sliceTex(roofSheet, 16, 40, 16, 16);
  const roofRidgeR = sliceTex(roofSheet, 32, 40, 16, 16);
  const roofFrontL = sliceTex(roofSheet, 0, 64, 16, 16);
  const roofFrontM = sliceTex(roofSheet, 16, 64, 16, 16);
  const roofFrontR = sliceTex(roofSheet, 32, 64, 16, 16);
  const chimney = sliceTex(roofSheet, 96, 0, 16, 16);

  const houseShadow = new Graphics();
  houseShadow.roundRect(-4, 2.85 * STEP, 5 * STEP + 8, 0.48 * STEP, 12).fill({ color: 0x2c5228, alpha: 0.25 });
  houseGroup.addChild(houseShadow);

  [wallLeft, wallMid, wallMid, wallMid, wallRight].forEach((wt, i) => {
    const s = new Sprite(wt);
    s.scale.set(SCALE);
    s.x = i * STEP;
    s.y = 1.45 * STEP;
    houseGroup.addChild(s);
  });

  [wallLeft, wallWin, wallMid, wallWin, wallRight].forEach((wt, i) => {
    const s = new Sprite(wt);
    s.scale.set(SCALE);
    s.x = i * STEP;
    s.y = 2.05 * STEP;
    houseGroup.addChild(s);
  });
  const doorSp = new Sprite(doorClosed);
  doorSp.scale.set(SCALE);
  doorSp.x = 2 * STEP;
  doorSp.y = 2.05 * STEP;
  houseGroup.addChild(doorSp);

  const roofCols = 5;
  for (let i = 0; i < roofCols; i++) {
    const backTex = i === 0 ? roofBackL : i === roofCols - 1 ? roofBackR : roofBackM;
    const ridgeTex = i === 0 ? roofRidgeL : i === roofCols - 1 ? roofRidgeR : roofRidgeM;
    const frontTex = i === 0 ? roofFrontL : i === roofCols - 1 ? roofFrontR : roofFrontM;

    const sb = new Sprite(backTex);
    sb.scale.set(SCALE);
    sb.x = i * STEP;
    sb.y = 0.0 * STEP;
    houseGroup.addChild(sb);

    const sr = new Sprite(ridgeTex);
    sr.scale.set(SCALE);
    sr.x = i * STEP;
    sr.y = 0.6 * STEP;
    houseGroup.addChild(sr);

    const sf = new Sprite(frontTex);
    sf.scale.set(SCALE);
    sf.x = i * STEP;
    sf.y = 1.18 * STEP;
    houseGroup.addChild(sf);
  }

  const chimSp = new Sprite(chimney);
  chimSp.scale.set(SCALE);
  chimSp.x = 3.55 * STEP;
  chimSp.y = -0.32 * STEP;
  houseGroup.addChild(chimSp);

  houseGroup.x = 8.0 * STEP;
  houseGroup.y = 4.0 * STEP;
  houseGroup.zIndex = Math.round(7.1 * STEP);
  depthLayer.addChild(houseGroup);

  // Rising white chimney smoke puffs
  const smokeOx = houseGroup.x + 4.05 * STEP;
  const smokeOy = houseGroup.y - 0.36 * STEP;
  for (let i = 0; i < 4; i++) {
    const sm = new Graphics();
    sm.rect(-4, -4, 8, 8).fill({ color: 0xffffff, alpha: 0.78 });
    sm.x = smokeOx;
    sm.y = smokeOy;
    sm.zIndex = 9500;
    depthLayer.addChild(sm);
    smokePuffs.push({ gfx: sm, ox: smokeOx, oy: smokeOy, life: i * 0.85 });
  }

  // Animated 5-frame Home Storage Chest
  const chestFrames = [0, 1, 2, 3, 4].map(i => sliceTex(chestSheet, i * 48, 0, 48, 48));
  const homeChestSp = new Sprite(chestFrames[0]);
  homeChestSp.anchor.set(0.5, 0.75);
  homeChestSp.scale.set(SCALE * 0.9);
  homeChestSp.x = 14.8 * STEP;
  homeChestSp.y = 6.9 * STEP;
  homeChestSp.zIndex = Math.round(homeChestSp.y);
  depthLayer.addChild(homeChestSp);

  // === OUTDOOR STONE CAMPFIRE & HANGING COOKING POT (Right beside House Chest!) ===
  const campfireRoot = new Container();
  campfireRoot.x = 16.8 * STEP;
  campfireRoot.y = 6.85 * STEP;
  campfireRoot.zIndex = Math.round(campfireRoot.y);

  const campfireBase = new Graphics();
  // Soft shadow + stone ring + crossed logs
  campfireBase.ellipse(0, 4, 18, 9).fill({ color: 0x2c5228, alpha: 0.25 });
  const stoneRing: [number, number][] = [
    [-12, 2], [-7, 7], [0, 8], [7, 7], [12, 2], [9, -3], [-9, -3], [0, -5]
  ];
  for (const [sx, sy] of stoneRing) {
    campfireBase.roundRect(sx - 4, sy - 3, 8, 6, 2).fill(0x64748b);
    campfireBase.roundRect(sx - 3, sy - 3, 6, 3, 1).fill(0x94a3b8);
  }
  // Crossed wooden firewood logs inside stone ring
  campfireBase.rect(-8, -1, 16, 4).fill(0x7c4f31);
  campfireBase.rect(-6, -3, 12, 3).fill(0x9b6b45);
  // Wooden tripod stand holding iron stew pot over the fire
  campfireBase.moveTo(-14, 2).lineTo(0, -24).lineTo(14, 2).stroke({ width: 3, color: 0x5e3c28 });
  campfireBase.moveTo(0, -24).lineTo(0, -14).stroke({ width: 2, color: 0x334155 });
  // Iron stew pot
  campfireBase.roundRect(-9, -15, 18, 11, 4).fill(0x1e293b);
  campfireBase.rect(-10, -15, 20, 3).fill(0x475569);

  const campfireFx = new Graphics();
  campfireRoot.addChild(campfireBase, campfireFx);
  depthLayer.addChild(campfireRoot);

  let campfireState: CampfireState = 'off';
  const campfireController: CampfireController = {
    setState(state) {
      campfireState = state;
    },
    update(worldTime) {
      campfireFx.clear();
      if (campfireState === 'off') return;

      const flicker = Math.sin(worldTime * 16) * 1.5;
      const isCooking = campfireState === 'cooking';

      // Warm glowing orange campfire halo on grass
      campfireFx.ellipse(0, 2, 26 + flicker, 14 + flicker * 0.5).fill({ color: 0xff8c32, alpha: 0.24 });

      // Animated 3-layer pixel flames licking beneath the pot!
      campfireFx.rect(-7, -7 + flicker * 0.3, 14, 9).fill(0xea580c);
      campfireFx.rect(-5, -10 - flicker * 0.4, 10, 9).fill(0xf97316);
      campfireFx.rect(-3, -8 + flicker * 0.2, 6, 6).fill(0xfacc15);

      // Rising glowing ember sparks
      for (let i = 0; i < 3; i++) {
        const st = (worldTime * 1.3 + i * 0.33) % 1;
        const ex = Math.sin(worldTime * 5 + i * 2) * 8;
        const ey = -10 - st * 26;
        campfireFx.rect(ex, ey, 2.5, 2.5).fill({ color: 0xfde047, alpha: 1 - st });
      }

      // Bubbling golden stew & rising white aromatic steam puffs when cooking!
      if (isCooking) {
        campfireFx.rect(-7, -14, 14, 2.5).fill(0xf59e0b);
        for (let i = 0; i < 4; i++) {
          const ct = (worldTime * 1.1 + i * 0.25) % 1;
          const cx = Math.sin(worldTime * 3 + i * 1.8) * 6 + (i - 1.5) * 3;
          const cy = -18 - ct * 24;
          campfireFx.circle(cx, cy, 3 + ct * 3.5).fill({ color: 0xffffff, alpha: (1 - ct) * 0.78 });
        }
      }
    }
  };

  // Sunflowers beside house
  const sunflower = sliceTex(biomSheet, 128, 32, 16, 32);
  for (const [col, row] of [
    [7.4, 7.0],
    [13.6, 7.0]
  ]) {
    const sf = new Sprite(sunflower);
    sf.anchor.set(0.5, 1);
    sf.scale.set(SCALE);
    sf.x = col * STEP;
    sf.y = row * STEP;
    sf.zIndex = Math.round(sf.y);
    depthLayer.addChild(sf);
    swayProps.push({ sprite: sf, phase: col * 0.32 + row * 0.22, amp: 0.045, speed: 1.4 });
  }

  // === 2. FENCES: CROP FARM & LIVESTOCK PEN ===
  const fTopL = sliceTex(fenceSheet, 16, 0, 16, 16);
  const fTopM = sliceTex(fenceSheet, 32, 0, 16, 16);
  const fTopR = sliceTex(fenceSheet, 48, 0, 16, 16);
  const fBotL = sliceTex(fenceSheet, 16, 32, 16, 16);
  const fBotM = sliceTex(fenceSheet, 32, 32, 16, 16);
  const fBotR = sliceTex(fenceSheet, 48, 32, 16, 16);
  const fVert = sliceTex(fenceSheet, 0, 16, 16, 16);
  const fEndL = sliceTex(fenceSheet, 48, 48, 16, 16);
  const fEndR = sliceTex(fenceSheet, 16, 48, 16, 16);

  const addFence = (tex: Texture, c: number, r: number) => {
    const fs = new Sprite(tex);
    fs.anchor.set(0, 1);
    fs.scale.set(SCALE);
    fs.x = c * STEP;
    fs.y = r * STEP;
    fs.zIndex = Math.round(fs.y);
    depthLayer.addChild(fs);
  };

  for (let fc = 6; fc <= 18; fc++) {
    if (fc === 12 || fc === 13) continue;
    let t = fTopM;
    if (fc === 6) t = fTopL;
    else if (fc === 18) t = fTopR;
    else if (fc === 11) t = fEndL;
    else if (fc === 14) t = fEndR;
    addFence(t, fc, 10);
  }
  for (let fc = 6; fc <= 18; fc++) {
    addFence(fc === 6 ? fBotL : fc === 18 ? fBotR : fBotM, fc, 18);
  }
  for (let fr = 11; fr <= 17; fr++) {
    addFence(fVert, 6, fr);
    addFence(fVert, 18, fr);
  }

  for (let fc = 20; fc <= 29; fc++) {
    if (fc === 24 || fc === 25) continue;
    let t = fTopM;
    if (fc === 20) t = fTopL;
    else if (fc === 29) t = fTopR;
    else if (fc === 23) t = fEndL;
    else if (fc === 26) t = fEndR;
    addFence(t, fc, 10);
  }
  for (let fc = 20; fc <= 29; fc++) {
    addFence(fc === 20 ? fBotL : fc === 29 ? fBotR : fBotM, fc, 18);
  }
  for (let fr = 11; fr <= 17; fr++) {
    addFence(fVert, 20, fr);
    addFence(fVert, 29, fr);
  }

  const coop = new Sprite(coopSheet);
  coop.anchor.set(0.5, 1);
  coop.scale.set(SCALE);
  coop.x = 22.3 * STEP;
  coop.y = 12.6 * STEP;
  coop.zIndex = Math.round(coop.y);
  depthLayer.addChild(coop);

  const feedChestSp = new Sprite(chestFrames[0]);
  feedChestSp.anchor.set(0.5, 0.75);
  feedChestSp.scale.set(SCALE * 0.85);
  feedChestSp.x = 27.6 * STEP;
  feedChestSp.y = 11.4 * STEP;
  feedChestSp.zIndex = Math.round(feedChestSp.y);
  depthLayer.addChild(feedChestSp);

  // === 3. INTERACTIVE GROWING CROPS + WET SOIL OVERLAYS FOR ALL 4 PLOTS ===
  const plotMeta: Record<PlotIndex, { c0: number; r0: number; isWheat: boolean; initialStage: CropStage }> = {
    1: { c0: 7, r0: 10, isWheat: true, initialStage: 'empty' },    // Top-Left: ready to hoe & seed on Visit 1
    2: { c0: 13, r0: 10, isWheat: true, initialStage: 'mature' },  // Top-Right: ripe & ready to harvest on Visit 1
    3: { c0: 7, r0: 14, isWheat: false, initialStage: 'mid' },     // Bottom-Left: steadily ripening for Visit 2
    4: { c0: 13, r0: 14, isWheat: false, initialStage: 'young' }   // Bottom-Right: young shoots growing for Visit 3
  };

  const wetOverlays: Record<PlotIndex, Graphics> = {
    1: new Graphics(),
    2: new Graphics(),
    3: new Graphics(),
    4: new Graphics()
  };
  for (const idx of [1, 2, 3, 4] as const) {
    const m = plotMeta[idx];
    wetOverlays[idx]
      .roundRect(m.c0 * STEP + 4, m.r0 * STEP + 4, 5 * STEP - 8, 3 * STEP - 8, 6)
      .fill({ color: 0x4b2f1c, alpha: 0.28 });
    wetOverlays[idx].visible = false;
    groundLayer.addChild(wetOverlays[idx]);
  }

  const wheatSprout = sliceTex(plantsSheet, 16, 0, 16, 16);
  const wheatYoung = sliceTex(plantsSheet, 32, 0, 16, 16);
  const wheatMid = sliceTex(plantsSheet, 48, 0, 16, 16);
  const wheatMature = sliceTex(plantsSheet, 64, 0, 16, 16);

  const berrySprout = sliceTex(plantsSheet, 16, 16, 16, 16);
  const berryYoung = sliceTex(plantsSheet, 32, 16, 16, 16);
  const berryMid = sliceTex(plantsSheet, 48, 16, 16, 16);
  const berryMature = sliceTex(plantsSheet, 64, 16, 16, 16);

  const plotSprites: Record<PlotIndex, Sprite[]> = { 1: [], 2: [], 3: [], 4: [] };

  for (const idx of [1, 2, 3, 4] as const) {
    const m = plotMeta[idx];
    for (let dc = 0; dc < 5; dc++) {
      for (let dr = 0; dr < 3; dr++) {
        const c = m.c0 + dc;
        const r = m.r0 + dr;
        const cp = new Sprite(m.isWheat ? wheatMature : berryMature);
        cp.anchor.set(0.5, 1);
        cp.scale.set(SCALE);
        cp.x = (c + 0.5) * STEP;
        cp.y = (r + 0.85) * STEP;
        cp.zIndex = Math.round(cp.y);
        depthLayer.addChild(cp);
        swayProps.push({ sprite: cp, phase: c * 0.5 + r * 0.3, amp: 0.048, speed: 1.9 });
        plotSprites[idx].push(cp);
      }
    }
  }

  const ripeSparkleGfx = new Graphics();
  ripeSparkleGfx.zIndex = 9200;
  depthLayer.addChild(ripeSparkleGfx);

  const stageOrder: CropStage[] = ['empty', 'sprout', 'young', 'mid', 'mature'];
  const plotState: Record<PlotIndex, { stage: CropStage; growing: boolean; timer: number; popScale: number }> = {
    1: { stage: 'empty', growing: false, timer: 0, popScale: 0 },
    2: { stage: 'mature', growing: false, timer: 0, popScale: 0 },
    3: { stage: 'mid', growing: true, timer: 0, popScale: 0 },
    4: { stage: 'young', growing: true, timer: 0, popScale: 0 }
  };

  const applyStage = (plotIndex: PlotIndex, stage: CropStage, pop = true) => {
    plotState[plotIndex].stage = stage;
    if (pop) plotState[plotIndex].popScale = 0.22;
    const list = plotSprites[plotIndex];
    const isWheat = plotMeta[plotIndex].isWheat;
    for (const sp of list) {
      if (stage === 'empty') {
        sp.visible = false;
      } else {
        sp.visible = true;
        if (stage === 'sprout') sp.texture = isWheat ? wheatSprout : berrySprout;
        else if (stage === 'young') sp.texture = isWheat ? wheatYoung : berryYoung;
        else if (stage === 'mid') sp.texture = isWheat ? wheatMid : berryMid;
        else sp.texture = isWheat ? wheatMature : berryMature;
      }
    }
  };

  for (const idx of [1, 2, 3, 4] as const) {
    applyStage(idx, plotMeta[idx].initialStage, false);
  }

  let weatherRain = false;
  let growthMult = 1;

  const cropController: CropPlotController = {
    getPlotStage(plotIndex) {
      return plotState[plotIndex].stage;
    },
    setPlotStage(plotIndex, stage) {
      plotState[plotIndex].growing = false;
      plotState[plotIndex].timer = 0;
      applyStage(plotIndex, stage, true);
    },
    setPlotWet(plotIndex, wet) {
      wetOverlays[plotIndex].visible = wet;
    },
    setWeatherEffect(raining, mult) {
      weatherRain = raining;
      growthMult = mult;
    },
    startGradualGrowth(plotIndex) {
      if (plotState[plotIndex].stage === 'mature') return;
      plotState[plotIndex].growing = true;
      plotState[plotIndex].timer = 0;
    },
    update(dt, worldTime) {
      for (const idx of [1, 2, 3, 4] as const) {
        const st = plotState[idx];
        const list = plotSprites[idx];

        if (st.popScale > 0) {
          st.popScale = Math.max(0, st.popScale - dt * 1.4);
          for (const sp of list) {
            sp.scale.set(SCALE * (1 + st.popScale));
          }
        }

        // Peaceful, realistic stage-by-stage growth (~80s total from sprout to ripe harvest!)
        // Rain waters every growing crop automatically!
        if (weatherRain && !st.growing && (st.stage === 'sprout' || st.stage === 'young' || st.stage === 'mid')) {
          st.growing = true;
          wetOverlays[idx].visible = true;
        }
        if (st.growing) {
          st.timer += dt * growthMult;
          const stepSec = st.stage === 'sprout' ? 22 : st.stage === 'young' ? 28 : 30;
          if (st.timer >= stepSec) {
            st.timer = 0;
            const curPos = stageOrder.indexOf(st.stage);
            if (curPos < stageOrder.length - 1) {
              const nextStage = stageOrder[curPos + 1];
              applyStage(idx, nextStage, true);
              if (nextStage === 'mature') {
                st.growing = false;
                wetOverlays[idx].visible = false;
              }
            } else {
              st.growing = false;
            }
          }
        }
      }

      // Gentle golden harvest-ready twinkle over ANY mature plot!
      ripeSparkleGfx.clear();
      for (const idx of [1, 2, 3, 4] as const) {
        if (plotState[idx].stage !== 'mature') continue;
        const m = plotMeta[idx];
        for (let i = 0; i < 4; i++) {
          const a = Math.max(0, Math.sin(worldTime * 3.2 + idx * 1.9 + i * 1.7));
          if (a < 0.25) continue;
          const sx = (m.c0 + 0.7 + ((i * 1.35) % 4)) * STEP;
          const sy = (m.r0 + 0.5 + ((i * 0.9) % 2.2)) * STEP;
          ripeSparkleGfx.rect(sx - 1, sy - 3, 2, 6).fill({ color: 0xfff8c4, alpha: a * 0.9 });
          ripeSparkleGfx.rect(sx - 3, sy - 1, 6, 2).fill({ color: 0xfff8c4, alpha: a * 0.9 });
        }
      }
    }
  };

  return { chestFrames, homeChestSp, feedChestSp, smokePuffs, swayProps, cropController, campfireController };
}
