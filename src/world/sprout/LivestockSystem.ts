import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { createPixelEggTexture, sliceTex, type SproutSheets } from './assets';
import { SCALE, STEP, WAYPOINTS, type Point, type WanderingAnimal } from './constants';

/**
 * Manages the Livestock Pen animals (4 Cows + 5 Chickens),
 * real visible egg spawning in front of the Chicken Coop,
 * scattered grain feeding that gets eaten up, and dynamic cow petting!
 */
export class LivestockSystem {
  private animals: WanderingAnimal[] = [];
  private feedSeedsGfx = new Graphics();
  private feedSeedsTimer = 0;
  private heartPops: { gfx: Graphics; life: number; maxLife: number }[] = [];
  private popupLayer!: Container;

  private coopEggTex: Texture | null = null;
  private coopEggSp: Sprite | null = null;
  private eggRespawnTimer = 0;
  private pettedAnimalIdx = 0;

  public build(
    sheets: SproutSheets,
    groundLayer: Container,
    depthLayer: Container,
    popupLayer: Container
  ): void {
    this.popupLayer = popupLayer;
    groundLayer.addChild(this.feedSeedsGfx);

    // Real visible fresh egg laid right in front of the Chicken Coop!
    this.coopEggTex = createPixelEggTexture();
    const eggSp = new Sprite(this.coopEggTex);
    eggSp.anchor.set(0.5, 1);
    eggSp.scale.set(SCALE * 0.8);
    eggSp.x = 22.35 * STEP;
    eggSp.y = 12.85 * STEP;
    eggSp.zIndex = Math.round(eggSp.y);
    depthLayer.addChild(eggSp);
    this.coopEggSp = eggSp;

    const { cowSheet, chickenSheet } = sheets;
    const cowWalk = [sliceTex(cowSheet, 0, 32, 32, 32), sliceTex(cowSheet, 32, 32, 32, 32)];
    const chickenWalk = [
      sliceTex(chickenSheet, 0, 16, 16, 16),
      sliceTex(chickenSheet, 16, 16, 16, 16),
      sliceTex(chickenSheet, 32, 16, 16, 16),
      sliceTex(chickenSheet, 48, 16, 16, 16)
    ];

    const spawnPenAnimal = (
      frames: Texture[],
      col: number,
      row: number,
      speed: number,
      minCol = 21.4,
      maxCol = 28.4,
      minRow = 12.6,
      maxRow = 16.9
    ) => {
      const sp = new Sprite(frames[0]);
      sp.anchor.set(0.5, 1);
      sp.scale.set(SCALE);
      const hx = col * STEP;
      const hy = row * STEP;
      sp.x = hx;
      sp.y = hy;
      sp.zIndex = Math.round(hy);
      depthLayer.addChild(sp);
      this.animals.push({
        sprite: sp,
        frames,
        minX: minCol * STEP,
        maxX: maxCol * STEP,
        minY: minRow * STEP,
        maxY: maxRow * STEP,
        targetX: hx,
        targetY: hy,
        waitTimer: 1 + Math.random() * 2,
        speed,
        animPhase: Math.random() * 6
      });
    };

    // 4 Cows evenly spaced across their own pasture sub-zones
    spawnPenAnimal(cowWalk, 22.2, 16.2, 18, 21.4, 24.4, 14.4, 16.9);
    spawnPenAnimal(cowWalk, 25.4, 13.8, 19, 24.2, 27.6, 12.6, 15.0);
    spawnPenAnimal(cowWalk, 27.6, 16.4, 18, 25.6, 28.4, 15.0, 16.9);
    spawnPenAnimal(cowWalk, 24.0, 15.0, 17, 22.2, 25.8, 13.8, 16.4);

    // 5 Chickens spaced naturally around the Chicken Coop & upper pen
    spawnPenAnimal(chickenWalk, 21.8, 13.4, 24, 21.2, 23.8, 12.4, 14.6);
    spawnPenAnimal(chickenWalk, 23.8, 11.6, 26, 23.0, 26.2, 11.0, 13.0);
    spawnPenAnimal(chickenWalk, 26.8, 12.0, 25, 25.6, 28.4, 11.0, 13.2);
    spawnPenAnimal(chickenWalk, 22.6, 15.2, 24, 21.4, 24.2, 14.2, 16.6);
    spawnPenAnimal(chickenWalk, 27.8, 14.4, 25, 26.2, 28.5, 13.2, 15.8);
  }

  public summonToFeed(): void {
    this.feedSeedsTimer = 7.0;
    const fx = WAYPOINTS.penCenter.x;
    const fy = WAYPOINTS.penCenter.y;
    this.animals.forEach((a, idx) => {
      const angle = (idx / this.animals.length) * Math.PI * 2;
      const dist = 24 + (idx % 3) * 14;
      a.targetX = Math.max(a.minX, Math.min(a.maxX, fx + Math.cos(angle) * dist));
      a.targetY = Math.max(a.minY, Math.min(a.maxY, fy + Math.sin(angle) * dist));
      a.waitTimer = 4.2;
    });
  }

