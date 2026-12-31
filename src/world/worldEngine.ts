import { Application, Container, Graphics, Text } from 'pixi.js';
import { CharacterAI, LANDMARKS, WORLD_WIDTH } from './characterAI';
import {
  createCapybaraBoat,
  createCattailCluster,
  createCharacterSprite,
  createCozyCabin,
  createFloatingHut,
  createForageBush,
  createFruitTree,
  createIslandStrip,
  createPixelCloud,
  createRiverTrap,
  createSeagull,
  createWoodenBoat,
  SKY_PALETTES
} from './pixelArt';
import {
  ACTIVITY_LABELS,
  LOOT_META,
  type LootType,
  type TimeOfDay,
  type WorldInventory,
  type WorldMode,
  type WorldSnapshot
} from './types';

interface FloatingPopup {
  text: Text;
  life: number;
  maxLife: number;
}

interface SwimmingFish {
  gfx: Graphics;
  baseX: number;
  baseY: number;
  speed: number;
  dir: 1 | -1;
  phase: number;
}

export class CozyWorldEngine {
  private app: Application | null = null;
  private destroyed = false;
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;

  private ai = new CharacterAI();
  private timeOfDay: TimeOfDay = 'morning';
  private rendererType: 'WebGPU' | 'WebGL' | 'Init' = 'Init';
  private inventory: WorldInventory = { fruit: 0, fish: 0, wood: 0, herb: 0 };
  private sessionSeconds = 0;
  private snapshotTimer = 0;

  // Parallax layers (5-layer 2.5D depth)
  private skyLayer = new Container();
  private farMountainLayer = new Container();
  private islandLayer = new Container();
  private riverLayer = new Container();
  private foregroundLayer = new Container();
  private popupLayer = new Container();

  private skyGfx = new Graphics();
  private sunGfx = new Graphics();
  private starsGfx = new Graphics();
  private waterGfx = new Graphics();
  private mountainFarGfx = new Graphics();
  private mountainNearGfx = new Graphics();

  private clouds: { gfx: Graphics; speed: number; baseY: number }[] = [];
  private capyBoats: { container: Container; baseX: number; range: number; speed: number; phase: number }[] = [];
  private fishes: SwimmingFish[] = [];
  private popups: FloatingPopup[] = [];

  private playerBoat = new Container();
  private playerChar = new Container();
  private oarGfx = new Graphics();
  private rodGfx = new Graphics();

  private cameraX = LANDMARKS.homeDockX;
  private worldTime = 0;
  private handleResize = () => {
    if (!this.app || this.destroyed) return;
    this.redrawSkyAndBackdrop();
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

    // Detect whether WebGPU or WebGL backend was initialized
    const rendererName = app.renderer.name?.toLowerCase() ?? '';
    this.rendererType = rendererName.includes('webgpu') ? 'WebGPU' : 'WebGL';

    // Assemble 5 parallax depth layers
    app.stage.addChild(
      this.skyLayer,
      this.farMountainLayer,
      this.islandLayer,
      this.riverLayer,
      this.foregroundLayer,
      this.popupLayer
    );

    this.buildStaticScene();
    this.redrawSkyAndBackdrop();
    window.addEventListener('resize', this.handleResize);

    app.ticker.add(ticker => {
      if (document.hidden) return;
      const dt = Math.min(ticker.deltaMS / 1000, 0.05);
      this.update(dt);
    });

    this.emitSnapshot();
  }

  public setMode(mode: WorldMode) {
    this.ai.setMode(mode);
    this.emitSnapshot();
  }

  public setTimeOfDay(tod: TimeOfDay) {
    if (this.timeOfDay === tod) return;
    this.timeOfDay = tod;
    this.redrawSkyAndBackdrop();
    this.emitSnapshot();
  }

