import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import {
  LOOT_META,
  type LootType,
  type TimeOfDay,
  type WorldInventory,
  type WorldMode,
  type WorldSnapshot
} from './types';
import { loadSproutSheets } from './sprout/assets';
import { CharacterSystem } from './sprout/CharacterSystem';
import {
  STEP,
  VIEW_ZOOM,
  WORLD_H,
  WORLD_W,
  type FallingLeaf,
  type FloatingLoot,
  type SmokePuff,
  type SwayProp
} from './sprout/constants';
import { buildForestAndProps } from './sprout/ForestBuilder';
import { buildHomestead, type CropPlotController } from './sprout/HomesteadBuilder';
import { LakeSystem } from './sprout/LakeSystem';
import { LivestockSystem } from './sprout/LivestockSystem';
import { buildTerrainAndRoads } from './sprout/TerrainBuilder';

/**
 * Main PixiJS v8 (WebGPU/WebGL) World Orchestrator.
 * Composes modular systems under `src/world/sprout/`:
 * - TerrainBuilder: grass, curved shoreline banks, tilled plots & dirt roads
 * - LakeSystem: animated lake, foam, fish, ripples, lily pads, boat & pier
 * - HomesteadBuilder: wooden house, chimney smoke, fences, crops & chests
 * - ForestBuilder: radial-gradient forest, boulders, mushrooms & drifting leaves
 * - LivestockSystem: cows & chickens, pasture feeding & heart reactions
 * - CharacterSystem: 17-phase life-simulator routine, pathfinding & tool FX
 */
export class SproutWorldEngine {
  private app: Application | null = null;
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;
  private destroyed = false;

  private mode: WorldMode = 'idle';
  private timeOfDay: TimeOfDay = 'morning';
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

  private lakeSystem = new LakeSystem();
  private livestockSystem = new LivestockSystem();
  private characterSystem: CharacterSystem;
  private cropController: CropPlotController | null = null;
  private shakeChopTree: ((treeIdx: 1 | 2, shakeOffsetPx: number) => void) | null = null;

  private chestFrames: Texture[] = [];
  private homeChestSp: Sprite | null = null;
  private feedChestSp: Sprite | null = null;
  private homeChestOpen = 0;
  private feedChestOpen = 0;
  private swayProps: SwayProp[] = [];
  private fallingLeaves: FallingLeaf[] = [];
  private smokePuffs: SmokePuff[] = [];
  private popups: FloatingLoot[] = [];

  private camX = 30 * STEP;
  private camY = 16.5 * STEP;

  private handleResize = () => {
    if (!this.app || this.destroyed) return;
    this.redrawTintOverlay();
    this.updateCamera(1);
  };

  constructor(hostEl: HTMLElement, onSnapshot: (snap: WorldSnapshot) => void) {
    this.hostEl = hostEl;
    this.onSnapshot = onSnapshot;
    this.characterSystem = new CharacterSystem({
      onLootPopup: (type, x, y) => this.spawnLootPopup(type, x, y),
      onAddInventory: (type, amount) => {
        this.inventory[type] += amount;
        this.emitSnapshot();
      },
      onSummonAnimals: () => this.livestockSystem.summonToFeed(),
      onAnimalHeart: index => this.livestockSystem.spawnHeartAboveAnimal(index),
      onCollectCoopEgg: () => this.livestockSystem.collectCoopEgg(),
      onPreparePetTarget: () => this.livestockSystem.preparePetTarget(),
      onSetPlotStage: (plotIndex, stage) => this.cropController?.setPlotStage(plotIndex, stage),
      onSetPlotWet: (plotIndex, wet) => this.cropController?.setPlotWet(plotIndex, wet),
      onShakeTree: (treeIdx, shakePx) => this.shakeChopTree?.(treeIdx, shakePx),
      onFishingBobber: (x, y, reeling) => this.lakeSystem.setFishingBobber(x, y, reeling),
      onClearFishingBobber: () => this.lakeSystem.clearFishingBobber()
    });
  }

