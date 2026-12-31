import { Application, Container, Graphics, Sprite, Text } from 'pixi.js';
import { createTopDownSpriteAtlas, type TopDownSpriteAtlas } from './topDownSprites';
import {
  ACTIVITY_LABELS,
  LOOT_META,
  type CharacterActivity,
  type LootType,
  type TimeOfDay,
  type WorldInventory,
  type WorldMode,
  type WorldSnapshot
} from './types';

// Vast Top-Down 2.5D ("Góc nhìn thượng đế" Stardew Valley style) world dimensions
const WORLD_W = 1920;
const WORLD_H = 1120;
const SPRITE_SCALE = 2.4;

// World waypoints (x, y)
const WAYPOINTS = {
  homePorch: { x: 640, y: 400 },
  farmField: { x: 370, y: 525 },
  lakePier: { x: 875, y: 435 },
  forestGrove: { x: 1410, y: 390 }
} as const;

const WORK_CYCLE: CharacterActivity[] = [
  'rowing_to_farm',
  'farming',
  'rowing_to_pond',
  'fishing',
  'rowing_to_forest',
  'foraging',
  'returning'
];

interface FloatingLoot {
  text: Text;
  life: number;
  maxLife: number;
}

/**
 * PixiJS v8 (WebGPU / WebGL) Top-Down 2.5D Pixel-Art Cozy World:
 * Wide Meadow + Wooden House + Big Lake (with Pier, Capybara Canoes, Floating Hut & Crab Traps)
 * + Fenced Farm Field + Lush Forest — with Y-sorted 2.5D depth & smooth camera tracking.
 */
export class TopDownWorldEngine {
  private app: Application | null = null;
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;
  private destroyed = false;

  private atlas: TopDownSpriteAtlas | null = null;
  private timeOfDay: TimeOfDay = 'morning';
  private mode: WorldMode = 'idle';
  private activity: CharacterActivity = 'resting';
  private cycleIdx = 0;
  private actionTimer = 0;
  private rendererType: 'WebGPU' | 'WebGL' | 'Init' = 'Init';
  private inventory: WorldInventory = { fruit: 0, fish: 0, wood: 0, herb: 0 };
  private sessionSeconds = 0;
  private snapshotTimer = 0;
  private worldTime = 0;

  private worldRoot = new Container();
  private groundLayer = new Container();
  private depthLayer = new Container(); // sortableChildren = true for true 2.5D Y-sorting!
  private popupLayer = new Container();
  private tintOverlay = new Graphics();

  private waterSparkles = new Graphics();
  private crops: Sprite[] = [];
  private smokePuffs: { gfx: Graphics; life: number; ox: number; oy: number }[] = [];
  private capyBoats: { sprite: Sprite; cx: number; cy: number; rx: number; ry: number; speed: number; phase: number }[] = [];
  private charRoot = new Container();
  private charSprite!: Sprite;
  private rodGfx = new Graphics();
  private popups: FloatingLoot[] = [];

  private charX: number = WAYPOINTS.homePorch.x;
  private charY: number = WAYPOINTS.homePorch.y;
  private charFacing: 1 | -1 = 1;
  private camX = 900;
  private camY = 430;

  private handleResize = () => {
    if (!this.app || this.destroyed) return;
    this.redrawTintOverlay();
    this.updateCamera(1);
  };

  constructor(hostEl: HTMLElement, onSnapshot: (snap: WorldSnapshot) => void) {
    this.hostEl = hostEl;
    this.onSnapshot = onSnapshot;
  }

