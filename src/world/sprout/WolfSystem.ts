import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { createPixelWolfFrames } from './assets';
import { SCALE, STEP, WAYPOINTS, type Point } from './constants';

export type WolfState = 'hidden' | 'stalking' | 'prowling' | 'fleeing';

export interface WolfCallbacks {
  onWolfAppear: () => void;
  onWolfFlee: () => void;
}

/**
 * Nighttime Forest Wolf Raid System:
 * At night, a wolf periodically sneaks out of the Top-Right Timber Forest
 * toward the Livestock Pen gate to raid the cows & chickens.
 * When the character rushes over with a blazing Torch, the wolf panics (`!`)
 * and sprints back deep into the forest!
 */
export class WolfSystem {
  private callbacks: WolfCallbacks;
  private root = new Container();
  private sprite!: Sprite;
  private fxGfx = new Graphics();
  private frames: Texture[] = [];

  private state: WolfState = 'hidden';
  private spawnCooldown = 14; // seconds into night before first wolf raid
  private prowlTimer = 0;
  private animTime = 0;

  private readonly spawnPoint: Point = { x: 43.5 * STEP, y: 8.6 * STEP };
  private readonly raidPoint: Point = { x: 24.8 * STEP, y: 9.4 * STEP };
  private x = 43.5 * STEP;
  private y = 8.6 * STEP;

  constructor(callbacks: WolfCallbacks) {
    this.callbacks = callbacks;
  }

  public build(depthLayer: Container): void {
    this.frames = createPixelWolfFrames();
    this.sprite = new Sprite(this.frames[0]);
    this.sprite.anchor.set(0.5, 1);
    this.sprite.scale.set(SCALE * 1.05);

    this.root.addChild(this.sprite, this.fxGfx);
    this.root.visible = false;
    depthLayer.addChild(this.root);
  }

  public isThreatActive(): boolean {
    return this.state === 'stalking' || this.state === 'prowling';
  }

  public getPosition(): Point {
    return { x: this.x, y: this.y };
  }

  /** Called when the character waves a blazing Torch near the Livestock Pen! */
  public scareAway(): void {
    if (this.state === 'hidden' || this.state === 'fleeing') return;
    this.state = 'fleeing';
    this.callbacks.onWolfFlee();
  }

  public update(dt: number, isNight: boolean, worldTime: number): void {
    this.animTime += dt;

    // Daytime automatically sends any lingering wolf back into the forest
    if (!isNight) {
      if (this.state === 'stalking' || this.state === 'prowling') {
        this.state = 'fleeing';
      }
      this.spawnCooldown = 12;
    }

    if (this.state === 'hidden') {
      if (!isNight) return;
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.state = 'stalking';
        this.x = this.spawnPoint.x;
        this.y = this.spawnPoint.y;
        this.prowlTimer = 0;
        this.root.visible = true;
        this.callbacks.onWolfAppear();
      }
      return;
    }

    this.fxGfx.clear();

    if (this.state === 'stalking') {
      // Sneak smoothly along the main road toward the Livestock Pen gate
      const dx = this.raidPoint.x - this.x;
      const dy = this.raidPoint.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const speed = 72;
        this.x += (dx / dist) * speed * dt;
        this.y += (dy / dist) * speed * dt;
        this.sprite.scale.x = (dx >= 0 ? 1 : -1) * SCALE * 1.05;
        this.sprite.texture = this.frames[Math.floor(this.animTime * 6) % this.frames.length];
      } else {
        this.state = 'prowling';
        this.prowlTimer = 0;
      }
      // Faint eerie amber eye-glint in the dark
      this.fxGfx.circle(-12, -26, 4).fill({ color: 0xfacc15, alpha: 0.25 });
    } else if (this.state === 'prowling') {
      // Pacing menacingly right outside the Livestock Pen gate!
      this.prowlTimer += dt;
      const pace = Math.sin(this.prowlTimer * 2.4) * 18;
      this.x = WAYPOINTS.penGateTop.x + pace;
      this.y = 9.4 * STEP;
      this.sprite.scale.x = (Math.cos(this.prowlTimer * 2.4) >= 0 ? 1 : -1) * SCALE * 1.05;
      this.sprite.texture = this.frames[Math.floor(this.animTime * 5) % this.frames.length];
      // Red predatory `!` alert above wolf
      const by = -42 + Math.sin(worldTime * 6) * 2;
      this.fxGfx.roundRect(-8, by - 8, 16, 14, 3).fill(0xffffff);
      this.fxGfx.rect(-1.5, by - 5, 3, 5.5).fill(0xef4444);
      this.fxGfx.rect(-1.5, by + 2, 3, 2).fill(0xef4444);
    } else if (this.state === 'fleeing') {
      // Terrified sprint back deep into the forest!
      const dx = this.spawnPoint.x - this.x;
      const dy = this.spawnPoint.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const speed = 175;
        this.x += (dx / dist) * speed * dt;
        this.y += (dy / dist) * speed * dt;
        this.sprite.scale.x = (dx >= 0 ? 1 : -1) * SCALE * 1.05;
        this.sprite.texture = this.frames[Math.floor(this.animTime * 11) % this.frames.length];
        // Startled white `!` while fleeing!
        const by = -42;
        this.fxGfx.rect(-1.5, by - 6, 3, 6).fill(0xfef08a);
        this.fxGfx.rect(-1.5, by + 2, 3, 2).fill(0xfef08a);
      } else {
        this.state = 'hidden';
        this.root.visible = false;
        this.spawnCooldown = 38 + Math.random() * 22; // next raid much later in the night
      }
    }

    this.root.x = this.x;
    this.root.y = this.y;
    this.root.zIndex = Math.round(this.y);
  }

  public destroy(): void {
    for (const f of this.frames) f.destroy(true);
    this.frames = [];
  }
}
