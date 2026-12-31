import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { SCALE, STEP, type SmokePuff, type SwayProp } from './constants';

export type CropStage = 'empty' | 'sprout' | 'mid' | 'mature';

export interface CropPlotController {
  setPlotStage: (plotIndex: 1 | 2, stage: CropStage) => void;
  setPlotWet: (plotIndex: 1 | 2, wet: boolean) => void;
}

export interface HomesteadRefs {
  chestFrames: Texture[];
  homeChestSp: Sprite;
  feedChestSp: Sprite;
  smokePuffs: SmokePuff[];
  swayProps: SwayProp[];
  cropController: CropPlotController;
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

  // === 3. INTERACTIVE GROWING CROPS + WET SOIL OVERLAYS ===
  const wetPlot1 = new Graphics();
  wetPlot1.roundRect(7 * STEP + 4, 10 * STEP + 4, 5 * STEP - 8, 3 * STEP - 8, 6).fill({ color: 0x4b2f1c, alpha: 0.28 });
  wetPlot1.visible = false;
  groundLayer.addChild(wetPlot1);

  const wetPlot2 = new Graphics();
  wetPlot2.roundRect(13 * STEP + 4, 14 * STEP + 4, 5 * STEP - 8, 3 * STEP - 8, 6).fill({ color: 0x4b2f1c, alpha: 0.28 });
  wetPlot2.visible = false;
  groundLayer.addChild(wetPlot2);

  const wheatSprout = sliceTex(plantsSheet, 16, 0, 16, 16);
  const wheatYoung = sliceTex(plantsSheet, 32, 0, 16, 16);
  const wheatMid = sliceTex(plantsSheet, 48, 0, 16, 16);
  const wheatMature = sliceTex(plantsSheet, 64, 0, 16, 16);

  const berrySprout = sliceTex(plantsSheet, 16, 16, 16, 16);
  const berryYoung = sliceTex(plantsSheet, 32, 16, 16, 16);
  const berryMid = sliceTex(plantsSheet, 48, 16, 16, 16);
  const berryMature = sliceTex(plantsSheet, 64, 16, 16, 16);

  const plot1Sprites: Sprite[] = [];
  const plot2Sprites: Sprite[] = [];

  const farmCols = [7, 8, 9, 10, 11, 13, 14, 15, 16, 17];
  const farmRows = [10, 11, 12, 14, 15, 16];
  for (const c of farmCols) {
    for (const r of farmRows) {
      const isWheat = r <= 12;
      const stage = (c * 3 + r * 5) % 5;
      const tex = isWheat
        ? stage === 0
          ? wheatYoung
          : stage <= 2
            ? wheatMid
            : wheatMature
        : stage === 0
          ? berryYoung
          : stage <= 2
            ? berryMid
            : berryMature;
      const cp = new Sprite(tex);
      cp.anchor.set(0.5, 1);
      cp.scale.set(SCALE);
      cp.x = (c + 0.5) * STEP;
      cp.y = (r + 0.85) * STEP;
      cp.zIndex = Math.round(cp.y);
      depthLayer.addChild(cp);
      swayProps.push({ sprite: cp, phase: c * 0.5 + r * 0.3, amp: 0.048, speed: 1.9 });

      // Track Plot 1 (top-left wheat) & Plot 2 (bottom-right berry) for real logical farming reactions!
      if (c >= 7 && c <= 11 && r >= 10 && r <= 12) {
        plot1Sprites.push(cp);
      } else if (c >= 13 && c <= 17 && r >= 14 && r <= 16) {
        plot2Sprites.push(cp);
      }
    }
  }

  const cropController: CropPlotController = {
    setPlotStage(plotIndex, stage) {
      const list = plotIndex === 1 ? plot1Sprites : plot2Sprites;
      const isWheat = plotIndex === 1;
      for (const sp of list) {
        if (stage === 'empty') {
          sp.visible = false;
        } else {
          sp.visible = true;
          if (stage === 'sprout') sp.texture = isWheat ? wheatSprout : berrySprout;
          else if (stage === 'mid') sp.texture = isWheat ? wheatMid : berryMid;
          else sp.texture = isWheat ? wheatMature : berryMature;
        }
      }
    },
    setPlotWet(plotIndex, wet) {
      if (plotIndex === 1) wetPlot1.visible = wet;
      else wetPlot2.visible = wet;
    }
  };

  return { chestFrames, homeChestSp, feedChestSp, smokePuffs, swayProps, cropController };
}
