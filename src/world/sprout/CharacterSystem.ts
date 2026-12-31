import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { CharacterActivity, LootType, WorldMode } from '../types';
import {
  createPixelEggTexture,
  createPixelFishTexture,
  sliceTex,
  type SproutSheets
} from './assets';
import {
  SCALE,
  SIM_CYCLE,
  SIM_LABELS,
  STEP,
  WAYPOINTS,
  type CarryItem,
  type CharDir,
  type Point,
  type SimPhase
} from './constants';

import type { CropStage } from './HomesteadBuilder';

export interface CharacterCallbacks {
  onLootPopup: (type: LootType, x: number, y: number) => void;
  onAddInventory: (type: LootType, amount: number) => void;
  onSummonAnimals: () => void;
  onAnimalHeart: (index?: number) => void;
  onCollectCoopEgg: () => void;
  onPreparePetTarget: () => Point;
  onSetPlotStage: (plotIndex: 1 | 2, stage: CropStage) => void;
  onSetPlotWet: (plotIndex: 1 | 2, wet: boolean) => void;
  onShakeTree: (treeIdx: 1 | 2, shakePx: number) => void;
  onFishingBobber: (x: number, y: number, reeling: boolean) => void;
  onClearFishingBobber: () => void;
}

type EmoteKind = 'none' | 'heart' | 'note' | 'alert' | 'sparkle' | 'sweat' | 'dots' | 'zzz';

/**
 * Manages the Main Character:
 * - 36 detailed, cute life-simulator micro-steps across Farming, Livestock, Fishing, Woodcutting & Home Break
 * - Road-aligned waypoint pathfinding (strictly uses dirt paths & open fence gates)
 * - Real Sprout Lands Walk / Hoe / Water / Axe animations + cute excited hop-bounce
 * - Cute pixel speech/emote bubble floating overhead (`♥`, `♪`, `!`, `✨`, `💧`, `...`, `Zzz`)
 * - Overhead carried item sprites (seed bag, wheat, feed, fresh egg, pixel fish, wood log)
 */
export class CharacterSystem {
  private callbacks: CharacterCallbacks;
  private mode: WorldMode = 'idle';
  private simPhase: SimPhase = 'resting';
  private simIdx = 0;
  private actionTimer = 0;
  private carryItem: CarryItem = 'none';

  private charRoot = new Container();
  private charSprite!: Sprite;
  private carriedSprite!: Sprite;
  private rodGfx = new Graphics();
  private actionFxGfx = new Graphics();
  private emoteGfx = new Graphics();

  private charFrames: Record<CharDir, Texture[]> = { down: [], up: [], left: [], right: [] };
  private actionFrames: {
    hoe: Record<CharDir, Texture[]>;
    axe: Record<CharDir, Texture[]>;
    water: Record<CharDir, Texture[]>;
  } = {
    hoe: { down: [], up: [], left: [], right: [] },
    axe: { down: [], up: [], left: [], right: [] },
    water: { down: [], up: [], left: [], right: [] }
  };
  private carryTextures: Partial<Record<Exclude<CarryItem, 'none'>, Texture>> = {};
  private fishCarryTex: Texture | null = null;
  private eggCarryTex: Texture | null = null;

  private charX: number = WAYPOINTS.homePorch.x;
  private charY: number = WAYPOINTS.homePorch.y;
  private charDir: CharDir = 'down';
  private routeQueue: Point[] = [];

  constructor(callbacks: CharacterCallbacks) {
    this.callbacks = callbacks;
  }

