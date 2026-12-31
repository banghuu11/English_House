import { Application, Container, Graphics, Text } from 'pixi.js';
import {
  createIsoBerryBush,
  createIsoCapybaraBoat,
  createIsoCharacter,
  createIsoCrop,
  createIsoHouse,
  createIsoPixelCloud,
  createIsoTree,
  drawIsoTile,
  ISO_SKY_PALETTES,
  isoToScreen
} from './isoArt';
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

// Vast 26 x 22 isometric world (4x larger than before!)
const GRID_COLS = 26;
const GRID_ROWS = 22;

type TileKind = 'grass' | 'water' | 'farm' | 'path' | 'sand';

// Isometric Grid Waypoints across the wide map
const WAYPOINTS = {
  homePorch: { gx: 8.6, gy: 9.2 },
  farmField: { gx: 5.5, gy: 14.0 },
  lakePier: { gx: 11.9, gy: 11.0 },
  forestGrove: { gx: 19.6, gy: 7.4 }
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
 * PixiJS v8 (WebGPU / WebGL) Wide Isometric 2.5D Pixel-Art World (26x22):
 * Vast Meadow + Wooden House + Big Lake (with Pier & Capybara Canoes) + Wide Farm Field + Deep Forest
 * with smooth camera tracking & true Y-sorted 3D depth.
 */
export class IsoCozyWorldEngine {
  private app: Application | null = null;
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;
  private destroyed = false;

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

  // Scene layers
  private skyLayer = new Container();
  private islandRoot = new Container();
  private tileLayer = new Container();
  private depthLayer = new Container();
  private popupLayer = new Container();

  private skyGfx = new Graphics();
  private sunGfx = new Graphics();
  private starsGfx = new Graphics();
  private tileGfx = new Graphics();
  private waterSparkleGfx = new Graphics();

  private clouds: { gfx: Graphics; speed: number; baseY: number }[] = [];
  private crops: Container[] = [];
  private smokePuffs: { gfx: Graphics; life: number; ox: number; oy: number }[] = [];
  private capyBoats: { container: Container; cx: number; cy: number; rx: number; ry: number; speed: number; phase: number }[] = [];
  private charContainer!: Container;
  private rodGfx = new Graphics();
  private houseContainer: Container | null = null;
  private popups: FloatingLoot[] = [];

  // Character isometric grid coordinates
  private charGx: number = WAYPOINTS.homePorch.gx;
  private charGy: number = WAYPOINTS.homePorch.gy;
  private charFacing: 1 | -1 = 1;

  // Smooth camera tracking in isometric local space
  private camFocusX = 0;
  private camFocusY = 0;

  private handleResize = () => {
    if (!this.app || this.destroyed) return;
    this.redrawSky();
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
      backgroundAlpha: 1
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

    this.depthLayer.sortableChildren = true;
    this.islandRoot.addChild(this.tileLayer, this.depthLayer, this.popupLayer);
    app.stage.addChild(this.skyLayer, this.islandRoot);

    this.buildSky();
    this.buildWideIsometricMap();
    this.redrawSky();

    // Start camera smoothly centered between House, Lake & Farm
    const initFocus = isoToScreen(11.5, 10.2);
    this.camFocusX = initFocus.x;
    this.camFocusY = initFocus.y;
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
    this.redrawSky();
    this.rebuildHouseForLighting();
    this.emitSnapshot();
  }

  public triggerStudyReward(preferred?: LootType) {
    const pool: LootType[] = ['fruit', 'fish', 'wood', 'herb'];
    const type = preferred ?? pool[Math.floor(Math.random() * pool.length)];
    this.inventory[type] += 1;
    const pos = isoToScreen(this.charGx, this.charGy);
    this.spawnLootPopup(type, pos.x, pos.y - 44);
    this.emitSnapshot();
  }

  public destroy() {
    this.destroyed = true;
    window.removeEventListener('resize', this.handleResize);
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
  }

  private getTileKind(gx: number, gy: number): TileKind {
    // 1. Large natural-shaped Lake (Cái hồ rộng) in center
    const inMainLake = gx >= 12 && gx <= 17 && gy >= 9 && gy <= 14;
    const inLakeCove = gx >= 13 && gx <= 16 && (gy === 8 || gy === 15);
    const inLakeWing = gy >= 10 && gy <= 13 && (gx === 18);
    if (inMainLake || inLakeCove || inLakeWing) return 'water';

    // Subtle sandy shore rim around parts of the lake
    const nearLake =
      (gx === 11 && gy >= 10 && gy <= 13) ||
      (gy === 15 && (gx === 12 || gx === 17)) ||
      (gx === 18 && (gy === 9 || gy === 14));
    if (nearLake) return 'sand';

    // 2. Wide Farm Field (Cánh đồng rộng) on left-front meadow (two big tilled plots!)
    if ((gx >= 3 && gx <= 7 && gy >= 12 && gy <= 14) || (gx >= 3 && gx <= 7 && gy >= 16 && gy <= 17)) {
      return 'farm';
    }

    // 3. Winding Stone Paths connecting House -> Farm -> Lake Pier -> Forest
    if (
      (gx === 9 && gy >= 8 && gy <= 15) ||
      (gy === 15 && gx >= 5 && gx <= 9) ||
      (gy === 11 && gx >= 9 && gx <= 11) ||
      (gy === 7 && gx >= 9 && gx <= 18)
    ) {
      return 'path';
    }

    return 'grass';
  }

  private buildSky() {
    this.skyLayer.addChild(this.skyGfx, this.starsGfx, this.sunGfx);
    const palette = ISO_SKY_PALETTES[this.timeOfDay];
    for (let i = 0; i < 8; i++) {
      const sc = 0.85 + (i % 3) * 0.3;
      const cl = createIsoPixelCloud(sc, palette);
      cl.x = (i * 250) % 2000;
      const baseY = 44 + (i % 4) * 42;
      cl.y = baseY;
      this.skyLayer.addChild(cl);
      this.clouds.push({ gfx: cl, speed: 5 + (i % 3) * 3.5, baseY });
    }
  }

  private buildWideIsometricMap() {
    this.tileLayer.addChild(this.tileGfx, this.waterSparkleGfx);

    // Render 26 x 22 isometric terrain tiles
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const { x, y } = isoToScreen(gx, gy);
        const kind = this.getTileKind(gx, gy);
        const isEdge = gx === GRID_COLS - 1 || gy === GRID_ROWS - 1;
        const cliffH = isEdge ? 32 : 0;

        if (kind === 'water') {
          drawIsoTile(this.tileGfx, x, y + 4, (gx + gy) % 2 === 0 ? 0x4fb5f6 : 0x5cc2fa);
        } else if (kind === 'sand') {
          drawIsoTile(this.tileGfx, x, y + 1, 0xe8d5a3, 0x9a4b32, 0x7c3926, cliffH);
        } else if (kind === 'farm') {
          drawIsoTile(
            this.tileGfx,
            x,
            y,
            (gx + gy) % 2 === 0 ? 0x7a4b30 : 0x6d4128,
            0x9a4b32,
            0x7c3926,
            cliffH
          );
        } else if (kind === 'path') {
          drawIsoTile(this.tileGfx, x, y, (gx + gy) % 2 === 0 ? 0xcfc4ae : 0xc2b69e, 0x9a4b32, 0x7c3926, cliffH);
        } else {
          const grassShade =
            (gx * 3 + gy * 5) % 4 === 0
              ? 0x8be063
              : (gx + gy) % 2 === 0
                ? 0x78c850
                : 0x6fbe48;
          drawIsoTile(this.tileGfx, x, y, grassShade, 0x9a4b32, 0x7c3926, cliffH);

          // Scattered pixel wildflowers across the wide meadow
          if ((gx * 7 + gy * 13) % 9 === 0 && gx > 1 && gy > 1 && !(gx >= 6 && gx <= 10 && gy >= 5 && gy <= 9)) {
            const flowerCol = (gx + gy) % 3 === 0 ? 0xfff3b0 : (gx + gy) % 3 === 1 ? 0xffffff : 0xffb5c2;
            this.tileGfx.rect(x - 5, y - 2, 3, 3).fill(flowerCol);
            this.tileGfx.rect(x + 4, y + 1, 3, 3).fill(0xffffff);
          }
        }
      }
    }

    // Long wooden lakeside pier extending from (11.5, 11) into the lake
    const pierGfx = new Graphics();
    const pierPos = isoToScreen(11.9, 11.0);
    pierGfx
      .poly([
        pierPos.x - 24, pierPos.y - 8,
        pierPos.x + 26, pierPos.y + 16,
        pierPos.x + 16, pierPos.y + 22,
        pierPos.x - 34, pierPos.y - 2
      ])
      .fill(0xb98552);
    pierGfx.rect(pierPos.x + 16, pierPos.y + 18, 4, 12).fill(0x744c33);
    pierGfx.rect(pierPos.x - 4, pierPos.y + 8, 4, 12).fill(0x744c33);
    pierGfx.rect(pierPos.x - 22, pierPos.y, 4, 10).fill(0x744c33);
    this.tileLayer.addChild(pierGfx);

    // Lily pads scattered across the big lake
    const lakeDeco = new Graphics();
    for (const [lx, ly] of [
      [15.8, 10.2],
      [16.5, 11.4],
      [13.4, 13.8],
      [15.2, 14.2],
      [17.2, 12.6]
    ]) {
      const lp = isoToScreen(lx, ly);
      lakeDeco.ellipse(lp.x, lp.y + 4, 8, 4).fill(0x6ec958);
      if (lx > 15.5) lakeDeco.rect(lp.x - 1, lp.y + 1, 3, 3).fill(0xffb5c2);
    }
    this.tileLayer.addChild(lakeDeco);

    // 1. Cozy Wooden House (Ngôi nhà) at (8.0, 7.2)
    this.rebuildHouseForLighting();

    // Chimney smoke puffs
    const housePos = isoToScreen(8.0, 7.2);
    for (let i = 0; i < 4; i++) {
      const sm = new Graphics();
      sm.rect(-4, -4, 8, 8).fill({ color: 0xffffff, alpha: 0.72 });
      sm.x = housePos.x + 18;
      sm.y = housePos.y - 80;
      sm.zIndex = 9999;
      this.depthLayer.addChild(sm);
      this.smokePuffs.push({ gfx: sm, life: i * 0.75, ox: housePos.x + 18, oy: housePos.y - 80 });
    }

    // 2. Wide Farm Field Crops (Cánh đồng lúa vàng & rau xanh)
    for (let gy = 12; gy <= 17; gy++) {
      if (gy === 15) continue; // path between two plots
      for (let gx = 3; gx <= 7; gx++) {
        const crop = createIsoCrop(gy <= 14);
        const cp = isoToScreen(gx, gy);
        crop.x = cp.x;
        crop.y = cp.y + 2;
        crop.zIndex = Math.round(cp.y);
        this.depthLayer.addChild(crop);
        this.crops.push(crop);
      }
    }

    // 3. Deep Lush Forest (Khu rừng rộng trên nửa phải & rìa trên bản đồ)
    const trees: [number, number, 'fruit' | 'pine', number][] = [
      // Right-side dense forest
      [18.2, 4.2, 'fruit', 0xe84c3d],
      [20.0, 3.6, 'pine', 0xe84c3d],
      [21.8, 4.4, 'fruit', 0xf59e0b],
      [23.4, 5.6, 'pine', 0xe84c3d],
      [19.2, 6.0, 'pine', 0xe84c3d],
      [21.4, 6.8, 'fruit', 0xe84c3d],
      [23.2, 8.2, 'pine', 0xe84c3d],
      [20.8, 9.4, 'fruit', 0xf59e0b],
      [22.6, 11.0, 'pine', 0xe84c3d],
      [20.4, 12.2, 'fruit', 0xe84c3d],
      [22.2, 13.8, 'pine', 0xe84c3d],
      [19.8, 15.2, 'fruit', 0xf59e0b],
      [21.6, 16.8, 'pine', 0xe84c3d],
      [18.4, 17.6, 'fruit', 0xe84c3d],
      // Back woodland hills behind house & lake
      [12.2, 3.4, 'pine', 0xe84c3d],
      [14.0, 2.8, 'fruit', 0xf59e0b],
      [15.8, 3.6, 'pine', 0xe84c3d],
      [16.6, 5.2, 'fruit', 0xe84c3d],
      [10.2, 3.2, 'fruit', 0xe84c3d],
      [8.0, 2.8, 'pine', 0xe84c3d],
      [5.8, 3.6, 'fruit', 0xf59e0b],
      [4.2, 5.0, 'pine', 0xe84c3d],
      // Left meadow border trees
      [2.2, 7.6, 'fruit', 0xe84c3d],
      [1.8, 10.2, 'pine', 0xe84c3d],
      [1.6, 14.8, 'fruit', 0xf59e0b],
      [2.4, 18.6, 'pine', 0xe84c3d],
      // Front-right scenic trees
      [13.8, 18.4, 'fruit', 0xe84c3d],
      [16.2, 18.8, 'pine', 0xe84c3d]
    ];
    for (const [tx, ty, kind, col] of trees) {
      const tree = createIsoTree(kind, col);
      const tp = isoToScreen(tx, ty);
      tree.x = tp.x;
      tree.y = tp.y + 4;
      tree.zIndex = Math.round(tp.y);
      this.depthLayer.addChild(tree);
    }

    // Forest berry bushes
    for (const [bx, by, col] of [
      [18.8, 8.2, 0xa855f7],
      [20.2, 8.0, 0xec4899],
      [19.4, 10.6, 0xa855f7],
      [17.4, 6.2, 0xec4899],
      [6.2, 5.8, 0xa855f7],
      [11.4, 16.4, 0xec4899]
    ] as [number, number, number][]) {
      const bush = createIsoBerryBush(col);
      const bp = isoToScreen(bx, by);
      bush.x = bp.x;
      bush.y = bp.y + 3;
      bush.zIndex = Math.round(bp.y);
      this.depthLayer.addChild(bush);
    }

    // 4. Two Chill Capybara Canoes paddling in the big lake
    const cap1 = createIsoCapybaraBoat();
    this.depthLayer.addChild(cap1);
    this.capyBoats.push({ container: cap1, cx: 14.4, cy: 11.4, rx: 1.2, ry: 0.9, speed: 0.35, phase: 0 });

    const cap2 = createIsoCapybaraBoat();
    this.depthLayer.addChild(cap2);
    this.capyBoats.push({ container: cap2, cx: 16.2, cy: 13.0, rx: 0.9, ry: 0.7, speed: 0.28, phase: 2.3 });

    // 5. Autonomous Pixel Character
    this.charContainer = new Container();
    this.charContainer.addChild(createIsoCharacter(), this.rodGfx);
    const startP = isoToScreen(this.charGx, this.charGy);
    this.charContainer.x = startP.x;
    this.charContainer.y = startP.y;
    this.charContainer.zIndex = Math.round(startP.y);
    this.depthLayer.addChild(this.charContainer);
  }

  private rebuildHouseForLighting() {
    if (this.houseContainer) {
      this.depthLayer.removeChild(this.houseContainer);
      this.houseContainer.destroy({ children: true });
    }
    const palette = ISO_SKY_PALETTES[this.timeOfDay];
    const house = createIsoHouse(palette.windowGlow);
    const hp = isoToScreen(8.0, 7.2);
    house.x = hp.x;
    house.y = hp.y + 6;
    house.zIndex = Math.round(hp.y + 10);
    this.depthLayer.addChild(house);
    this.houseContainer = house;
  }

  private updateCamera(lerpFactor: number) {
    if (!this.app) return;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const scale = Math.max(0.95, Math.min(1.25, w / 1180));
    this.islandRoot.scale.set(scale);

    // Smoothly track character while biasing slightly toward the scenic center (house + lake)
    const charScreen = isoToScreen(this.charGx, this.charGy);
    const mapCenter = isoToScreen(12.2, 10.6);
    const targetX = mapCenter.x * 0.45 + charScreen.x * 0.55;
    const targetY = mapCenter.y * 0.55 + charScreen.y * 0.45;

    this.camFocusX += (targetX - this.camFocusX) * lerpFactor;
    this.camFocusY += (targetY - this.camFocusY) * lerpFactor;

    // Place focal point in the upper ~40% of the viewport so the bottom study cards never block the action!
    this.islandRoot.x = w * 0.5 - this.camFocusX * scale;
    this.islandRoot.y = h * 0.4 - this.camFocusY * scale;
  }

  private redrawSky() {
    if (!this.app) return;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const p = ISO_SKY_PALETTES[this.timeOfDay];

    this.skyGfx.clear();
    this.skyGfx.rect(0, 0, w, h * 0.36).fill(p.skyTop);
    this.skyGfx.rect(0, h * 0.36, w, h * 0.34).fill(p.skyMid);
    this.skyGfx.rect(0, h * 0.7, w, h * 0.32).fill(p.skyLow);

    this.sunGfx.clear();
    this.sunGfx.circle(w * 0.86, h * 0.14, 24).fill(p.sunColor);

    this.starsGfx.clear();
    if (p.starAlpha > 0) {
      for (let i = 0; i < 40; i++) {
        const sx = (i * 197) % Math.max(w, 1);
        const sy = ((i * 89) % Math.max(Math.floor(h * 0.5), 1)) + 14;
        this.starsGfx.rect(sx, sy, 3, 3).fill({ color: 0xffffff, alpha: p.starAlpha });
      }
    }

    for (const c of this.clouds) {
      const parent = c.gfx.parent;
      const oldX = c.gfx.x;
      const oldY = c.gfx.y;
      if (parent) {
        const fresh = createIsoPixelCloud(1, p);
        fresh.x = oldX;
        fresh.y = oldY;
        parent.addChild(fresh);
        parent.removeChild(c.gfx);
        c.gfx.destroy();
        c.gfx = fresh;
      }
    }
  }

  private spawnLootPopup(type: LootType, x: number, y: number) {
    const meta = LOOT_META[type];
    const txt = new Text({
      text: meta.label,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '700',
        fill: 0xffffff,
        stroke: { color: 0x18181b, width: 3 }
      }
    });
    txt.anchor.set(0.5);
    txt.x = x;
    txt.y = y;
    this.popupLayer.addChild(txt);
    this.popups.push({ text: txt, life: 0, maxLife: 1.7 });
  }

  private update(dt: number) {
    if (!this.app) return;
    this.worldTime += dt;
    const w = this.app.screen.width;

    // 1. Drift sky clouds
    for (const c of this.clouds) {
      c.gfx.x += c.speed * dt;
      if (c.gfx.x > w + 140) c.gfx.x = -140;
      c.gfx.y = c.baseY + Math.sin(this.worldTime * 0.6 + c.baseY) * 2.5;
    }

    // 2. Sparkles on the big isometric lake
    this.waterSparkleGfx.clear();
    for (let i = 0; i < 10; i++) {
      const sx = 12.6 + ((i * 1.15 + this.worldTime * 0.16) % 4.6);
      const sy = 9.4 + ((i * 0.92) % 4.8);
      const sp = isoToScreen(sx, sy);
      const alpha = 0.35 + Math.abs(Math.sin(this.worldTime * 2 + i)) * 0.45;
      this.waterSparkleGfx.rect(sp.x - 4, sp.y + 4, 8, 2).fill({ color: 0xe6f8ff, alpha });
    }

    // 3. Capybara canoes paddling smoothly
    for (const cb of this.capyBoats) {
      const gx = cb.cx + Math.sin(this.worldTime * cb.speed + cb.phase) * cb.rx;
      const gy = cb.cy + Math.cos(this.worldTime * cb.speed * 0.9 + cb.phase) * cb.ry;
      const p = isoToScreen(gx, gy);
      cb.container.scale.x = p.x >= cb.container.x ? 1 : -1;
      cb.container.x = p.x;
      cb.container.y = p.y + 4 + Math.sin(this.worldTime * 2.4 + cb.phase) * 1.8;
      cb.container.zIndex = Math.round(p.y);
    }

    // 4. Crops gentle breeze sway
    for (let i = 0; i < this.crops.length; i++) {
      this.crops[i].skew.x = Math.sin(this.worldTime * 2.2 + i * 0.4) * 0.05;
    }

    // 5. Chimney smoke rising
    for (const sp of this.smokePuffs) {
      sp.life += dt * 0.6;
      if (sp.life > 3.0) sp.life = 0;
      const t = sp.life / 3.0;
      sp.gfx.x = sp.ox + Math.sin(this.worldTime + sp.life) * 5 + t * 12;
      sp.gfx.y = sp.oy - t * 34;
      sp.gfx.scale.set(0.6 + t * 0.9);
      sp.gfx.alpha = (1 - t) * 0.65;
    }

    // 6. Autonomous 4-direction isometric character AI
    this.updateCharacter(dt);

    // 7. Smooth camera tracking
    this.updateCamera(Math.min(1, dt * 1.8));

    // 8. Update floating loot popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      pop.text.y -= 22 * dt;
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
    let isWalking = false;

    if (this.activity === 'resting') {
      isWalking = this.moveIsoTowards(WAYPOINTS.homePorch.gx, WAYPOINTS.homePorch.gy, 1.8, dt);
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

      isWalking = this.moveIsoTowards(target.gx, target.gy, 2.2, dt);
      if (!isWalking) {
        this.advanceCycle();
      }
    } else {
      this.actionTimer += dt;
      if (this.activity === 'farming' || this.activity === 'foraging') {
        const anchor = this.activity === 'farming' ? WAYPOINTS.farmField : WAYPOINTS.forestGrove;
        const nextGx = anchor.gx + Math.sin(this.actionTimer * 1.4) * 0.65;
        this.charFacing = nextGx >= this.charGx ? 1 : -1;
        this.charGx = nextGx;
        isWalking = true;
      } else if (this.activity === 'fishing') {
        this.charFacing = 1;
      }

      if (this.actionTimer >= 5.5) {
        const pos = isoToScreen(this.charGx, this.charGy);
        if (this.activity === 'farming') {
          this.inventory.fruit += 1;
          this.spawnLootPopup('fruit', pos.x, pos.y - 42);
        } else if (this.activity === 'fishing') {
          this.inventory.fish += 1;
          this.spawnLootPopup('fish', pos.x + 18, pos.y - 36);
        } else if (this.activity === 'foraging') {
          const loot: LootType = Math.random() > 0.5 ? 'wood' : 'herb';
          this.inventory[loot] += 1;
          this.spawnLootPopup(loot, pos.x, pos.y - 42);
        }
        this.advanceCycle();
        this.emitSnapshot();
      }
    }

    const screenP = isoToScreen(this.charGx, this.charGy);
    const bounce = isWalking ? Math.abs(Math.sin(this.worldTime * 10)) * 3.5 : 0;
    this.charContainer.x = screenP.x;
    this.charContainer.y = screenP.y - bounce;
    this.charContainer.scale.x = this.charFacing;
    this.charContainer.zIndex = Math.round(screenP.y + 2);

    // Fishing rod animation when at lake pier
    this.rodGfx.clear();
    if (this.activity === 'fishing') {
      this.rodGfx.moveTo(5, -16).lineTo(28, -24).stroke({ width: 2, color: 0x7c5033 });
      const bobY = 14 + Math.sin(this.worldTime * 3.8) * 2.5;
      this.rodGfx.moveTo(28, -24).lineTo(30, bobY).stroke({ width: 1, color: 0xe6f8ff });
      this.rodGfx.circle(30, bobY, 2.5).fill(0xe84c3d);
    }
  }

  private moveIsoTowards(tx: number, ty: number, speed: number, dt: number): boolean {
    const dx = tx - this.charGx;
    const dy = ty - this.charGy;
    const dist = Math.hypot(dx, dy);
    if (dist <= speed * dt + 0.05) {
      this.charGx = tx;
      this.charGy = ty;
      return false;
    }
    const prevScreen = isoToScreen(this.charGx, this.charGy);
    this.charGx += (dx / dist) * speed * dt;
    this.charGy += (dy / dist) * speed * dt;
    const nextScreen = isoToScreen(this.charGx, this.charGy);
    this.charFacing = nextScreen.x >= prevScreen.x ? 1 : -1;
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
