import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { createWoodenBoatTexture, sliceTex, type SproutSheets } from './assets';
import { isLake, MAP_COLS, MAP_ROWS, SCALE, STEP } from './constants';

/**
 * Manages the Bottom-Right Curved Lake:
 * animated water tiles, shoreline foam, swimming fish silhouettes,
 * expanding ripples, sun glints, bobbing lily pads, floating wooden rowboat,
 * and the wooden fishing pier with 4 water stilts.
 */
export class LakeSystem {
  private waterSprites: { sprite: Sprite; phase: number }[] = [];
  private waterFrames: Texture[] = [];
  private waterFxGfx = new Graphics();
  private shoreTiles: { x: number; y: number; top: boolean; left: boolean }[] = [];
  private lakeRipples: { x: number; y: number; life: number; maxLife: number }[] = [];
  private lakeFishes: { cx: number; cy: number; rx: number; ry: number; speed: number; phase: number }[] = [];
  private lilySprites: { sprite: Sprite; baseY: number; phase: number }[] = [];
  private lakeBoat: Sprite | null = null;
  private lakeBoatTex: Texture | null = null;
  private bobberTarget: { x: number; y: number; reeling: boolean } | null = null;
  private attractedFishPos = { x: 44.5 * STEP, y: 19.6 * STEP, active: false };

  public setFishingBobber(x: number, y: number, reeling = false): void {
    this.bobberTarget = { x, y, reeling };
    if (!this.attractedFishPos.active) {
      this.attractedFishPos = { x: x + 46, y: y + 20, active: true };
    }
  }

  public clearFishingBobber(): void {
    this.bobberTarget = null;
    this.attractedFishPos.active = false;
  }

