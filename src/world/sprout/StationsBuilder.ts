import { Container, Graphics, Text } from 'pixi.js';
import { STEP } from './constants';

export interface PantryView {
  wood: number;
  water: number;
  troughWater: boolean;
  bread: number;
  fireLit: boolean;
}

export interface StationsController {
  update: (worldTime: number, pantry: PantryView, raining: boolean) => void;
}

/**
 * Logical village stations that visibly mirror the live pantry:
 * - Woodpile beside the campfire (grows with chopped wood)
 * - Rain barrel by the house (fills with stored / rain water)
 * - Animal water trough in the pen (filled by the character or by rain)
 * - Wooden signposts at every junction so the map reads logically
 */
export function buildStations(depthLayer: Container): StationsController {
  // === WOODPILE ===
  const woodGfx = new Graphics();
  woodGfx.x = 18.5 * STEP;
  woodGfx.y = 7.05 * STEP;
  woodGfx.zIndex = Math.round(woodGfx.y);
  depthLayer.addChild(woodGfx);

  // === RAIN BARREL ===
  const barrelGfx = new Graphics();
  barrelGfx.x = 6.7 * STEP;
  barrelGfx.y = 6.95 * STEP;
  barrelGfx.zIndex = Math.round(barrelGfx.y);
  depthLayer.addChild(barrelGfx);

  // === ANIMAL WATER TROUGH ===
  const troughGfx = new Graphics();
  troughGfx.x = 28.0 * STEP;
  troughGfx.y = 13.7 * STEP;
  troughGfx.zIndex = Math.round(troughGfx.y);
  depthLayer.addChild(troughGfx);

  // === SIGNPOSTS ===
  const signs: [number, number, string][] = [
    [20.5, 7.45, 'Vườn quả ↓'],
    [22.6, 7.45, 'Chuồng ↓'],
    [30.2, 7.45, 'Hồ ↓'],
    [35.9, 7.45, 'Rừng →']
  ];
  for (const [sc, sr, label] of signs) {
    const root = new Container();
    root.x = sc * STEP;
    root.y = sr * STEP;
    root.zIndex = Math.round(root.y);
    const g = new Graphics();
    const txt = new Text({
      text: label,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 9,
        fontWeight: '700',
        fill: 0x4a2f1c
      }
    });
    const bw = Math.ceil(txt.width) + 10;
    g.ellipse(0, 1, bw / 2 + 2, 3).fill({ color: 0x2c5228, alpha: 0.22 });
    g.rect(-2, -16, 4, 17).fill(0x7c4f31);
    g.roundRect(-bw / 2, -30, bw, 15, 3).fill(0x6b4c3b);
    g.roundRect(-bw / 2 + 1.5, -28.5, bw - 3, 12, 2).fill(0xe0b887);
    txt.anchor.set(0.5, 0.5);
    txt.x = 0;
    txt.y = -22.5;
    root.addChild(g, txt);
    depthLayer.addChild(root);
  }

  let lastWood = -1;
  let lastWaterLevel = -1;
  let lastTrough: boolean | null = null;
  let lastRainBarrel = false;
  let lastAnimDraw = -1;

  const drawWood = (count: number) => {
    woodGfx.clear();
    woodGfx.ellipse(0, 2, 24, 6).fill({ color: 0x2c5228, alpha: 0.22 });
    const logs = Math.min(8, count);
    if (logs === 0) {
      woodGfx.roundRect(-9, -6, 18, 8, 3).fill(0x9b6b45);
      return;
    }
    for (let i = 0; i < logs; i++) {
      const row = i < 4 ? 0 : 1;
      const col = i < 4 ? i : i - 4;
      const lx = -18 + col * 9 + (row === 1 ? 4.5 : 0);
      const ly = -3 - row * 7;
      woodGfx.roundRect(lx, ly, 10, 7, 3).fill(0x6b4c3b);
      woodGfx.roundRect(lx + 1, ly + 1, 8, 5, 2).fill(0xb88456);
      woodGfx.circle(lx + 5, ly + 3.5, 1.6).fill(0xd4a373);
    }
  };

  const drawBarrel = (level: number, raining: boolean, t: number) => {
    barrelGfx.clear();
    barrelGfx.ellipse(0, 3, 15, 5).fill({ color: 0x2c5228, alpha: 0.22 });
    barrelGfx.roundRect(-11, -22, 22, 25, 5).fill(0x6b4c3b);
    barrelGfx.roundRect(-9.5, -20, 19, 22, 4).fill(0xb88456);
    barrelGfx.rect(-11, -14, 22, 3).fill(0x64748b);
    barrelGfx.rect(-11, -4, 22, 3).fill(0x64748b);
    barrelGfx.ellipse(0, -22, 11, 4).fill(0x4e3220);
    if (level > 0) {
      const wy = -22 + (3 - level) * 1.1;
      barrelGfx.ellipse(0, wy, 9, 3.2).fill(0x7dd3fc);
      barrelGfx.ellipse(-2, wy - 0.5, 4, 1.2).fill({ color: 0xe0f2fe, alpha: 0.8 });
    }
    if (raining) {
      const r = 2 + ((t * 5) % 5);
      barrelGfx.ellipse(0, -22, r + 3, (r + 3) * 0.35).stroke({ width: 1, color: 0xe0f2fe, alpha: 0.7 });
    }
  };

  const drawTrough = (filled: boolean, t: number) => {
    troughGfx.clear();
    troughGfx.ellipse(0, 3, 28, 6).fill({ color: 0x2c5228, alpha: 0.22 });
    troughGfx.roundRect(-24, -10, 48, 14, 4).fill(0x5e3c28);
    troughGfx.roundRect(-22, -8, 44, 10, 3).fill(0x9b6b45);
    if (filled) {
      troughGfx.roundRect(-20, -7, 40, 6, 3).fill(0x7dd3fc);
      const sx = -14 + ((t * 8) % 28);
      troughGfx.rect(sx, -6, 6, 1.5).fill({ color: 0xf0f9ff, alpha: 0.85 });
    } else {
      troughGfx.roundRect(-20, -7, 40, 6, 3).fill(0x6d4229);
    }
  };

  return {
    update(worldTime, pantry, raining) {
      if (pantry.wood !== lastWood) {
        lastWood = pantry.wood;
        drawWood(pantry.wood);
      }
      const level = Math.min(3, pantry.water);
      // Animated water surfaces only redraw ~10 times per second to stay cheap
      const animTick = worldTime - lastAnimDraw > 0.1;
      if (animTick) lastAnimDraw = worldTime;
      if (level !== lastWaterLevel || (raining && animTick) || (lastRainBarrel && !raining)) {
        lastWaterLevel = level;
        lastRainBarrel = raining;
        drawBarrel(level, raining, worldTime);
      }
      if (pantry.troughWater !== lastTrough || (pantry.troughWater && animTick)) {
        lastTrough = pantry.troughWater;
        drawTrough(pantry.troughWater, worldTime);
      }
    }
  };
}