  public triggerStudyReward(preferred?: LootType) {
    const pool: LootType[] = ['fruit', 'fish', 'wood', 'herb'];
    const type = preferred ?? pool[Math.floor(Math.random() * pool.length)];
    this.inventory[type] += 1;
    this.spawnLootPopup(type, this.ai.state.x, this.getWaterLineY() - 80);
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

  private getWaterLineY(): number {
    const h = this.app?.screen.height ?? 720;
    return Math.round(h * 0.42);
  }

  private buildStaticScene() {
    // Layer 0: Sky + Stars + Sun + Clouds
    this.skyLayer.addChild(this.skyGfx, this.starsGfx, this.sunGfx);

    const palette = SKY_PALETTES[this.timeOfDay];
    for (let i = 0; i < 8; i++) {
      const scale = 0.8 + (i % 3) * 0.35;
      const cloud = createPixelCloud(scale, palette);
      cloud.x = (i * 290) % 2100;
      const baseY = 55 + (i % 4) * 42;
      cloud.y = baseY;
      this.skyLayer.addChild(cloud);
      this.clouds.push({ gfx: cloud, speed: 6 + (i % 3) * 4, baseY });
    }

    // Layer 1: Distant mountains
    this.farMountainLayer.addChild(this.mountainFarGfx, this.mountainNearGfx);

    // Layer 2: Islands (Island 1: Fruit Garden & Cabin, Island 2: Foraging Forest)
    // Island 1: x = 140..840
    const island1 = createIslandStrip(700, 46);
    island1.x = 140;
    this.islandLayer.addChild(island1);

    const cabin = createCozyCabin();
    cabin.x = 270;
    this.islandLayer.addChild(cabin);

    const treePositions = [420, 520, 620, 725];
    treePositions.forEach((tx, idx) => {
      const tree = createFruitTree(idx >= 2, idx === 3 ? 0xe84c3d : 0xf59e0b);
      tree.x = tx;
      this.islandLayer.addChild(tree);
    });

    const seagull = createSeagull();
    seagull.x = 465;
    this.islandLayer.addChild(seagull);

    // Island 2: x = 1420..2080 (Foraging Forest)
    const island2 = createIslandStrip(660, 46);
    island2.x = 1420;
    this.islandLayer.addChild(island2);

    [1510, 1650, 1810, 1950].forEach((tx, idx) => {
      const tree = createFruitTree(idx === 1, 0xf97316);
      tree.x = tx;
      this.islandLayer.addChild(tree);
    });

    [1575, 1730, 1880].forEach((bx, idx) => {
      const bush = createForageBush(idx % 2 === 0 ? 0xa855f7 : 0xec4899);
      bush.x = bx;
      this.islandLayer.addChild(bush);
    });

    // Layer 3: River water surface + traps + floating huts + capybaras + player
    this.riverLayer.addChild(this.waterGfx);

    // Swimming fish silhouettes under water
    for (let i = 0; i < 10; i++) {
      const fg = new Graphics();
      fg.rect(-8, -3, 14, 5).fill(0x28568f);
      fg.rect(-13, -5, 5, 9).fill(0x28568f);
      fg.alpha = 0.45;
      const baseX = 200 + i * 195;
      const baseY = 55 + (i % 3) * 32;
      this.riverLayer.addChild(fg);
      this.fishes.push({
        gfx: fg,
        baseX,
        baseY,
        speed: 14 + (i % 4) * 5,
        dir: i % 2 === 0 ? 1 : -1,
        phase: i * 1.1
      });
    }

    // River traps & floating huts (inspired by user's reference!)
    const trap1 = createRiverTrap(false);
    trap1.x = 240;
    trap1.y = 42;
    this.riverLayer.addChild(trap1);

    const hut1 = createFloatingHut();
    hut1.x = 950;
    hut1.y = 34;
    this.riverLayer.addChild(hut1);

    const trap2 = createRiverTrap(true);
    trap2.x = 1280;
    trap2.y = 46;
    this.riverLayer.addChild(trap2);

    const hut2 = createFloatingHut();
    hut2.x = 1390;
    hut2.y = 40;
    this.riverLayer.addChild(hut2);

    // Chill capybara canoes paddling gently
    const capy1 = createCapybaraBoat();
    this.riverLayer.addChild(capy1);
    this.capyBoats.push({ container: capy1, baseX: 980, range: 110, speed: 0.35, phase: 0 });

    const capy2 = createCapybaraBoat();
    this.riverLayer.addChild(capy2);
    this.capyBoats.push({ container: capy2, baseX: 1620, range: 90, speed: 0.28, phase: 2.2 });

    // Player wooden boat + character + animated oar & fishing rod
    this.playerBoat.addChild(createWoodenBoat(), this.oarGfx);
    this.playerChar.addChild(createCharacterSprite(), this.rodGfx);
    this.riverLayer.addChild(this.playerBoat, this.playerChar);

    // Layer 4: Foreground reeds/cattails (faster parallax for 2.5D depth!)
    [160, 790, 1180, 1460, 1980].forEach(rx => {
      const reeds = createCattailCluster();
      reeds.x = rx;
      this.foregroundLayer.addChild(reeds);
    });
  }

  private redrawSkyAndBackdrop() {
    const w = this.app?.screen.width ?? 1280;
    const h = this.app?.screen.height ?? 720;
    const waterY = this.getWaterLineY();
    const p = SKY_PALETTES[this.timeOfDay];

    // Stepped sky bands
    this.skyGfx.clear();
    this.skyGfx.rect(0, 0, w, waterY * 0.42).fill(p.skyTop);
    this.skyGfx.rect(0, waterY * 0.42, w, waterY * 0.34).fill(p.skyMid);
    this.skyGfx.rect(0, waterY * 0.76, w, waterY * 0.3).fill(p.skyLow);

    // Pixel sun / moon
    this.sunGfx.clear();
    this.sunGfx.circle(w * 0.82, h * 0.17, 28).fill(p.sunColor);

    // Twinkling stars at sunset/night
    this.starsGfx.clear();
    if (p.starAlpha > 0) {
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 197) % Math.max(w, 1));
        const sy = ((i * 89) % Math.max(Math.floor(waterY * 0.55), 1)) + 16;
        this.starsGfx.rect(sx, sy, 3, 3).fill({ color: 0xffffff, alpha: p.starAlpha });
      }
    }

    // Re-color clouds
    for (const c of this.clouds) {
      const parent = c.gfx.parent;
      const oldX = c.gfx.x;
      const oldY = c.gfx.y;
      if (parent) {
        const fresh = createPixelCloud(1, p);
        fresh.x = oldX;
        fresh.y = oldY;
        parent.addChild(fresh);
        parent.removeChild(c.gfx);
        c.gfx.destroy();
        c.gfx = fresh;
      }
    }

    // Distant & mid mountains (wide enough for parallax scroll)
    this.mountainFarGfx.clear();
    for (let i = 0; i < 7; i++) {
      const mx = i * 420 - 100;
      const mh = 110 + (i % 3) * 35;
      this.mountainFarGfx
        .moveTo(mx, waterY)
        .lineTo(mx + 210, waterY - mh)
        .lineTo(mx + 420, waterY)
        .closePath()
        .fill(p.mountainFar);
    }

    this.mountainNearGfx.clear();
    for (let i = 0; i < 8; i++) {
      const mx = i * 360 - 60;
      const mh = 65 + (i % 2) * 30;
      this.mountainNearGfx
        .moveTo(mx, waterY)
        .lineTo(mx + 180, waterY - mh)
        .lineTo(mx + 360, waterY)
        .closePath()
        .fill(p.mountainNear);
    }

    // Layered river water bands
    this.waterGfx.clear();
    const riverH = h - waterY + 40;
    this.waterGfx.rect(-600, 0, WORLD_WIDTH + 1200, 18).fill(p.waterTop);
    this.waterGfx.rect(-600, 18, WORLD_WIDTH + 1200, riverH * 0.55).fill(p.waterMid);
    this.waterGfx.rect(-600, 18 + riverH * 0.55, WORLD_WIDTH + 1200, riverH * 0.6).fill(p.waterDeep);
  }

  private spawnLootPopup(type: LootType, worldX: number, worldY: number) {
    const meta = LOOT_META[type];
    const txt = new Text({
      text: meta.label,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 15,
        fontWeight: '700',
        fill: 0xffffff,
        stroke: { color: 0x1e293b, width: 3 }
      }
    });
    txt.anchor.set(0.5);
    txt.x = worldX;
    txt.y = worldY;
    this.popupLayer.addChild(txt);
    this.popups.push({ text: txt, life: 0, maxLife: 1.8 });
  }

  private update(dt: number) {
    if (!this.app) return;
    this.worldTime += dt;

    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const waterY = this.getWaterLineY();

    // Update character AI
    const harvest = this.ai.update(dt);
    if (this.ai.getMode() === 'working') {
      this.sessionSeconds += dt;
    }

    if (harvest) {
      this.inventory[harvest.type] += 1;
      this.spawnLootPopup(harvest.type, harvest.worldX, waterY + harvest.worldY);
      this.emitSnapshot();
    }

    // Smooth camera following player with clamping
    const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - w, this.ai.state.x - w * 0.48));
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 2.6);

    // Apply 5-layer 2.5D parallax transforms
    this.farMountainLayer.x = -this.cameraX * 0.18;
    this.islandLayer.x = -this.cameraX * 1.0;
    this.islandLayer.y = waterY - 38;

    this.riverLayer.x = -this.cameraX * 1.0;
    this.riverLayer.y = waterY;

    this.foregroundLayer.x = -this.cameraX * 1.18;
    this.foregroundLayer.y = h - 8;

    this.popupLayer.x = -this.cameraX * 1.0;

    // Drift clouds gently
    for (const c of this.clouds) {
      c.gfx.x += c.speed * dt;
      if (c.gfx.x > w + 160) c.gfx.x = -160;
      c.gfx.y = c.baseY + Math.sin(this.worldTime * 0.6 + c.baseY) * 3;
    }

    // Animate capybara boats
    for (const cb of this.capyBoats) {
      const nextX = cb.baseX + Math.sin(this.worldTime * cb.speed + cb.phase) * cb.range;
      cb.container.scale.x = nextX >= cb.container.x ? 1 : -1;
      cb.container.x = nextX;
      cb.container.y = 22 + Math.sin(this.worldTime * 2.1 + cb.phase) * 2.5;
    }

    // Animate underwater fish
    for (const f of this.fishes) {
      f.gfx.x = f.baseX + Math.sin(this.worldTime * 0.5 + f.phase) * 70 * f.dir;
      f.gfx.y = f.baseY + Math.cos(this.worldTime * 1.3 + f.phase) * 4;
      f.gfx.scale.x = Math.cos(this.worldTime * 0.5 + f.phase) * f.dir >= 0 ? 1 : -1;
    }

    // Position player boat & character
    const s = this.ai.state;
    const bob = Math.sin(this.worldTime * 2.8) * 2.5;
    this.playerBoat.x = s.boatX;
    this.playerBoat.y = 26 + bob;
    this.playerBoat.scale.x = s.facing;

    // Draw animated rowing oar
    this.oarGfx.clear();
    const oarTipX = -6 + Math.sin(s.oarAngle) * 14;
    const oarTipY = 16 + Math.cos(s.oarAngle) * 6;
    this.oarGfx.moveTo(0, -4).lineTo(oarTipX, oarTipY).stroke({ width: 3, color: 0x6b3e1f });

    // Character either stands on island strip or sits in the boat
    this.playerChar.x = s.x;
    this.playerChar.scale.x = s.facing;
    if (s.isOnLand) {
      const walkBounce = Math.abs(Math.sin(this.worldTime * 8)) * 3;
      this.playerChar.y = -36 - walkBounce;
    } else {
      this.playerChar.y = 14 + bob;
    }

    // Draw fishing rod when fishing
    this.rodGfx.clear();
    if (s.activity === 'fishing') {
      const len = 36 * s.castProgress;
      this.rodGfx
        .moveTo(8, -22)
        .lineTo(8 + len, -34)
        .stroke({ width: 2.5, color: 0x8d5b34 });
      if (s.castProgress > 0.85) {
        const lineY = 26 + Math.sin(this.worldTime * 4) * 3;
        this.rodGfx
          .moveTo(8 + len, -34)
          .lineTo(8 + len + 4, lineY)
          .stroke({ width: 1.2, color: 0xe2f1ff });
        // Cute red-white bobber
        this.rodGfx.circle(8 + len + 4, lineY, 3.5).fill(0xef4444);
      }
    }

    // Update floating loot popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      pop.text.y -= 28 * dt;
      pop.text.alpha = Math.max(0, 1 - pop.life / pop.maxLife);
      if (pop.life >= pop.maxLife) {
        this.popupLayer.removeChild(pop.text);
        pop.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    // Periodic UI snapshot sync (~2 times/sec to avoid React overhead)
    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.5) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private emitSnapshot() {
    this.onSnapshot({
      mode: this.ai.getMode(),
      timeOfDay: this.timeOfDay,
      activity: this.ai.state.activity,
      activityLabel: ACTIVITY_LABELS[this.ai.state.activity],
      rendererType: this.rendererType,
      inventory: { ...this.inventory },
      sessionSeconds: Math.floor(this.sessionSeconds)
    });
  }
}
