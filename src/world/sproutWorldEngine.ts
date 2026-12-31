import { Application, Assets, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js';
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

const BASE = '/assets/world/sprout';
const TILE = 16;
const SCALE = 2; // Crisp 2x pixel scale (32px/tile) for a wide panoramic Top-Down 2.5D view!
const STEP = TILE * SCALE;

const MAP_COLS = 64;
const MAP_ROWS = 38;
const WORLD_W = MAP_COLS * STEP;
const WORLD_H = MAP_ROWS * STEP;

// Clear 3-zone waypoints: Forest (Left) -> Lake (Center) -> Plain & Farm (Right)
const WAYPOINTS = {
  homePorch: { x: 38.5 * STEP, y: 12.2 * STEP },
  farmField: { x: 49.5 * STEP, y: 14.2 * STEP },
  lakeBridge: { x: 26.5 * STEP, y: 13.5 * STEP },
  forestGrove: { x: 14.5 * STEP, y: 12.8 * STEP }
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

interface WanderingAnimal {
  sprite: Sprite;
  frames: Texture[];
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  speed: number;
  animPhase: number;
}

interface FloatingLoot {
  text: Text;
  life: number;
  maxLife: number;
}

function sliceTex(base: Texture, x: number, y: number, w: number, h: number): Texture {
  const tex = new Texture({
    source: base.source,
    frame: new Rectangle(x, y, w, h)
  });
  tex.source.scaleMode = 'nearest';
  return tex;
}

/**
 * PixiJS v8 (WebGPU / WebGL) Wide Panoramic Sprout Lands Top-Down 2.5D World (64x38):
 * Sprawling Meadow + Wooden House & Coop + Wide Animated Lake & Bridges + 4 Farm Plots + Deep Forest
 * + Grazing Cows & Chickens + 4-Direction Animated Character!
 */
export class SproutWorldEngine {
  private app: Application | null = null;
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;
  private destroyed = false;

  private mode: WorldMode = 'idle';
  private timeOfDay: TimeOfDay = 'morning';
  private activity: CharacterActivity = 'resting';
  private cycleIdx = 0;
  private actionTimer = 0;
  private rendererType: 'WebGPU' | 'WebGL' | 'Init' = 'Init';
  private inventory: WorldInventory = { fruit: 0, fish: 0, wood: 0, herb: 0 };
  private sessionSeconds = 0;
  private snapshotTimer = 0;
  private worldTime = 0;

  private worldRoot = new Container();
  private waterLayer = new Container();
  private groundLayer = new Container();
  private depthLayer = new Container();
  private popupLayer = new Container();
  private tintOverlay = new Graphics();

  private waterSprites: Sprite[] = [];
  private waterFrames: Texture[] = [];
  private charFrames: { down: Texture[]; up: Texture[]; left: Texture[]; right: Texture[] } = {
    down: [],
    up: [],
    left: [],
    right: []
  };
  private charRoot = new Container();
  private charSprite!: Sprite;
  private rodGfx = new Graphics();
  private animals: WanderingAnimal[] = [];
  private popups: FloatingLoot[] = [];

  private charX: number = WAYPOINTS.homePorch.x;
  private charY: number = WAYPOINTS.homePorch.y;
  private charDir: 'down' | 'up' | 'left' | 'right' = 'down';
  private camX = 32 * STEP;
  private camY = 13.5 * STEP;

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
      backgroundColor: 0x9bd4c3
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
    this.worldRoot.addChild(this.waterLayer, this.groundLayer, this.depthLayer, this.popupLayer);
    app.stage.addChild(this.worldRoot, this.tintOverlay);

    const [
      waterSheet,
      grassSheet,
      dirtSheet,
      roofSheet,
      wallSheet,
      doorSheet,
      fenceSheet,
      biomSheet,
      plantsSheet,
      bridgeSheet,
      coopSheet,
      charSheet,
      chickenSheet,
      cowSheet
    ] = await Promise.all([
      Assets.load<Texture>(`${BASE}/Tilesets/Water.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Grass.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Tilled_Dirt.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Wooden_House_Roof_Tilset.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Wooden_House_Walls_Tilset.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Doors.png`),
      Assets.load<Texture>(`${BASE}/Tilesets/Fences.png`),
      Assets.load<Texture>(`${BASE}/Objects/Basic_Grass_Biom_things.png`),
      Assets.load<Texture>(`${BASE}/Objects/Basic_Plants.png`),
      Assets.load<Texture>(`${BASE}/Objects/Wood_Bridge.png`),
      Assets.load<Texture>(`${BASE}/Objects/Free_Chicken_House.png`),
      Assets.load<Texture>(`${BASE}/Characters/Basic%20Charakter%20Spritesheet.png`),
      Assets.load<Texture>(`${BASE}/Characters/Free%20Chicken%20Sprites.png`),
      Assets.load<Texture>(`${BASE}/Characters/Free%20Cow%20Sprites.png`)
    ]);

    if (this.destroyed) return;

    for (const tex of [
      waterSheet,
      grassSheet,
      dirtSheet,
      roofSheet,
      wallSheet,
      doorSheet,
      fenceSheet,
      biomSheet,
      plantsSheet,
      bridgeSheet,
      coopSheet,
      charSheet,
      chickenSheet,
      cowSheet
    ]) {
      tex.source.scaleMode = 'nearest';
    }

    this.buildWorld({
      waterSheet,
      grassSheet,
      dirtSheet,
      roofSheet,
      wallSheet,
      doorSheet,
      fenceSheet,
      biomSheet,
      plantsSheet,
      bridgeSheet,
      coopSheet,
      charSheet,
      chickenSheet,
      cowSheet
    });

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
    this.spawnLootPopup(type, this.charX, this.charY - 46);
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

  private isLake(c: number, r: number): boolean {
    // Zone 2: Lake right next to the Forest (cols 21..31, rows 6..21)
    return c >= 21 && c <= 31 && r >= 6 && r <= 21;
  }

  private buildWorld(sheets: Record<string, Texture>) {
    const {
      waterSheet,
      grassSheet,
      dirtSheet,
      roofSheet,
      wallSheet,
      doorSheet,
      fenceSheet,
      biomSheet,
      plantsSheet,
      bridgeSheet,
      coopSheet,
      charSheet,
      chickenSheet,
      cowSheet
    } = sheets;

    // 1. ANIMATED WATER LAYER
    this.waterFrames = [0, 1, 2, 3].map(i => sliceTex(waterSheet, i * 16, 0, 16, 16));
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        if (!this.isLake(c, r) && c > 0 && c < MAP_COLS - 1 && r > 0 && r < MAP_ROWS - 1) continue;
        const sp = new Sprite(this.waterFrames[0]);
        sp.scale.set(SCALE);
        sp.x = c * STEP;
        sp.y = r * STEP;
        this.waterLayer.addChild(sp);
        this.waterSprites.push(sp);
      }
    }

    // 2. SPRAWLING MEADOW GRASS LAYER
    const grassPlain = sliceTex(grassSheet, 16, 16, 16, 16);
    const grassDecor = [
      sliceTex(grassSheet, 0, 80, 16, 16),
      sliceTex(grassSheet, 16, 80, 16, 16),
      sliceTex(grassSheet, 32, 80, 16, 16),
      sliceTex(grassSheet, 48, 80, 16, 16),
      sliceTex(grassSheet, 80, 80, 16, 16),
      sliceTex(grassSheet, 0, 96, 16, 16),
      sliceTex(grassSheet, 16, 96, 16, 16),
      sliceTex(grassSheet, 80, 96, 16, 16)
    ];

    const gEdgeTop = sliceTex(grassSheet, 16, 32, 16, 16);
    const gEdgeBot = sliceTex(grassSheet, 16, 0, 16, 16);
    const gEdgeLeft = sliceTex(grassSheet, 32, 16, 16, 16);
    const gEdgeRight = sliceTex(grassSheet, 0, 16, 16, 16);

    for (let r = 1; r < MAP_ROWS - 1; r++) {
      for (let c = 1; c < MAP_COLS - 1; c++) {
        if (this.isLake(c, r)) continue;

        let tex = grassPlain;
        if (this.isLake(c, r + 1) && !this.isLake(c - 1, r) && !this.isLake(c + 1, r)) tex = gEdgeTop;
        else if (this.isLake(c, r - 1) && !this.isLake(c - 1, r) && !this.isLake(c + 1, r)) tex = gEdgeBot;
        else if (this.isLake(c + 1, r) && !this.isLake(c, r - 1) && !this.isLake(c, r + 1)) tex = gEdgeLeft;
        else if (this.isLake(c - 1, r) && !this.isLake(c, r - 1) && !this.isLake(c, r + 1)) tex = gEdgeRight;
        else if ((c * 7 + r * 13) % 5 === 0) {
          tex = grassDecor[(c + r) % grassDecor.length];
        }

        const sp = new Sprite(tex);
        sp.scale.set(SCALE);
        sp.x = c * STEP;
        sp.y = r * STEP;
        this.groundLayer.addChild(sp);
      }
    }

    // 3. WARM TILLED DIRT PLOTS & PATHWAYS
    const dirtTL = sliceTex(dirtSheet, 0, 0, 16, 16);
    const dirtT = sliceTex(dirtSheet, 16, 0, 16, 16);
    const dirtTR = sliceTex(dirtSheet, 32, 0, 16, 16);
    const dirtL = sliceTex(dirtSheet, 0, 16, 16, 16);
    const dirtC = sliceTex(dirtSheet, 16, 16, 16, 16);
    const dirtR = sliceTex(dirtSheet, 32, 16, 16, 16);
    const dirtBL = sliceTex(dirtSheet, 0, 32, 16, 16);
    const dirtB = sliceTex(dirtSheet, 16, 32, 16, 16);
    const dirtBR = sliceTex(dirtSheet, 32, 32, 16, 16);

    const placeDirtPatch = (c0: number, r0: number, w: number, h: number) => {
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) {
          let t = dirtC;
          if (dr === 0 && dc === 0) t = dirtTL;
          else if (dr === 0 && dc === w - 1) t = dirtTR;
          else if (dr === h - 1 && dc === 0) t = dirtBL;
          else if (dr === h - 1 && dc === w - 1) t = dirtBR;
          else if (dr === 0) t = dirtT;
          else if (dr === h - 1) t = dirtB;
          else if (dc === 0) t = dirtL;
          else if (dc === w - 1) t = dirtR;
          const sp = new Sprite(t);
          sp.scale.set(SCALE);
          sp.x = (c0 + dc) * STEP;
          sp.y = (r0 + dr) * STEP;
          this.groundLayer.addChild(sp);
        }
      }
    };

    // === ZONE 3: FARM PLOTS & PATHWAYS ON THE EASTERN PLAIN ===
    // 4 neat fenced farm plots (cols 45..56, rows 11..18)
    placeDirtPatch(45, 11, 5, 3);
    placeDirtPatch(51, 11, 5, 3);
    placeDirtPatch(45, 15, 5, 3);
    placeDirtPatch(51, 15, 5, 3);
    // Warm dirt paths: Forest trail -> Lake Bridge -> House Yard -> Farm
    placeDirtPatch(15, 12, 6, 2);
    placeDirtPatch(32, 12, 12, 2);

    // === ZONE 2: WOODEN BRIDGE CROSSING THE LAKE (cols 21..31 at row 13) ===
    const hBridge = sliceTex(bridgeSheet, 32, 0, 48, 16);
    for (let bx = 21; bx <= 30; bx += 3) {
      const br = new Sprite(hBridge);
      br.scale.set(SCALE);
      br.x = bx * STEP;
      br.y = 13 * STEP;
      this.groundLayer.addChild(br);
    }

    // === ZONE 3: COZY WOODEN HOUSE & CHICKEN COOP ON THE PLAIN ===
    const houseGroup = new Container();
    const wallLeft = sliceTex(wallSheet, 0, 32, 16, 16);
    const wallMid = sliceTex(wallSheet, 16, 32, 16, 16);
    const wallWin = sliceTex(wallSheet, 48, 32, 16, 16);
    const wallRight = sliceTex(wallSheet, 32, 32, 16, 16);
    const doorClosed = sliceTex(doorSheet, 0, 16, 16, 16);
    const roofTileL = sliceTex(roofSheet, 0, 16, 16, 48);
    const roofTileM = sliceTex(roofSheet, 16, 16, 16, 48);
    const roofTileR = sliceTex(roofSheet, 32, 16, 16, 48);
    const chimney = sliceTex(roofSheet, 96, 0, 16, 16);

    [wallLeft, wallWin, wallMid, wallWin, wallRight].forEach((wt, i) => {
      const s = new Sprite(wt);
      s.scale.set(SCALE);
      s.x = i * STEP;
      s.y = 2 * STEP;
      houseGroup.addChild(s);
    });
    const doorSp = new Sprite(doorClosed);
    doorSp.scale.set(SCALE);
    doorSp.x = 2 * STEP;
    doorSp.y = 2 * STEP;
    houseGroup.addChild(doorSp);

    [roofTileL, roofTileM, roofTileM, roofTileM, roofTileR].forEach((rt, i) => {
      const s = new Sprite(rt);
      s.scale.set(SCALE);
      s.x = i * STEP;
      s.y = -0.35 * STEP;
      houseGroup.addChild(s);
    });
    const chimSp = new Sprite(chimney);
    chimSp.scale.set(SCALE);
    chimSp.x = 3.4 * STEP;
    chimSp.y = -0.6 * STEP;
    houseGroup.addChild(chimSp);

    houseGroup.x = 36.0 * STEP;
    houseGroup.y = 8.4 * STEP;
    houseGroup.zIndex = Math.round(11.4 * STEP);
    this.depthLayer.addChild(houseGroup);

    const coop = new Sprite(coopSheet);
    coop.anchor.set(0.5, 1);
    coop.scale.set(SCALE);
    coop.x = 42.8 * STEP;
    coop.y = 11.2 * STEP;
    coop.zIndex = Math.round(coop.y);
    this.depthLayer.addChild(coop);

    // Wooden fence neatly framing the Farm Field (top edge)
    const fL = sliceTex(fenceSheet, 16, 48, 16, 16);
    const fM = sliceTex(fenceSheet, 32, 48, 16, 16);
    const fR = sliceTex(fenceSheet, 48, 48, 16, 16);
    for (let fc = 45; fc <= 55; fc++) {
      const fTex = fc === 45 ? fL : fc === 55 ? fR : fM;
      const fs = new Sprite(fTex);
      fs.anchor.set(0, 1);
      fs.scale.set(SCALE);
      fs.x = fc * STEP;
      fs.y = 10.9 * STEP;
      fs.zIndex = Math.round(fs.y);
      this.depthLayer.addChild(fs);
    }

    // Crops across all 4 farm plots
    const wheatMature = sliceTex(plantsSheet, 64, 0, 16, 16);
    const wheatMid = sliceTex(plantsSheet, 48, 0, 16, 16);
    const berryMature = sliceTex(plantsSheet, 64, 16, 16, 16);
    const berryMid = sliceTex(plantsSheet, 48, 16, 16, 16);

    const farmCols = [45, 46, 47, 48, 49, 51, 52, 53, 54, 55];
    const farmRows = [11, 12, 13, 15, 16, 17];
    for (const c of farmCols) {
      for (const r of farmRows) {
        const isWheat = r <= 13;
        const tex = isWheat
          ? (c + r) % 2 === 0
            ? wheatMature
            : wheatMid
          : (c + r) % 2 === 0
            ? berryMature
            : berryMid;
        const cp = new Sprite(tex);
        cp.anchor.set(0.5, 1);
        cp.scale.set(SCALE);
        cp.x = (c + 0.5) * STEP;
        cp.y = (r + 0.85) * STEP;
        cp.zIndex = Math.round(cp.y);
        this.depthLayer.addChild(cp);
      }
    }

    // === ZONE 1 (FOREST) & ZONE 2 (LAKE) PROPS ===
    const slimTree = sliceTex(biomSheet, 0, 0, 16, 32);
    const lushTree = sliceTex(biomSheet, 16, 0, 32, 32);
    const appleTree = sliceTex(biomSheet, 48, 0, 32, 32);
    const redMush = sliceTex(biomSheet, 80, 0, 16, 16);
    const purpleMush = sliceTex(biomSheet, 128, 0, 16, 16);
    const rockBig = sliceTex(biomSheet, 128, 16, 16, 16);
    const logProp = sliceTex(biomSheet, 80, 32, 16, 16);
    const sunflower = sliceTex(biomSheet, 128, 32, 16, 32);
    const berryBush = sliceTex(biomSheet, 0, 48, 16, 16);
    const plainBush = sliceTex(biomSheet, 16, 48, 16, 16);
    const lily1 = sliceTex(biomSheet, 112, 64, 16, 16);
    const lily2 = sliceTex(biomSheet, 128, 64, 16, 16);

    const placeProp = (tex: Texture, col: number, row: number, zOff = 0) => {
      const sp = new Sprite(tex);
      sp.anchor.set(0.5, 1);
      sp.scale.set(SCALE);
      sp.x = col * STEP;
      sp.y = row * STEP;
      sp.zIndex = Math.round(sp.y + zOff);
      this.depthLayer.addChild(sp);
    };

    // Lily pads across Zone 2 (Lake: cols 21..31)
    for (const [lc, lr, t] of [
      [23.2, 8.2, lily1],
      [28.8, 9.0, lily2],
      [24.8, 11.2, lily2],
      [29.5, 16.2, lily1],
      [23.6, 18.0, lily2],
      [27.4, 19.4, lily1]
    ] as [number, number, Texture][]) {
      placeProp(t, lc, lr, -120);
    }

    // ZONE 1: Dedicated Dense Forest on the West (cols 2..19) — keeping the Eastern Plain open & clean!
    const forestLayout: [number, number, Texture][] = [
      // Upper forest rows (rows 5..10)
      [3.5, 6.0, lushTree],
      [6.8, 5.6, appleTree],
      [10.2, 6.2, slimTree],
      [13.4, 5.8, lushTree],
      [16.8, 6.4, appleTree],
      [19.2, 5.8, slimTree],
      [4.5, 9.2, appleTree],
      [8.0, 8.8, lushTree],
      [11.4, 9.4, appleTree],
      [14.8, 9.0, slimTree],
      [18.2, 9.4, lushTree],
      // Mid forest flanking the forest clearing & trail (rows 11..15)
      [3.2, 12.6, lushTree],
      [6.4, 12.2, appleTree],
      [9.6, 12.8, slimTree],
      [12.2, 11.6, lushTree],
      [4.8, 15.8, appleTree],
      [8.2, 15.4, lushTree],
      [11.6, 16.0, appleTree],
      [15.2, 15.6, slimTree],
      [18.4, 16.2, lushTree],
      // Lower forest rows (rows 18..22)
      [3.6, 19.2, slimTree],
      [7.0, 19.6, appleTree],
      [10.6, 19.0, lushTree],
      [14.0, 19.8, appleTree],
      [17.6, 19.4, lushTree],
      [5.4, 22.4, lushTree],
      [9.2, 22.8, appleTree],
      [13.2, 22.2, slimTree],
      [16.8, 22.6, appleTree]
    ];
    for (const [tc, tr, tt] of forestLayout) {
      placeProp(tt, tc, tr);
    }

    // Forest floor props (Zone 1)
    placeProp(berryBush, 13.4, 11.4);
    placeProp(berryBush, 16.6, 11.6);
    placeProp(plainBush, 11.8, 14.4);
    placeProp(berryBush, 16.2, 14.6);
    placeProp(redMush, 13.8, 14.2);
    placeProp(purpleMush, 17.4, 10.6);
    placeProp(redMush, 10.4, 10.8);
    placeProp(logProp, 14.6, 10.8);
    placeProp(rockBig, 19.6, 11.2);
    placeProp(rockBig, 19.4, 17.6);

    // Subtle Farm / House yard accents (Zone 3)
    placeProp(sunflower, 35.4, 11.6);
    placeProp(sunflower, 41.4, 11.6);

    // === ZONE 3: GRAZING ANIMALS ON THE OPEN PLAIN ===
    const cowWalk = [sliceTex(cowSheet, 0, 32, 32, 32), sliceTex(cowSheet, 32, 32, 32, 32)];
    const chickenWalk = [
      sliceTex(chickenSheet, 0, 16, 16, 16),
      sliceTex(chickenSheet, 16, 16, 16, 16),
      sliceTex(chickenSheet, 32, 16, 16, 16),
      sliceTex(chickenSheet, 48, 16, 16, 16)
    ];

    const spawnAnimal = (frames: Texture[], col: number, row: number, speed: number) => {
      const sp = new Sprite(frames[0]);
      sp.anchor.set(0.5, 1);
      sp.scale.set(SCALE);
      const hx = col * STEP;
      const hy = row * STEP;
      sp.x = hx;
      sp.y = hy;
      sp.zIndex = Math.round(hy);
      this.depthLayer.addChild(sp);
      this.animals.push({
        sprite: sp,
        frames,
        homeX: hx,
        homeY: hy,
        targetX: hx,
        targetY: hy,
        waitTimer: 1 + Math.random() * 2,
        speed,
        animPhase: Math.random() * 6
      });
    };

    // 4 Cows grazing peacefully on the sunny plain
    spawnAnimal(cowWalk, 36.0, 16.5, 22);
    spawnAnimal(cowWalk, 39.5, 18.2, 24);
    spawnAnimal(cowWalk, 43.0, 19.6, 22);
    spawnAnimal(cowWalk, 50.5, 20.0, 24);
    // 6 Chickens pecking around the coop & plain
    spawnAnimal(chickenWalk, 42.2, 11.8, 30);
    spawnAnimal(chickenWalk, 43.8, 12.2, 32);
    spawnAnimal(chickenWalk, 35.2, 14.5, 34);
    spawnAnimal(chickenWalk, 38.6, 15.2, 30);
    spawnAnimal(chickenWalk, 41.6, 16.8, 32);
    spawnAnimal(chickenWalk, 46.8, 19.5, 32);

    // 10. 4-DIRECTION ANIMATED MAIN CHARACTER
    this.charFrames = {
      down: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 0, 48, 48)),
      up: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 48, 48, 48)),
      left: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 96, 48, 48)),
      right: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 144, 48, 48))
    };

    this.charSprite = new Sprite(this.charFrames.down[0]);
    this.charSprite.anchor.set(0.5, 0.72);
    this.charSprite.scale.set(SCALE);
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
      this.tintOverlay.rect(0, 0, w, h).fill({ color: 0xff8c52, alpha: 0.22 });
    } else if (this.timeOfDay === 'night') {
      this.tintOverlay.rect(0, 0, w, h).fill({ color: 0x101c3d, alpha: 0.5 });
    }
  }

  private updateCamera(lerpFactor: number) {
    if (!this.app) return;
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    const targetX = Math.max(w * 0.5, Math.min(WORLD_W - w * 0.5, this.charX * 0.55 + 31 * STEP * 0.45));
    const targetY = Math.max(h * 0.36, Math.min(WORLD_H - h * 0.55, this.charY * 0.5 + 13.5 * STEP * 0.5));

    this.camX += (targetX - this.camX) * lerpFactor;
    this.camY += (targetY - this.camY) * lerpFactor;

    this.worldRoot.x = Math.round(w * 0.5 - this.camX);
    this.worldRoot.y = Math.round(h * 0.4 - this.camY);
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
    if (!this.app) return;
    this.worldTime += dt;

    const waterFrameIdx = Math.floor(this.worldTime * 2.2) % this.waterFrames.length;
    const wf = this.waterFrames[waterFrameIdx];
    for (let i = 0; i < this.waterSprites.length; i++) {
      this.waterSprites[i].texture = wf;
    }

    for (const a of this.animals) {
      a.animPhase += dt;
      const dx = a.targetX - a.sprite.x;
      const dy = a.targetY - a.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        a.sprite.x += (dx / dist) * a.speed * dt;
        a.sprite.y += (dy / dist) * a.speed * dt;
        a.sprite.scale.x = (dx >= 0 ? 1 : -1) * SCALE;
        a.sprite.texture = a.frames[Math.floor(a.animPhase * 5) % a.frames.length];
        a.sprite.zIndex = Math.round(a.sprite.y);
      } else {
        a.sprite.texture = a.frames[0];
        a.waitTimer -= dt;
        if (a.waitTimer <= 0) {
          a.waitTimer = 2.2 + Math.random() * 3.0;
          a.targetX = a.homeX + (Math.random() - 0.5) * 95;
          a.targetY = a.homeY + (Math.random() - 0.5) * 65;
        }
      }
    }

    this.updateCharacter(dt);
    this.updateCamera(Math.min(1, dt * 1.8));

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      pop.text.y -= 24 * dt;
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
      isWalking = this.moveTowards(WAYPOINTS.homePorch.x, WAYPOINTS.homePorch.y, 75, dt);
      if (!isWalking) this.charDir = 'down';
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
            ? WAYPOINTS.lakeBridge
            : this.activity === 'rowing_to_forest'
              ? WAYPOINTS.forestGrove
              : WAYPOINTS.homePorch;

      isWalking = this.moveTowards(target.x, target.y, 98, dt);
      if (!isWalking) {
        this.advanceCycle();
      }
    } else {
      this.actionTimer += dt;
      if (this.activity === 'farming' || this.activity === 'foraging') {
        const anchor = this.activity === 'farming' ? WAYPOINTS.farmField : WAYPOINTS.forestGrove;
        const nx = anchor.x + Math.sin(this.actionTimer * 1.4) * 38;
        this.charDir = nx >= this.charX ? 'right' : 'left';
        this.charX = nx;
        isWalking = true;
      } else if (this.activity === 'fishing') {
        this.charDir = 'down';
      }

      if (this.actionTimer >= 5.5) {
        if (this.activity === 'farming') {
          this.inventory.fruit += 1;
          this.spawnLootPopup('fruit', this.charX, this.charY - 46);
        } else if (this.activity === 'fishing') {
          this.inventory.fish += 1;
          this.spawnLootPopup('fish', this.charX, this.charY - 42);
        } else if (this.activity === 'foraging') {
          const loot: LootType = Math.random() > 0.5 ? 'wood' : 'herb';
          this.inventory[loot] += 1;
          this.spawnLootPopup(loot, this.charX, this.charY - 46);
        }
        this.advanceCycle();
        this.emitSnapshot();
      }
    }

    const dirFrames = this.charFrames[this.charDir];
    if (isWalking) {
      const f = Math.floor(this.worldTime * 7) % 2 === 0 ? 2 : 3;
      this.charSprite.texture = dirFrames[f];
    } else {
      const idleF = Math.floor(this.worldTime * 2) % 2;
      this.charSprite.texture = dirFrames[idleF];
    }

    this.charRoot.x = this.charX;
    this.charRoot.y = this.charY;
    this.charRoot.zIndex = Math.round(this.charY);

    this.rodGfx.clear();
    if (this.activity === 'fishing') {
      this.rodGfx.moveTo(6, -10).lineTo(18, 12).stroke({ width: 2.5, color: 0x6d4229 });
      const bobY = 36 + Math.sin(this.worldTime * 3.8) * 2.5;
      this.rodGfx.moveTo(18, 12).lineTo(20, bobY).stroke({ width: 1.2, color: 0xe6f8ff });
      this.rodGfx.circle(20, bobY, 3).fill(0xe8453c);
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
    if (Math.abs(dx) > Math.abs(dy)) {
      this.charDir = dx >= 0 ? 'right' : 'left';
    } else {
      this.charDir = dy >= 0 ? 'down' : 'up';
    }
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