  public build(
    sheets: SproutSheets,
    waterLayer: Container,
    groundLayer: Container,
    depthLayer: Container
  ): void {
    const { waterSheet, bridgeSheet, biomSheet } = sheets;

    // 1. Animated water tiles inside curved lake + 1-tile bleed under shoreline
    this.waterFrames = [0, 1, 2, 3].map(i => sliceTex(waterSheet, i * 16, 0, 16, 16));
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const nearLake =
          isLake(c, r) ||
          isLake(c + 1, r) ||
          isLake(c, r + 1) ||
          isLake(c + 1, r + 1);
        if (!nearLake) continue;

        const sp = new Sprite(this.waterFrames[0]);
        sp.scale.set(SCALE);
        sp.x = c * STEP;
        sp.y = r * STEP;
        waterLayer.addChild(sp);
        this.waterSprites.push({ sprite: sp, phase: (c + r) * 0.55 });

        if (isLake(c, r)) {
          const topGrass = !isLake(c, r - 1);
          const leftGrass = !isLake(c - 1, r);
          if (topGrass || leftGrass) {
            this.shoreTiles.push({ x: c * STEP, y: r * STEP, top: topGrass, left: leftGrass });
          }
        }
      }
    }

    waterLayer.addChild(this.waterFxGfx);

    for (let i = 0; i < 6; i++) {
      this.lakeRipples.push({
        x: (41 + ((i * 3.1) % 14)) * STEP,
        y: (19 + ((i * 2.7) % 11)) * STEP,
        life: i * 0.65,
        maxLife: 3.4
      });
    }
    for (let i = 0; i < 5; i++) {
      this.lakeFishes.push({
        cx: (43 + i * 2.6) * STEP,
        cy: (20.5 + (i % 3) * 3.0) * STEP,
        rx: 42 + (i % 3) * 18,
        ry: 24 + (i % 2) * 16,
        speed: 0.45 + i * 0.08,
        phase: i * 1.4
      });
    }

    // 2. Seamless wooden fishing pier with 4 water stilts
    const pierY = 17.95 * STEP;
    const pierStilts = new Graphics();
    const stiltCols = [40.35 * STEP, 41.72 * STEP];
    const backStiltY = pierY + 5;
    const frontStiltY = pierY + STEP - 6;

    for (const sx of stiltCols) {
      pierStilts.ellipse(sx + 4, backStiltY + 14, 7, 3).fill({ color: 0xeefbff, alpha: 0.45 });
      pierStilts.rect(sx, backStiltY, 8, 15).fill(0x633c23);
      pierStilts.rect(sx + 2, backStiltY, 4, 13).fill(0x8e603d);
    }
    for (const sx of stiltCols) {
      pierStilts.ellipse(sx + 4, frontStiltY + 16, 8, 3.5).fill({ color: 0xeefbff, alpha: 0.65 });
      pierStilts.ellipse(sx + 4, frontStiltY + 16, 5.5, 2.2).fill({ color: 0x4e8e96, alpha: 0.35 });
      pierStilts.rect(sx, frontStiltY, 8, 17).fill(0x7c4f31);
      pierStilts.rect(sx + 2, frontStiltY, 4, 15).fill(0xb88456);
      pierStilts.rect(sx + 4, frontStiltY, 2, 15).fill(0x9b6b45);
    }
    groundLayer.addChild(pierStilts);

    const hBridge = sliceTex(bridgeSheet, 32, 0, 48, 16);
    const pier1 = new Sprite(hBridge);
    pier1.scale.set(SCALE);
    pier1.x = 36.8 * STEP;
    pier1.y = pierY;
    groundLayer.addChild(pier1);

    const pier2 = new Sprite(hBridge);
    pier2.scale.set(SCALE);
    pier2.x = 39.2 * STEP;
    pier2.y = pierY;
    groundLayer.addChild(pier2);

    // 3. Lily pads bobbing on the lake
    const lily1 = sliceTex(biomSheet, 112, 64, 16, 16);
    const lily2 = sliceTex(biomSheet, 128, 64, 16, 16);
    const lilyCoords: [number, number, Texture][] = [
      [44.2, 19.6, lily1],
      [48.6, 21.0, lily2],
      [42.4, 23.2, lily2],
      [38.0, 25.0, lily1],
      [46.8, 25.6, lily1],
      [35.2, 27.4, lily2]
    ];
    lilyCoords.forEach(([lc, lr, t], idx) => {
      const sp = new Sprite(t);
      sp.anchor.set(0.5, 1);
      sp.scale.set(SCALE);
      sp.x = lc * STEP;
      sp.y = lr * STEP;
      sp.zIndex = Math.round(sp.y - 120);
      depthLayer.addChild(sp);
      this.lilySprites.push({ sprite: sp, baseY: sp.y, phase: idx * 1.1 });
    });

    // 4. Floating wooden rowboat
    this.lakeBoatTex = createWoodenBoatTexture();
    const boat = new Sprite(this.lakeBoatTex);
    boat.anchor.set(0.5, 0.75);
    boat.scale.set(SCALE);
    boat.x = 45.2 * STEP;
    boat.y = 21.8 * STEP;
    boat.zIndex = Math.round(boat.y);
    depthLayer.addChild(boat);
    this.lakeBoat = boat;
  }

  public update(dt: number, worldTime: number): void {
    const frameCount = this.waterFrames.length;
    if (frameCount > 0) {
      for (let i = 0; i < this.waterSprites.length; i++) {
        const ws = this.waterSprites[i];
        const idx = Math.floor(worldTime * 2.1 + ws.phase) % frameCount;
        ws.sprite.texture = this.waterFrames[idx];
      }
    }

    this.waterFxGfx.clear();

    const foamPulse = Math.sin(worldTime * 2.2) * 1.8;
    for (let i = 0; i < this.shoreTiles.length; i++) {
      const st = this.shoreTiles[i];
      if (st.top) {
        this.waterFxGfx.rect(st.x, st.y, STEP, 4).fill({ color: 0x4e8e96, alpha: 0.28 });
        const fy = st.y + 4 + Math.max(0, foamPulse);
        this.waterFxGfx.rect(st.x + 4, fy, STEP - 8, 2).fill({ color: 0xeefbff, alpha: 0.55 });
      }
      if (st.left) {
        const fx = st.x + 3 + Math.max(0, foamPulse * 0.7);
        this.waterFxGfx.rect(fx, st.y + 4, 2, STEP - 8).fill({ color: 0xeefbff, alpha: 0.42 });
      }
    }

    for (let i = 0; i < this.lakeFishes.length; i++) {
      const f = this.lakeFishes[i];
      // Fish #0 notices the fishing bobber and swims directly toward it!
      if (i === 0 && this.bobberTarget) {
        if (!this.bobberTarget.reeling) {
          const dx = this.bobberTarget.x - this.attractedFishPos.x;
          const dy = this.bobberTarget.y - this.attractedFishPos.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            this.attractedFishPos.x += (dx / dist) * 32 * dt;
            this.attractedFishPos.y += (dy / dist) * 32 * dt;
          }
          const dir = dx >= 0 ? 1 : -1;
          const fx = this.attractedFishPos.x;
          const fy = this.attractedFishPos.y;
          this.waterFxGfx.ellipse(fx, fy, 7.5, 3.2).fill({ color: 0x2a6678, alpha: 0.56 });
          this.waterFxGfx
            .poly([fx - dir * 6, fy, fx - dir * 11, fy - 3, fx - dir * 11, fy + 3])
            .fill({ color: 0x2a6678, alpha: 0.56 });
        }
        continue;
      }
      const ang = worldTime * f.speed + f.phase;
      const fx = f.cx + Math.cos(ang) * f.rx;
      const fy = f.cy + Math.sin(ang) * f.ry;
      const dir = -Math.sin(ang) >= 0 ? 1 : -1;
      this.waterFxGfx.ellipse(fx, fy, 7, 3).fill({ color: 0x3b7a8c, alpha: 0.42 });
      this.waterFxGfx
        .poly([fx - dir * 6, fy, fx - dir * 11, fy - 3, fx - dir * 11, fy + 3])
        .fill({ color: 0x3b7a8c, alpha: 0.42 });
    }

    for (const rp of this.lakeRipples) {
      rp.life += dt;
      if (rp.life >= rp.maxLife) rp.life = 0;
      const t = rp.life / rp.maxLife;
      const radius = 4 + t * 18;
      const alpha = (1 - t) * 0.55;
      this.waterFxGfx
        .ellipse(rp.x, rp.y, radius, radius * 0.55)
        .stroke({ width: 1.8, color: 0xeefbff, alpha });
    }

    for (let i = 0; i < 14; i++) {
      const sx = (41 + ((i * 3.7 + worldTime * 0.25) % 16)) * STEP;
      const sy = (18.5 + ((i * 2.3) % 12)) * STEP;
      const alpha = Math.max(0, Math.sin(worldTime * 2.8 + i * 1.3)) * 0.72;
      if (alpha > 0.1) {
        this.waterFxGfx.rect(sx, sy, 8, 2.5).fill({ color: 0xffffff, alpha });
      }
    }

    for (const lp of this.lilySprites) {
      lp.sprite.y = lp.baseY + Math.sin(worldTime * 1.8 + lp.phase) * 2;
    }

    if (this.lakeBoat) {
      const bx = 45.2 * STEP + Math.sin(worldTime * 0.45) * 24;
      const by = 21.8 * STEP + Math.sin(worldTime * 1.7) * 2.5 + Math.cos(worldTime * 0.35) * 8;
      this.lakeBoat.x = bx;
      this.lakeBoat.y = by;
      this.lakeBoat.rotation = Math.sin(worldTime * 1.3) * 0.045;
      this.lakeBoat.zIndex = Math.round(by);
    }
  }

  public destroy(): void {
    this.lakeBoatTex?.destroy(true);
    this.lakeBoatTex = null;
  }
}