  public async init() {
    const app = new Application();
    await app.init({
      preference: 'webgpu',
      resizeTo: this.hostEl,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      backgroundColor: 0xb0cf78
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

    const sheets = await loadSproutSheets();
    if (this.destroyed) return;

    // Assemble world zones in clean layer order
    this.lakeSystem.build(sheets, this.waterLayer, this.groundLayer, this.depthLayer);
    buildTerrainAndRoads(sheets, this.groundLayer);

    const homestead = buildHomestead(sheets, this.groundLayer, this.depthLayer);
    this.chestFrames = homestead.chestFrames;
    this.homeChestSp = homestead.homeChestSp;
    this.feedChestSp = homestead.feedChestSp;
    this.smokePuffs = homestead.smokePuffs;
    this.cropController = homestead.cropController;

    const forest = buildForestAndProps(sheets, this.groundLayer, this.depthLayer);
    this.swayProps = [...homestead.swayProps, ...forest.swayProps];
    this.fallingLeaves = forest.fallingLeaves;
    this.shakeChopTree = forest.shakeChopTree;

    this.livestockSystem.build(sheets, this.groundLayer, this.depthLayer, this.popupLayer);
    this.characterSystem.build(sheets, this.depthLayer);
    this.characterSystem.setMode(this.mode);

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
    this.characterSystem.setMode(mode);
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
    const pos = this.characterSystem.getPosition();
    this.spawnLootPopup(type, pos.x, pos.y - 46);
    this.emitSnapshot();
  }

  public destroy() {
    this.destroyed = true;
    window.removeEventListener('resize', this.handleResize);
    this.lakeSystem.destroy();
    this.livestockSystem.destroy();
    this.characterSystem.destroy();
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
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
    this.worldRoot.scale.set(VIEW_ZOOM);

    const halfViewW = w / (2 * VIEW_ZOOM);
    const halfViewH = h / (2 * VIEW_ZOOM);
    const pos = this.characterSystem.getPosition();

    const targetX = Math.max(halfViewW, Math.min(WORLD_W - halfViewW, pos.x * 0.28 + 31 * STEP * 0.72));
    const targetY = Math.max(halfViewH * 0.85, Math.min(WORLD_H - halfViewH, pos.y * 0.28 + 15.5 * STEP * 0.72));

    this.camX += (targetX - this.camX) * lerpFactor;
    this.camY += (targetY - this.camY) * lerpFactor;

    this.worldRoot.x = Math.round(w * 0.5 - this.camX * VIEW_ZOOM);
    this.worldRoot.y = Math.round(h * 0.44 - this.camY * VIEW_ZOOM);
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

    // 1. Update Lake, Livestock & Character systems
    this.lakeSystem.update(dt, this.worldTime);
    this.livestockSystem.update(dt);
    this.characterSystem.update(dt, this.worldTime);

    // 2. Ambient breeze, leaves & chimney smoke
    for (let i = 0; i < this.swayProps.length; i++) {
      const sp = this.swayProps[i];
      sp.sprite.skew.x = Math.sin(this.worldTime * sp.speed + sp.phase) * sp.amp;
    }

    for (const lf of this.fallingLeaves) {
      lf.life += dt;
      if (lf.life >= lf.maxLife) lf.life = 0;
      const t = lf.life / lf.maxLife;
      lf.gfx.x = lf.ox + Math.sin(this.worldTime * 1.6 + lf.ox) * 14 - t * lf.speed * 2.4;
      lf.gfx.y = lf.oy + t * 58;
      lf.gfx.rotation = Math.sin(this.worldTime * 2.5 + lf.oy) * 0.6;
      lf.gfx.alpha = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 0.85;
    }

    for (const sm of this.smokePuffs) {
      sm.life += dt * 0.65;
      if (sm.life >= 3.4) sm.life = 0;
      const t = sm.life / 3.4;
      sm.gfx.x = sm.ox + Math.sin(this.worldTime * 1.4 + sm.life) * 5 + t * 14;
      sm.gfx.y = sm.oy - t * 38;
      sm.gfx.scale.set(0.55 + t * 1.0);
      sm.gfx.alpha = (1 - t) * 0.72;
    }

    // 3. Animated Home & Feed Chest lids
    this.homeChestOpen +=
      ((this.characterSystem.wantsHomeChestOpen() ? 1 : 0) - this.homeChestOpen) * Math.min(1, dt * 7);
    this.feedChestOpen +=
      ((this.characterSystem.wantsFeedChestOpen() ? 1 : 0) - this.feedChestOpen) * Math.min(1, dt * 7);
    if (this.homeChestSp && this.chestFrames.length === 5) {
      this.homeChestSp.texture = this.chestFrames[Math.min(4, Math.round(this.homeChestOpen * 4))];
    }
    if (this.feedChestSp && this.chestFrames.length === 5) {
      this.feedChestSp.texture = this.chestFrames[Math.min(4, Math.round(this.feedChestOpen * 4))];
    }

    // 4. Camera & floating loot popups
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

  private emitSnapshot() {
    this.onSnapshot({
      mode: this.mode,
      timeOfDay: this.timeOfDay,
      activity: this.characterSystem.getLegacyActivity(),
      activityLabel: this.characterSystem.getActivityLabel(),
      rendererType: this.rendererType,
      inventory: { ...this.inventory },
      sessionSeconds: Math.floor(this.sessionSeconds)
    });
  }
}