  public async init() {
    const app = new Application();
    await app.init({
      preference: 'webgpu',
      resizeTo: this.hostEl,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      backgroundColor: 0x76c74f
    });

    if (this.destroyed) {
      app.destroy(true, { children: true });
      return;
    }

    this.app = app;
    this.hostEl.appendChild(app.canvas);
    app.canvas.style.display = 'block';
    app.canvas.style.width = '100%';
    app.canvas.style.height = '100%';
    app.canvas.style.imageRendering = 'pixelated';

    const rName = app.renderer.name?.toLowerCase() ?? '';
    this.rendererType = rName.includes('webgpu') ? 'WebGPU' : 'WebGL';

    this.atlas = createTopDownSpriteAtlas();

    this.depthLayer.sortableChildren = true;
    this.worldRoot.addChild(this.groundLayer, this.depthLayer, this.popupLayer);
    app.stage.addChild(this.worldRoot, this.tintOverlay);

    this.buildTopDownWorld();
    this.redrawTintOverlay();
    this.updateCamera(1);

    window.addEventListener('resize', this.handleResize);
    app.ticker.add(ticker => {
      if (document.hidden) return;
      const dt = Math.min(ticker.deltaMS / 1000, 0.05);
      this.update(dt);
    });

    this.emitSnapshot();
  }