  /** Picks up the visible egg at the Chicken Coop and schedules a new egg to be laid later */
  public collectCoopEgg(): void {
    if (this.coopEggSp) {
      this.coopEggSp.visible = false;
      this.eggRespawnTimer = 18.0;
    }
  }

  /**
   * Finds a real cow inside the pen, pauses it so it waits happily,
   * and returns the exact standing spot right beside that cow for petting!
   */
  public preparePetTarget(): Point {
    const cowCount = Math.min(4, this.animals.length);
    if (cowCount === 0) return WAYPOINTS.penPetSpot;
    this.pettedAnimalIdx = (this.pettedAnimalIdx + 1) % cowCount;
    const cow = this.animals[this.pettedAnimalIdx];
    cow.targetX = cow.sprite.x;
    cow.targetY = cow.sprite.y;
    cow.waitTimer = 5.5;
    cow.sprite.scale.x = -SCALE; // face left toward the character petting it!
    return {
      x: Math.max(21.4 * STEP, cow.sprite.x - 26),
      y: cow.sprite.y
    };
  }

  public spawnHeartAboveAnimal(index?: number): void {
    if (this.animals.length === 0) return;
    const idx = index === undefined ? this.pettedAnimalIdx : index % this.animals.length;
    const animal = this.animals[idx];
    if (!animal) return;
    const g = new Graphics();
    g.rect(-4, -3, 3, 3).fill(0xff6b8b);
    g.rect(1, -3, 3, 3).fill(0xff6b8b);
    g.rect(-5, -1, 10, 3).fill(0xff6b8b);
    g.rect(-3, 2, 6, 2).fill(0xff6b8b);
    g.rect(-1, 4, 2, 2).fill(0xff6b8b);
    g.x = animal.sprite.x;
    g.y = animal.sprite.y - 26;
    this.popupLayer.addChild(g);
    this.heartPops.push({ gfx: g, life: 0, maxLife: 1.5 });
  }

  public update(dt: number): void {
    // Respawn coop egg naturally after chickens roam around
    if (this.eggRespawnTimer > 0) {
      this.eggRespawnTimer -= dt;
      if (this.eggRespawnTimer <= 0 && this.coopEggSp) {
        this.coopEggSp.visible = true;
      }
    }

    // Scattered grain piles visibly shrink as animals eat them!
    if (this.feedSeedsTimer > 0) {
      this.feedSeedsTimer = Math.max(0, this.feedSeedsTimer - dt);
      const remainingCount = Math.ceil((this.feedSeedsTimer / 7.0) * 14);
      this.feedSeedsGfx.clear();
      const fx = WAYPOINTS.penCenter.x;
      const fy = WAYPOINTS.penCenter.y;
      for (let i = 0; i < remainingCount; i++) {
        const sx = fx + Math.cos(i * 1.9) * (10 + (i % 4) * 14);
        const sy = fy + Math.sin(i * 2.3) * (8 + (i % 3) * 10);
        this.feedSeedsGfx.rect(sx, sy, 4, 3).fill({ color: i % 2 === 0 ? 0xf5d061 : 0xe8b84b, alpha: 0.95 });
      }
    } else if (this.feedSeedsGfx.visible) {
      this.feedSeedsGfx.clear();
    }

    for (let i = this.heartPops.length - 1; i >= 0; i--) {
      const hp = this.heartPops[i];
      hp.life += dt;
      hp.gfx.y -= 18 * dt;
      hp.gfx.alpha = Math.max(0, 1 - hp.life / hp.maxLife);
      if (hp.life >= hp.maxLife) {
        this.popupLayer.removeChild(hp.gfx);
        hp.gfx.destroy();
        this.heartPops.splice(i, 1);
      }
    }

    for (const a of this.animals) {
      a.animPhase += dt;
      const dx = a.targetX - a.sprite.x;
      const dy = a.targetY - a.sprite.y;
      const dist = Math.hypot(dx, dy);
      const moveSpeed = this.feedSeedsTimer > 0 ? a.speed * 1.45 : a.speed;
      if (dist > 3) {
        a.sprite.x += (dx / dist) * moveSpeed * dt;
        a.sprite.y += (dy / dist) * moveSpeed * dt;
        a.sprite.scale.x = (dx >= 0 ? 1 : -1) * SCALE;
        a.sprite.texture = a.frames[Math.floor(a.animPhase * 5) % a.frames.length];
        a.sprite.zIndex = Math.round(a.sprite.y);
      } else {
        a.sprite.texture = a.frames[0];
        a.waitTimer -= dt;
        if (a.waitTimer <= 0) {
          a.waitTimer = 2.0 + Math.random() * 3.0;
          a.targetX = a.minX + Math.random() * (a.maxX - a.minX);
          a.targetY = a.minY + Math.random() * (a.maxY - a.minY);
        }
      }
    }
  }

  public destroy(): void {
    this.coopEggTex?.destroy(true);
    this.coopEggTex = null;
  }
}