  public build(sheets: SproutSheets, depthLayer: Container): void {
    const { charSheet, charActionSheet, plantsSheet, toolsSheet } = sheets;

    this.fishCarryTex = createPixelFishTexture();
    this.eggCarryTex = createPixelEggTexture();
    this.carryTextures = {
      seed: sliceTex(plantsSheet, 0, 0, 16, 16),
      crop: sliceTex(plantsSheet, 80, 0, 16, 16),
      feed: sliceTex(plantsSheet, 0, 0, 16, 16),
      egg: this.eggCarryTex,
      wood: sliceTex(toolsSheet, 32, 16, 16, 16),
      fish: this.fishCarryTex
    };

    this.charFrames = {
      down: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 0, 48, 48)),
      up: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 48, 48, 48)),
      left: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 96, 48, 48)),
      right: [0, 1, 2, 3].map(i => sliceTex(charSheet, i * 48, 144, 48, 48))
    };

    const sliceActionSet = (startRow: number): Record<CharDir, Texture[]> => ({
      down: [0, 1].map(i => sliceTex(charActionSheet, i * 48, (startRow + 0) * 48, 48, 48)),
      up: [0, 1].map(i => sliceTex(charActionSheet, i * 48, (startRow + 1) * 48, 48, 48)),
      left: [0, 1].map(i => sliceTex(charActionSheet, i * 48, (startRow + 2) * 48, 48, 48)),
      right: [0, 1].map(i => sliceTex(charActionSheet, i * 48, (startRow + 3) * 48, 48, 48))
    });
    this.actionFrames = {
      hoe: sliceActionSet(0),
      axe: sliceActionSet(4),
      water: sliceActionSet(8)
    };

    this.charSprite = new Sprite(this.charFrames.down[0]);
    this.charSprite.anchor.set(0.5, 0.72);
    this.charSprite.scale.set(SCALE);

    this.carriedSprite = new Sprite(Texture.EMPTY);
    this.carriedSprite.anchor.set(0.5, 1);
    this.carriedSprite.scale.set(SCALE * 0.95);
    this.carriedSprite.y = -24;
    this.carriedSprite.visible = false;

    this.charRoot.addChild(
      this.charSprite,
      this.carriedSprite,
      this.rodGfx,
      this.actionFxGfx,
      this.emoteGfx
    );
    this.charRoot.x = this.charX;
    this.charRoot.y = this.charY;
    this.charRoot.zIndex = Math.round(this.charY);
    depthLayer.addChild(this.charRoot);
  }

  public setMode(mode: WorldMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === 'working') {
      this.simIdx = 0;
      this.enterPhase(SIM_CYCLE[0]);
    } else {
      this.carryItem = 'none';
      this.enterPhase('resting');
    }
  }

  public getPosition(): Point {
    return { x: this.charX, y: this.charY };
  }

  public getActivityLabel(): string {
    return SIM_LABELS[this.simPhase];
  }

  public wantsHomeChestOpen(): boolean {
    return (
      this.simPhase === 'farm_get_tools' ||
      this.simPhase === 'store_crop' ||
      this.simPhase === 'store_egg' ||
      this.simPhase === 'store_fish' ||
      this.simPhase === 'store_wood'
    );
  }

  public wantsFeedChestOpen(): boolean {
    return this.simPhase === 'grab_feed';
  }

  public getLegacyActivity(): CharacterActivity {
    switch (this.simPhase) {
      case 'to_farm_plot1':
      case 'to_farm_plot2':
        return 'rowing_to_farm';
      case 'farm_hoe_plot1':
      case 'farm_seed_plot1':
      case 'farm_water_plot1':
      case 'farm_water_plot2':
      case 'farm_harvest':
        return 'farming';
      case 'to_pier':
        return 'rowing_to_pond';
      case 'fish_prepare':
      case 'fish_wait':
      case 'fish_bite':
      case 'fish_reel':
        return 'fishing';
      case 'to_forest_tree1':
      case 'to_forest_tree2':
        return 'rowing_to_forest';
      case 'chop_tree1':
      case 'rest_forest':
      case 'chop_tree2':
        return 'foraging';
      case 'resting':
      case 'home_break':
        return 'resting';
      default:
        return 'returning';
    }
  }

  public update(dt: number, worldTime: number): void {
    let isWalking = false;
    const p = this.simPhase;

    const isTraveling =
      p === 'resting' ||
      p === 'to_home_tools' ||
      p === 'to_farm_plot1' ||
      p === 'to_farm_plot2' ||
      p === 'deliver_crop' ||
      p === 'to_pen_chest' ||
      p === 'to_pen_feed' ||
      p === 'to_coop_eggs' ||
      p === 'to_pet_animals' ||
      p === 'deliver_egg' ||
      p === 'to_pier' ||
      p === 'deliver_fish' ||
      p === 'to_forest_tree1' ||
      p === 'to_forest_tree2' ||
      p === 'deliver_wood' ||
      p === 'to_home_break';

    if (isTraveling) {
      const speed = p === 'resting' || p === 'to_home_break' ? 88 : 116;
      isWalking = this.followRoute(speed, dt);
      if (!isWalking) {
        if (p === 'resting') {
          this.charDir = 'down';
        } else {
          this.advanceCycle();
        }
      }
    } else {
      this.actionTimer += dt;

      // === JOB 1: FARMING (Standing on aisle facing crops + real crop lifecycle!) ===
      if (p === 'farm_get_tools') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.4) {
          this.carryItem = 'seed';
          this.advanceCycle();
        }
      } else if (p === 'farm_hoe_plot1') {
        this.charDir = 'left'; // Face Plot 1 (left side of aisle)
        if (this.actionTimer >= 2.6) {
          this.callbacks.onSetPlotStage(1, 'empty');
          this.callbacks.onSetPlotWet(1, false);
          this.advanceCycle();
        }
      } else if (p === 'farm_seed_plot1') {
        this.charDir = 'left';
        if (this.actionTimer >= 2.2) {
          this.carryItem = 'none';
          this.callbacks.onSetPlotStage(1, 'sprout');
          this.advanceCycle();
        }
      } else if (p === 'farm_water_plot1') {
        this.charDir = 'left';
        if (this.actionTimer >= 2.4) {
          this.callbacks.onSetPlotWet(1, true);
          this.callbacks.onSetPlotStage(1, 'mid');
          this.advanceCycle();
        }
      } else if (p === 'farm_water_plot2') {
        this.charDir = 'right'; // Face Plot 2 (right side of aisle)
        if (this.actionTimer >= 2.4) {
          this.callbacks.onSetPlotWet(2, true);
          this.callbacks.onSetPlotStage(2, 'mature');
          this.advanceCycle();
        }
      } else if (p === 'farm_harvest') {
        this.charDir = 'right';
        if (this.actionTimer >= 1.6) {
          this.carryItem = 'crop';
          this.callbacks.onSetPlotStage(2, 'sprout');
          this.callbacks.onSetPlotWet(2, false);
          this.callbacks.onLootPopup('fruit', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'store_crop') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'none';
          this.callbacks.onSetPlotStage(1, 'mature'); // Plot 1 has matured while we stored!
          this.callbacks.onSetPlotWet(1, false);
          this.callbacks.onAddInventory('fruit', 1);
          this.advanceCycle();
        }
      }
      // === JOB 2: LIVESTOCK ===
      else if (p === 'grab_feed') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.4) {
          this.carryItem = 'feed';
          this.advanceCycle();
        }
      } else if (p === 'feeding_animals') {
        this.charDir = 'down';
        if (this.actionTimer < dt * 1.5) {
          this.callbacks.onSummonAnimals();
        }
        if (Math.floor(this.actionTimer * 1.8) > Math.floor((this.actionTimer - dt) * 1.8)) {
          this.callbacks.onAnimalHeart(Math.floor(this.actionTimer * 2));
        }
        if (this.actionTimer >= 3.6) {
          this.carryItem = 'none';
          this.advanceCycle();
        }
      } else if (p === 'collect_eggs') {
        this.charDir = 'up';
        if (this.actionTimer >= 2.0) {
          this.carryItem = 'egg';
          this.callbacks.onCollectCoopEgg();
          this.callbacks.onLootPopup('herb', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'pet_animals') {
        this.charDir = 'right'; // Face the actual cow right beside us!
        if (Math.floor(this.actionTimer * 2.2) > Math.floor((this.actionTimer - dt) * 2.2)) {
          this.callbacks.onAnimalHeart(); // Hearts pop right above that exact petted cow!
        }
        if (this.actionTimer >= 2.4) {
          this.advanceCycle();
        }
      } else if (p === 'store_egg') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'none';
          this.callbacks.onAddInventory('herb', 1);
          this.advanceCycle();
        }
      }
      // === JOB 3: FISHING ===
      else if (p === 'fish_prepare') {
        this.charDir = 'right';
        if (this.actionTimer >= 1.5) this.advanceCycle();
      } else if (p === 'fish_wait') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, false);
        if (this.actionTimer >= 3.2) this.advanceCycle();
      } else if (p === 'fish_bite') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, false);
        if (this.actionTimer >= 1.2) this.advanceCycle();
      } else if (p === 'fish_reel') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, true);
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'fish';
          this.callbacks.onClearFishingBobber();
          this.callbacks.onLootPopup('fish', this.charX + 22, this.charY - 44);
          this.advanceCycle();
        }
      } else if (p === 'store_fish') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'none';
          this.callbacks.onAddInventory('fish', 1);
          this.advanceCycle();
        }
      }
      // === JOB 4: WOODCUTTING (Real shaking trees!) ===
      else if (p === 'chop_tree1') {
        this.charDir = 'right';
        const hitShake = Math.floor(worldTime * 3.8) % 2 === 1 ? Math.sin(worldTime * 42) * 3.2 : 0;
        this.callbacks.onShakeTree(1, hitShake);
        if (this.actionTimer >= 2.8) {
          this.callbacks.onShakeTree(1, 0);
          this.advanceCycle();
        }
      } else if (p === 'rest_forest') {
        this.charDir = 'down';
        if (this.actionTimer >= 1.8) this.advanceCycle();
      } else if (p === 'chop_tree2') {
        this.charDir = 'right';
        const hitShake = Math.floor(worldTime * 3.8) % 2 === 1 ? Math.sin(worldTime * 42) * 3.2 : 0;
        this.callbacks.onShakeTree(2, hitShake);
        if (this.actionTimer >= 2.8) {
          this.callbacks.onShakeTree(2, 0);
          this.carryItem = 'wood';
          this.callbacks.onLootPopup('wood', this.charX + 12, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'store_wood') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'none';
          this.callbacks.onAddInventory('wood', 1);
          this.advanceCycle();
        }
      }
      // === COZY HOME BREAK ===
      else if (p === 'home_break') {
        this.charDir = 'down';
        if (this.actionTimer >= 3.2) {
          this.advanceCycle();
        }
      }
    }

    // Cute excited little hop-bounce on joyful phases!
    const isHopping =
      p === 'farm_harvest' ||
      p === 'collect_eggs' ||
      p === 'pet_animals' ||
      p === 'fish_bite' ||
      p === 'fish_reel' ||
      p === 'home_break';
    const hopOffset = isHopping ? Math.abs(Math.sin(worldTime * 8.5)) * 5.5 : 0;
    this.charSprite.y = -hopOffset;

    // Overhead carried item sprite
    if (this.carryItem !== 'none' && this.carryTextures[this.carryItem]) {
      this.carriedSprite.visible = true;
      this.carriedSprite.texture = this.carryTextures[this.carryItem]!;
      this.carriedSprite.y = -24 - hopOffset + Math.sin(worldTime * 8) * 1.5;
    } else {
      this.carriedSprite.visible = false;
    }

    // Sprite frame + rich particle FX
    this.actionFxGfx.clear();
    const actionBeat = Math.floor(worldTime * 3.8) % 2;

    if (p === 'farm_hoe_plot1') {
      this.charSprite.texture = this.actionFrames.hoe[this.charDir][actionBeat];
      const d = this.charDir === 'left' ? -1 : 1;
      if (actionBeat === 1) {
        this.actionFxGfx.rect(d * 16, 4, 3, 3).fill(0x8c5c3a);
        this.actionFxGfx.rect(d * 22, 1, 3, 3).fill(0xb88456);
        this.actionFxGfx.rect(d * 19, 6, 2, 2).fill(0x6d4229);
      }
    } else if (p === 'farm_seed_plot1') {
      this.charSprite.texture = this.charFrames[this.charDir][actionBeat];
      const d = this.charDir === 'left' ? -1 : 1;
      for (let s = 0; s < 4; s++) {
        const st = (worldTime * 2.6 + s * 0.25) % 1;
        const sx = d * (10 + s * 4 + st * 8);
        const sy = -6 + st * 18 - Math.sin(st * Math.PI) * 10;
        this.actionFxGfx.rect(sx, sy, 3, 3).fill({ color: 0xf7d66b, alpha: 1 - st * 0.5 });
      }
    } else if (p === 'farm_water_plot1' || p === 'farm_water_plot2') {
      this.charSprite.texture = this.actionFrames.water[this.charDir][actionBeat];
      const dirSign = this.charDir === 'left' ? -1 : 1;
      if (actionBeat === 1) {
        for (let d = 0; d < 4; d++) {
          const dropY = -2 + ((worldTime * 30 + d * 5) % 15);
          this.actionFxGfx
            .rect(dirSign * (16 + d * 4), dropY, 3, 4)
            .fill({ color: 0x6fd8f4, alpha: 0.88 });
        }
      }
    } else if (p === 'chop_tree1' || p === 'chop_tree2') {
      this.charSprite.texture = this.actionFrames.axe[this.charDir][actionBeat];
      if (actionBeat === 1) {
        this.actionFxGfx.rect(18, -8, 3, 3).fill(0xd4a373);
        this.actionFxGfx.rect(23, -12, 3, 2).fill(0x9b6b45);
        this.actionFxGfx.rect(15, -15, 3, 3).fill(0x8ee878); // little leaf knocked off tree!
      }
    } else if (p === 'feeding_animals') {
      this.charSprite.texture = this.charFrames.down[actionBeat];
      for (let g = 0; g < 5; g++) {
        const gt = (worldTime * 2.4 + g * 0.2) % 1;
        const gx = (g - 2) * 13 * gt;
        const gy = -8 + gt * 22 - Math.sin(gt * Math.PI) * 12;
        this.actionFxGfx.rect(gx, gy, 3, 3).fill({ color: 0xf5d061, alpha: 1 - gt * 0.55 });
      }
    } else {
      const dirFrames = this.charFrames[this.charDir];
      if (isWalking) {
        const f = Math.floor(worldTime * 7.2) % 2 === 0 ? 2 : 3;
        this.charSprite.texture = dirFrames[f];
      } else {
        const idleF = Math.floor(worldTime * 2.4) % 2;
        this.charSprite.texture = dirFrames[idleF];
      }
    }

    this.charRoot.x = this.charX;
    this.charRoot.y = this.charY;
    this.charRoot.zIndex = Math.round(this.charY);

    // Fishing rod + biting tug + leaping fish splash!
    this.rodGfx.clear();
    if (p === 'fish_wait' || p === 'fish_bite' || p === 'fish_reel') {
      const isBiting = p === 'fish_bite';
      const tug = isBiting ? Math.sin(worldTime * 24) * 4.0 : 0;
      const tipX = p === 'fish_reel' ? 32 : 40;
      const tipY = p === 'fish_reel' ? -28 : -20 + tug * 0.4;
      const bobX = 52;
      const bobY = 14 + Math.sin(worldTime * 3.8) * 2.5 + tug;

      this.rodGfx.moveTo(8, -6).lineTo(tipX, tipY).stroke({ width: 3, color: 0x6d4229 });
      this.rodGfx.moveTo(tipX, tipY).lineTo(bobX, bobY).stroke({ width: 1.4, color: 0xf0fbff });

      const rPulse = 5 + ((worldTime * (isBiting ? 22 : 12)) % 12);
      this.rodGfx
        .ellipse(bobX, bobY + 2, rPulse, rPulse * 0.5)
        .stroke({
          width: 1.5,
          color: 0xeefbff,
          alpha: Math.max(0, 1 - (rPulse - 5) / 12) * 0.78
        });

      if (p !== 'fish_reel') {
        this.rodGfx.circle(bobX, bobY, 3.5).fill(0xe8453c);
        this.rodGfx.circle(bobX, bobY - 1.5, 1.5).fill(0xffffff);
      }

      // Splash droplets when fish bites!
      if (isBiting) {
        for (let s = 0; s < 3; s++) {
          const sx = bobX + (s - 1) * 7;
          const sy = bobY - 4 - Math.abs(Math.sin(worldTime * 16 + s)) * 8;
          this.rodGfx.rect(sx, sy, 3, 3).fill(0xeefbff);
        }
      }

      // Leaping cute blue pixel fish arching out of water into hands!
      if (p === 'fish_reel') {
        const leapT = Math.min(1, this.actionTimer / 0.85);
        const fx = bobX - leapT * 38;
        const fy = bobY - Math.sin(leapT * Math.PI) * 38;
        this.rodGfx.ellipse(fx, fy, 6.5, 3.8).fill(0x5bc4fa);
        this.rodGfx.rect(fx + 5, fy - 2, 3, 4).fill(0x3a9ad9);
        this.rodGfx.rect(fx - 3, fy - 1, 1.5, 1.5).fill(0x18181b);
      }
    }

    // Draw cute floating pixel emote bubble above character!
    this.drawEmoteBubble(this.getEmoteForPhase(p), worldTime, hopOffset);
  }

  public destroy(): void {
    this.fishCarryTex?.destroy(true);
    this.fishCarryTex = null;
    this.eggCarryTex?.destroy(true);
    this.eggCarryTex = null;
  }

  private getEmoteForPhase(p: SimPhase): EmoteKind {
    switch (p) {
      case 'resting':
        return 'zzz';
      case 'farm_get_tools':
      case 'farm_harvest':
      case 'grab_feed':
      case 'store_crop':
      case 'store_egg':
      case 'store_fish':
      case 'store_wood':
        return 'sparkle';
      case 'farm_seed_plot1':
      case 'collect_eggs':
      case 'fish_prepare':
      case 'home_break':
        return 'note';
      case 'feeding_animals':
      case 'pet_animals':
      case 'fish_reel':
        return 'heart';
      case 'fish_wait':
        return 'dots';
      case 'fish_bite':
        return 'alert';
      case 'rest_forest':
        return 'sweat';
      default:
        return 'none';
    }
  }

  /** Renders a crisp Sprout-Lands-styled floating pixel speech bubble with animated icon */
  private drawEmoteBubble(kind: EmoteKind, worldTime: number, hopOffset: number): void {
    this.emoteGfx.clear();
    if (kind === 'none') return;

    const bx = 0;
    const by = (this.carriedSprite.visible ? -54 : -38) - hopOffset + Math.sin(worldTime * 4.5) * 2;

    // White pixel speech bubble with warm brown border
    this.emoteGfx.roundRect(bx - 11, by - 9, 22, 16, 4).fill(0xffffff);
    this.emoteGfx.roundRect(bx - 11, by - 9, 22, 16, 4).stroke({ width: 1.5, color: 0x6b4c3b });
    // Little pointer triangle at bottom
    this.emoteGfx.poly([bx - 3, by + 7, bx + 3, by + 7, bx, by + 11]).fill(0xffffff);
    this.emoteGfx.moveTo(bx - 3, by + 7).lineTo(bx, by + 11).lineTo(bx + 3, by + 7).stroke({ width: 1.2, color: 0x6b4c3b });

    if (kind === 'heart') {
      const pulse = 1 + Math.sin(worldTime * 9) * 0.12;
      const s = 2 * pulse;
      this.emoteGfx.rect(bx - 2 * s, by - 2.5, s * 1.6, s * 1.4).fill(0xff6b8b);
      this.emoteGfx.rect(bx + 0.4 * s, by - 2.5, s * 1.6, s * 1.4).fill(0xff6b8b);
      this.emoteGfx.rect(bx - 2.4 * s, by - 1, s * 4.8, s * 1.4).fill(0xff6b8b);
      this.emoteGfx.rect(bx - 1.4 * s, by + 1, s * 2.8, s * 1.1).fill(0xff6b8b);
      this.emoteGfx.rect(bx - 0.5 * s, by + 2.5, s, s * 0.9).fill(0xff6b8b);
    } else if (kind === 'alert') {
      // Bright red exclamation mark `!`
      this.emoteGfx.rect(bx - 1.5, by - 6, 3, 6.5).fill(0xef4444);
      this.emoteGfx.rect(bx - 1.5, by + 2, 3, 2.5).fill(0xef4444);
    } else if (kind === 'note') {
      // Cute musical note `♪`
      this.emoteGfx.rect(bx - 3, by + 1, 4, 3).fill(0x3b82f6);
      this.emoteGfx.rect(bx, by - 5, 2, 8).fill(0x3b82f6);
      this.emoteGfx.rect(bx + 2, by - 5, 3, 2).fill(0x3b82f6);
    } else if (kind === 'sparkle') {
      // Golden twinkling 4-point star `✨`
      const blink = Math.floor(worldTime * 6) % 2 === 0 ? 0xf59e0b : 0xfbbf24;
      this.emoteGfx.rect(bx - 1, by - 5, 2, 9).fill(blink);
      this.emoteGfx.rect(bx - 4.5, by - 1.5, 9, 2).fill(blink);
    } else if (kind === 'sweat') {
      // Cute blue sweat drop `💧`
      const dy = (worldTime * 8) % 3;
      this.emoteGfx.rect(bx - 1, by - 5 + dy, 2, 2).fill(0x38bdf8);
      this.emoteGfx.rect(bx - 2.5, by - 3 + dy, 5, 4).fill(0x38bdf8);
      this.emoteGfx.rect(bx - 1.5, by + 1 + dy, 3, 2).fill(0x38bdf8);
      this.emoteGfx.rect(bx - 1.5, by - 2 + dy, 1.5, 1.5).fill(0xffffff);
    } else if (kind === 'dots') {
      const active = Math.floor(worldTime * 3) % 3;
      for (let i = 0; i < 3; i++) {
        this.emoteGfx
          .rect(bx - 6 + i * 5, by - (i === active ? 2 : 1), 2.5, 2.5)
          .fill(i === active ? 0x52525b : 0xa1a1aa);
      }
    } else if (kind === 'zzz') {
      // Gentle Zzz dots when idling peacefully
      const off = Math.sin(worldTime * 2.5) * 1.5;
      this.emoteGfx.rect(bx - 5, by - 3 + off, 5, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx - 3, by - 1.5 + off, 2, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx - 5, by + off, 5, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx + 2, by - 5 - off, 4, 1.5).fill(0x94a3b8);
      this.emoteGfx.rect(bx + 2, by - 2.5 - off, 4, 1.5).fill(0x94a3b8);
    }
  }

  private enterPhase(next: SimPhase): void {
    this.simPhase = next;
    this.actionTimer = 0;
    this.routeQueue = [];

    const inFarm = this.charX < 19 * STEP && this.charY > 9.5 * STEP;
    const inPen = this.charX >= 19.5 * STEP && this.charX <= 29.5 * STEP && this.charY > 9.5 * STEP;
    const onPier = this.charX > 33 * STEP && this.charY > 15 * STEP;
    const inForest = this.charX > 35 * STEP && this.charY <= 15 * STEP;

    const stayingInFarm =
      next === 'to_farm_plot2' ||
      next === 'farm_hoe_plot1' ||
      next === 'farm_seed_plot1' ||
      next === 'farm_water_plot1' ||
      next === 'farm_water_plot2' ||
      next === 'farm_harvest';
    const stayingInPen =
      next === 'grab_feed' ||
      next === 'to_pen_feed' ||
      next === 'feeding_animals' ||
      next === 'to_coop_eggs' ||
      next === 'collect_eggs' ||
      next === 'to_pet_animals' ||
      next === 'pet_animals';
    const stayingOnPier =
      next === 'fish_prepare' || next === 'fish_wait' || next === 'fish_bite' || next === 'fish_reel';
    const stayingInForest =
      next === 'chop_tree1' ||
      next === 'rest_forest' ||
      next === 'to_forest_tree2' ||
      next === 'chop_tree2';

    // Step 1: Exit current enclosed zone cleanly through its open gate/road
    if (inFarm && !stayingInFarm) {
      this.routeQueue.push(WAYPOINTS.farmGateTop);
    } else if (inPen && !stayingInPen) {
      this.routeQueue.push(WAYPOINTS.penGateTop);
    } else if (onPier && !stayingOnPier) {
      this.routeQueue.push(WAYPOINTS.lakeCorner, WAYPOINTS.roadCross);
    } else if (inForest && !stayingInForest) {
      this.routeQueue.push(WAYPOINTS.forestRoadEnd);
    }

    // Step 2: Route cleanly along dirt roads to the target destination
    switch (next) {
      case 'to_home_tools':
      case 'deliver_crop':
      case 'deliver_egg':
      case 'deliver_fish':
      case 'deliver_wood':
        this.routeQueue.push(WAYPOINTS.homeChest);
        break;
      case 'to_farm_plot1':
        this.routeQueue.push(WAYPOINTS.farmGateTop, WAYPOINTS.farmPlot1);
        break;
      case 'to_farm_plot2':
        this.routeQueue.push(WAYPOINTS.farmPlot2);
        break;
      case 'to_pen_chest':
        this.routeQueue.push(WAYPOINTS.penGateTop, WAYPOINTS.penFeedChest);
        break;
      case 'to_pen_feed':
        this.routeQueue.push(WAYPOINTS.penCenter);
        break;
      case 'to_coop_eggs':
        this.routeQueue.push(WAYPOINTS.penCoop);
        break;
      case 'to_pet_animals':
        this.routeQueue.push(this.callbacks.onPreparePetTarget());
        break;
      case 'to_pier':
        this.routeQueue.push(WAYPOINTS.roadCross, WAYPOINTS.lakeCorner, WAYPOINTS.lakePier);
        break;
      case 'to_forest_tree1':
        this.routeQueue.push(WAYPOINTS.roadCross, WAYPOINTS.forestRoadEnd, WAYPOINTS.forestTree1);
        break;
      case 'to_forest_tree2':
        this.routeQueue.push(WAYPOINTS.forestTree2);
        break;
      case 'resting':
      case 'to_home_break':
        this.routeQueue.push(WAYPOINTS.homePorch);
        break;
      default:
        break;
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

  private followRoute(speed: number, dt: number): boolean {
    if (this.routeQueue.length === 0) return false;
    const next = this.routeQueue[0];
    const moving = this.moveTowards(next.x, next.y, speed, dt);
    if (!moving) {
      this.routeQueue.shift();
      return this.routeQueue.length > 0;
    }
    return true;
  }

  private advanceCycle(): void {
    if (this.mode !== 'working') {
      this.carryItem = 'none';
      this.enterPhase('resting');
      return;
    }
    this.simIdx = (this.simIdx + 1) % SIM_CYCLE.length;
    this.enterPhase(SIM_CYCLE[this.simIdx]);
  }
}