  public setMode(mode: WorldMode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === 'working') {
      this.cycleIdx = 0;
      this.activity = WORK_CYCLE[0];
      this.actionTimer = 0;
    } else {
      this.activity = 'resting';
      this.actionTimer = 0;
    }
    this.emitSnapshot();
  }

  public setTimeOfDay(tod: TimeOfDay) {
    if (this.timeOfDay === tod) return;
    this.timeOfDay = tod;
    this.redrawTintOverlay();
    this.emitSnapshot();
  }

  public triggerStudyReward(preferred?: LootType) {
    const pool: LootType[] = ['fruit', 'fish', 'wood', 'herb'];
    const type = preferred ?? pool[Math.floor(Math.random() * pool.length)];
    this.inventory[type] += 1;
    this.spawnLootPopup(type, this.charX, this.charY - 72);
    this.emitSnapshot();
  }

  public destroy() {
    this.destroyed = true;
    window.removeEventListener('resize', this.handleResize);
    this.atlas?.destroy();
    this.atlas = null;
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
  }

  private placeSprite(
    tex: TopDownSpriteAtlas[Exclude<keyof TopDownSpriteAtlas, 'destroy'>],
    x: number,
    y: number,
    scale = SPRITE_SCALE,
    zOffset = 0
  ): Sprite {
    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 1);
    sp.scale.set(scale);
    sp.x = x;
    sp.y = y;
    sp.zIndex = Math.round(y + zOffset);
    this.depthLayer.addChild(sp);
    return sp;
  }

  private buildTopDownWorld() {
    if (!this.atlas) return;
    const a = this.atlas;
    const g = new Graphics();

    // 1. VAST MEADOW BASE (Đồng cỏ rộng trải đầy màn hình)
    g.rect(0, 0, WORLD_W, WORLD_H).fill(0x76c74f);
    // Subtle pixel meadow patches & wildflowers
    for (let i = 0; i < 120; i++) {
      const gx = (i * 157) % WORLD_W;
      const gy = (i * 97) % WORLD_H;
      g.rect(gx, gy, 24, 14).fill(i % 2 === 0 ? 0x84d65a : 0x69ba45);
      if (i % 3 === 0) {
        g.rect(gx + 6, gy + 4, 4, 4).fill(i % 6 === 0 ? 0xfff3b0 : 0xffffff);
      }
      if (i % 7 === 0) {
        g.rect(gx + 14, gy + 6, 4, 4).fill(0xffb5c2);
      }
    }

    // 2. WARM DIRT / STONE PATHWAYS connecting House <-> Farm <-> Lake Pier <-> Forest
    const drawPath = (x: number, y: number, w: number, h: number) => {
      g.roundRect(x, y, w, h, 16).fill(0xdcc79e);
      g.roundRect(x + 4, y + 4, w - 8, h - 8, 12).fill(0xe8d7b2);
    };
    drawPath(590, 360, 76, 175); // House porch south
    drawPath(355, 485, 310, 56); // To farm field
    drawPath(630, 412, 240, 52); // To lake pier
    drawPath(630, 260, 780, 50); // Scenic northern trail to forest
    drawPath(1360, 260, 62, 180); // Into forest clearing

    // 3. BIG NATURAL LAKE (Cái hồ rộng — bờ đất nâu + viền cỏ xanh giống ảnh mẫu!)
    // Terracotta overhanging bank (2.5D depth rim)
    g.roundRect(825, 290, 455, 285, 64).fill(0x5ea63e);
    g.roundRect(835, 304, 435, 268, 56).fill(0x9a4b32);
    // Bright water surface
    g.roundRect(835, 326, 435, 246, 52).fill(0x4fb5f6);
    g.roundRect(855, 344, 395, 212, 44).fill(0x5bc4fa);
    // Soft underwater depth band at bottom of lake
    g.roundRect(870, 470, 365, 86, 36).fill({ color: 0x4575c7, alpha: 0.35 });

    // Wooden Fishing Pier extending into the lake
    g.rect(820, 418, 92, 40).fill(0x3b2418);
    g.rect(822, 420, 88, 36).fill(0xc48e58);
    for (let px = 834; px < 906; px += 12) {
      g.rect(px, 420, 2, 36).fill(0x8c5b34);
    }
    g.rect(898, 456, 8, 14).fill(0x6d4229);
    g.rect(856, 456, 8, 14).fill(0x6d4229);

    // 4. FENCED FARM FIELD (Cánh đồng lúa & rau có hàng rào gỗ)
    g.roundRect(215, 385, 310, 220, 14).fill(0x64b342);
    // 2 rich tilled soil plots
    g.roundRect(235, 405, 270, 74, 8).fill(0x6e4128);
    g.roundRect(235, 505, 270, 74, 8).fill(0x6e4128);
    for (let row = 0; row < 3; row++) {
      g.rect(245, 418 + row * 22, 250, 8).fill(0x59321d);
      g.rect(245, 518 + row * 22, 250, 8).fill(0x59321d);
    }
    // Cute top & left wooden fence
    g.rect(215, 380, 310, 8).fill(0x9c663b);
    for (let fx = 220; fx <= 515; fx += 36) {
      g.rect(fx, 372, 8, 22).fill(0x784c30);
    }

    this.groundLayer.addChild(g, this.waterSparkles);

    // 5. COZY WOODEN HOUSE (Ngôi nhà)
    const house = this.placeSprite(a.house, 630, 378, 2.5);
    // Chimney smoke puffs
    const smokeOx = house.x + 36;
    const smokeOy = house.y - 138;
    for (let i = 0; i < 4; i++) {
      const sm = new Graphics();
      sm.rect(-5, -5, 10, 10).fill({ color: 0xffffff, alpha: 0.72 });
      sm.x = smokeOx;
      sm.y = smokeOy;
      sm.zIndex = 9999;
      this.depthLayer.addChild(sm);
      this.smokePuffs.push({ gfx: sm, life: i * 0.75, ox: smokeOx, oy: smokeOy });
    }

    // 6. FARM CROPS (Lúa vàng + Rau xanh)
    for (let col = 0; col < 6; col++) {
      const cx = 262 + col * 42;
      this.crops.push(this.placeSprite(a.wheatCrop, cx, 434, 2.1));
      this.crops.push(this.placeSprite(a.wheatCrop, cx, 470, 2.1));
      this.crops.push(this.placeSprite(a.veggieCrop, cx, 536, 2.1));
      this.crops.push(this.placeSprite(a.veggieCrop, cx, 570, 2.1));
    }

    // 7. LAKE PROPS (Capybaras, Floating Hut, Crab Traps, Lily Pads, Cattails — Luna's Fishing Garden vibes!)
    this.placeSprite(a.floatingHut, 1175, 425, 2.3);
    this.placeSprite(a.crabTrap, 945, 535, 2.2);
    this.placeSprite(a.crabTrap, 1210, 520, 2.2);
    this.placeSprite(a.lilyPad, 965, 390, 2.2, -20);
    this.placeSprite(a.lilyPad, 1120, 515, 2.2, -20);
    this.placeSprite(a.cattails, 865, 365, 2.3);
    this.placeSprite(a.cattails, 1255, 385, 2.3);
    this.placeSprite(a.cattails, 855, 540, 2.3);

    // Two chill capybara canoes paddling in the lake
    const cap1 = this.placeSprite(a.capyBoat, 1020, 445, 2.2);
    this.capyBoats.push({ sprite: cap1, cx: 1030, cy: 440, rx: 58, ry: 26, speed: 0.42, phase: 0 });
    const cap2 = this.placeSprite(a.capyBoat, 1110, 495, 2.0);
    this.capyBoats.push({ sprite: cap2, cx: 1105, cy: 492, rx: 46, ry: 20, speed: 0.34, phase: 2.2 });

    // 8. LUSH FOREST & MEADOW TREES (Khu rừng rậm bên phải & đồi phía trên)
    const treePlacements: [number, number, 'red' | 'orange' | 'pine'][] = [
      // Dense Forest on the right
      [1355, 245, 'red'],
      [1465, 215, 'pine'],
      [1580, 240, 'orange'],
      [1690, 260, 'pine'],
      [1520, 345, 'red'],
      [1635, 375, 'pine'],
      [1745, 355, 'orange'],
      [1345, 470, 'pine'],
      [1485, 485, 'red'],
      [1610, 510, 'pine'],
      [1720, 495, 'red'],
      [1390, 600, 'orange'],
      [1540, 615, 'pine'],
      // Upper horizon treeline
      [250, 210, 'pine'],
      [375, 235, 'red'],
      [480, 215, 'orange'],
      [785, 215, 'red'],
      [910, 200, 'pine'],
      [1045, 215, 'orange'],
      [1185, 205, 'red'],
      // Left meadow border
      [140, 350, 'red'],
      [125, 510, 'pine'],
      [155, 650, 'orange']
    ];
    for (const [tx, ty, kind] of treePlacements) {
      const tex = kind === 'red' ? a.fruitTreeRed : kind === 'orange' ? a.fruitTreeOrange : a.pineTree;
      this.placeSprite(tex, tx, ty, 2.35);
    }

    // Forest berry bushes
    for (const [bx, by] of [
      [1385, 340],
      [1470, 410],
      [1560, 445],
      [735, 325],
      [535, 585]
    ]) {
      this.placeSprite(a.berryBush, bx, by, 2.2);
    }

    // 9. AUTONOMOUS CHARACTER
    this.charSprite = new Sprite(a.charIdle);
    this.charSprite.anchor.set(0.5, 1);
    this.charSprite.scale.set(SPRITE_SCALE);
    this.charRoot.addChild(this.charSprite, this.rodGfx);
    this.charRoot.x = this.charX;
    this.charRoot.y = this.charY;
    this.charRoot.zIndex = Math.round(this.charY);
    this.depthLayer.addChild(this.charRoot);
  }

  private redrawTintOverlay() {
    if (!this.app) return;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    this.tintOverlay.clear();
    if (this.timeOfDay === 'sunset') {
      this.tintOverlay.rect(0, 0, w, h).fill({ color: 0xff8c52, alpha: 0.2 });
    } else if (this.timeOfDay === 'night') {
      this.tintOverlay.rect(0, 0, w, h).fill({ color: 0x0f1b3d, alpha: 0.48 });
    }
  }

  private updateCamera(lerpFactor: number) {
    if (!this.app) return;
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    // Smoothly track character while staying inside world bounds
    const targetX = Math.max(w * 0.5, Math.min(WORLD_W - w * 0.5, this.charX * 0.65 + 900 * 0.35));
    const targetY = Math.max(h * 0.38, Math.min(WORLD_H - h * 0.55, this.charY * 0.55 + 420 * 0.45));

    this.camX += (targetX - this.camX) * lerpFactor;
    this.camY += (targetY - this.camY) * lerpFactor;

    // Frame focal point cleanly in the upper ~40% of the screen so the bottom study cards never block the action!
    this.worldRoot.x = Math.round(w * 0.5 - this.camX);
    this.worldRoot.y = Math.round(h * 0.42 - this.camY);
  }

  private spawnLootPopup(type: LootType, x: number, y: number) {
    const meta = LOOT_META[type];
    const txt = new Text({
      text: meta.label,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 14,
        fontWeight: '700',
        fill: 0xffffff,
        stroke: { color: 0x3b2418, width: 3 }
      }
    });
    txt.anchor.set(0.5);
    txt.x = x;
    txt.y = y;
    this.popupLayer.addChild(txt);
    this.popups.push({ text: txt, life: 0, maxLife: 1.7 });
  }

  private update(dt: number) {
    if (!this.app || !this.atlas) return;
    this.worldTime += dt;

    // 1. Lake water sparkles
    this.waterSparkles.clear();
    for (let i = 0; i < 12; i++) {
      const sx = 875 + ((i * 53 + this.worldTime * 16) % 355);
      const sy = 350 + ((i * 37) % 190);
      const alpha = 0.35 + Math.abs(Math.sin(this.worldTime * 2.2 + i)) * 0.5;
      this.waterSparkles.rect(sx, sy, 14, 3).fill({ color: 0xe6f8ff, alpha });
    }

    // 2. Capybara canoes paddling gently
    for (const cb of this.capyBoats) {
      const nx = cb.cx + Math.sin(this.worldTime * cb.speed + cb.phase) * cb.rx;
      const ny = cb.cy + Math.cos(this.worldTime * cb.speed * 0.85 + cb.phase) * cb.ry;
      cb.sprite.scale.x = (nx >= cb.sprite.x ? 1 : -1) * Math.abs(cb.sprite.scale.x);
      cb.sprite.x = nx;
      cb.sprite.y = ny + Math.sin(this.worldTime * 2.4 + cb.phase) * 2;
      cb.sprite.zIndex = Math.round(ny);
    }

    // 3. Crops gentle sway
    for (let i = 0; i < this.crops.length; i++) {
      this.crops[i].skew.x = Math.sin(this.worldTime * 2.1 + i * 0.4) * 0.04;
    }

    // 4. Chimney smoke
    for (const sp of this.smokePuffs) {
      sp.life += dt * 0.6;
      if (sp.life > 3.0) sp.life = 0;
      const t = sp.life / 3.0;
      sp.gfx.x = sp.ox + Math.sin(this.worldTime + sp.life) * 6 + t * 14;
      sp.gfx.y = sp.oy - t * 42;
      sp.gfx.scale.set(0.6 + t * 0.9);
      sp.gfx.alpha = (1 - t) * 0.65;
    }

    // 5. Autonomous Character AI
    this.updateCharacter(dt);

    // 6. Smooth camera tracking
    this.updateCamera(Math.min(1, dt * 1.9));

    // 7. Loot popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      pop.text.y -= 26 * dt;
      pop.text.alpha = Math.max(0, 1 - pop.life / pop.maxLife);
      if (pop.life >= pop.maxLife) {
        this.popupLayer.removeChild(pop.text);
        pop.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    if (this.mode === 'working') {
      this.sessionSeconds += dt;
    }
    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.5) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateCharacter(dt: number) {
    if (!this.atlas) return;
    let isWalking = false;

    if (this.activity === 'resting') {
      isWalking = this.moveTowards(WAYPOINTS.homePorch.x, WAYPOINTS.homePorch.y, 95, dt);
    } else if (
      this.activity === 'rowing_to_farm' ||
      this.activity === 'rowing_to_pond' ||
      this.activity === 'rowing_to_forest' ||
      this.activity === 'returning'
    ) {
      const target =
        this.activity === 'rowing_to_farm'
          ? WAYPOINTS.farmField
          : this.activity === 'rowing_to_pond'
            ? WAYPOINTS.lakePier
            : this.activity === 'rowing_to_forest'
              ? WAYPOINTS.forestGrove
              : WAYPOINTS.homePorch;

      isWalking = this.moveTowards(target.x, target.y, 125, dt);
      if (!isWalking) {
        this.advanceCycle();
      }
    } else {
      this.actionTimer += dt;
      if (this.activity === 'farming' || this.activity === 'foraging') {
        const anchor = this.activity === 'farming' ? WAYPOINTS.farmField : WAYPOINTS.forestGrove;
        const nx = anchor.x + Math.sin(this.actionTimer * 1.5) * 42;
        this.charFacing = nx >= this.charX ? 1 : -1;
        this.charX = nx;
        isWalking = true;
      } else if (this.activity === 'fishing') {
        this.charFacing = 1;
      }

      if (this.actionTimer >= 5.5) {
        if (this.activity === 'farming') {
          this.inventory.fruit += 1;
          this.spawnLootPopup('fruit', this.charX, this.charY - 72);
        } else if (this.activity === 'fishing') {
          this.inventory.fish += 1;
          this.spawnLootPopup('fish', this.charX + 26, this.charY - 64);
        } else if (this.activity === 'foraging') {
          const loot: LootType = Math.random() > 0.5 ? 'wood' : 'herb';
          this.inventory[loot] += 1;
          this.spawnLootPopup(loot, this.charX, this.charY - 72);
        }
        this.advanceCycle();
        this.emitSnapshot();
      }
    }

    // Walk frame toggle + bounce
    const stepFrame = isWalking && Math.floor(this.worldTime * 7) % 2 === 1;
    this.charSprite.texture = stepFrame ? this.atlas.charWalk : this.atlas.charIdle;
    this.charSprite.scale.x = this.charFacing * SPRITE_SCALE;
    const bounce = isWalking ? Math.abs(Math.sin(this.worldTime * 10)) * 4 : 0;

    this.charRoot.x = this.charX;
    this.charRoot.y = this.charY - bounce;
    this.charRoot.zIndex = Math.round(this.charY);

    // Fishing rod animation at pier
    this.rodGfx.clear();
    if (this.activity === 'fishing') {
      this.rodGfx.moveTo(10, -34).lineTo(44, -46).stroke({ width: 3, color: 0x6d4229 });
      const bobY = 8 + Math.sin(this.worldTime * 3.8) * 3;
      this.rodGfx.moveTo(44, -46).lineTo(46, bobY).stroke({ width: 1.5, color: 0xe6f8ff });
      this.rodGfx.circle(46, bobY, 3.5).fill(0xe8453c);
    }
  }

  private moveTowards(tx: number, ty: number, speed: number, dt: number): boolean {
    const dx = tx - this.charX;
    const dy = ty - this.charY;
    const dist = Math.hypot(dx, dy);
    if (dist <= speed * dt + 3) {
      this.charX = tx;
      this.charY = ty;
      return false;
    }
    this.charX += (dx / dist) * speed * dt;
    this.charY += (dy / dist) * speed * dt;
    this.charFacing = dx >= 0 ? 1 : -1;
    return true;
  }

  private advanceCycle() {
    if (this.mode !== 'working') {
      this.activity = 'resting';
      return;
    }
    this.cycleIdx = (this.cycleIdx + 1) % WORK_CYCLE.length;
    this.activity = WORK_CYCLE[this.cycleIdx];
    this.actionTimer = 0;
  }

  private emitSnapshot() {
    this.onSnapshot({
      mode: this.mode,
      timeOfDay: this.timeOfDay,
      activity: this.activity,
      activityLabel: ACTIVITY_LABELS[this.activity],
      rendererType: this.rendererType,
      inventory: { ...this.inventory },
      sessionSeconds: Math.floor(this.sessionSeconds)
    });
  }
}
