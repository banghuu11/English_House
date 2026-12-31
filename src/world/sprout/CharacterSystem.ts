import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { CharacterActivity, LootType, WeatherType, WorldMode } from '../types';
import {
  createPixelBaitTexture,
  createPixelBreadTexture,
  createPixelEggTexture,
  createPixelFishTexture,
  createPixelFruitBasketTexture,
  createPixelJamJarTexture,
  createPixelMealTexture,
  createPixelMilkTexture,
  createPixelTorchTexture,
  createPixelWaterBucketTexture,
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
import type { CampfireState, CropStage, PlotIndex } from './HomesteadBuilder';
import type { PantryView } from './StationsBuilder';
import type { Pathfinder } from './Pathfinder';

export type ActionSfx =
  | 'step'
  | 'chop'
  | 'hoe'
  | 'water'
  | 'pluck'
  | 'heart'
  | 'fire'
  | 'bite'
  | 'catch'
  | 'cow'
  | 'chicken';

export interface CharacterCallbacks {
  onLootPopup: (type: LootType, x: number, y: number) => void;
  onAddInventory: (type: LootType, amount: number) => void;
  onSummonAnimals: () => void;
  onAnimalHeart: (index?: number) => void;
  onCollectCoopEgg: () => void;
  onPreparePetTarget: () => Point;
  onGetPlotStage: (plotIndex: PlotIndex) => CropStage;
  onSetPlotStage: (plotIndex: PlotIndex, stage: CropStage) => void;
  onSetPlotWet: (plotIndex: PlotIndex, wet: boolean) => void;
  onStartPlotGrowth: (plotIndex: PlotIndex) => void;
  onShakeTree: (treeIdx: 1 | 2, shakePx: number) => void;
  onShakeOrchardTree: (treeIdx: 1 | 2, shakePx: number) => void;
  onFishingBobber: (x: number, y: number, reeling: boolean) => void;
  onClearFishingBobber: () => void;
  onSetCampfireState: (state: CampfireState) => void;
  onSfx?: (sfx: ActionSfx) => void;
  onGetWeather: () => WeatherType;
  onPantryChanged: (view: PantryView) => void;
  onIsWolfThreatActive: () => boolean;
  onScareWolf: () => void;
}

type EmoteKind = 'none' | 'heart' | 'note' | 'alert' | 'sparkle' | 'sweat' | 'dots' | 'zzz';

/**
 * Manages the Main Character with a fully interconnected Farm-to-Table Life Cycle:
 * 1. Chop Wood -> Light Outdoor Campfire
 * 2. Grow & Harvest Wheat -> Refill Livestock Feed Chest
 * 3. Feed Cows & Chickens -> Collect Eggs & Milk -> Deliver to Kitchen
 * 4. Catch Lake Fish -> Cook Hot Farm Stew on Lit Campfire
 * 5. Carry Hot Meal to House Porch -> Enjoy Meal & Celebrate!
 */
export class CharacterSystem {
  private callbacks: CharacterCallbacks;
  private mode: WorldMode = 'idle';
  private simPhase: SimPhase = 'resting';
  private phaseQueue: SimPhase[] = []; // Dynamically planned micro-task queue (NO fixed sequential script!)
  private activePlantPlot: PlotIndex = 1;
  private activeHarvestPlot: PlotIndex = 2;
  private activeBottomPlot: PlotIndex = 3;
  private actionTimer = 0;

  private energy = 100;
  private fireTimer = 0;
  private noFireWeather = false;
  private pantryNotifyTimer = 0;
  private fishWaitDuration = 3.0;
  private pathfinder: Pathfinder | null = null;

  /** Live interconnected village pantry — every job checks what is missing and produces inputs for other jobs! */
  private pantry = {
    wood: 0,
    fireLit: false,
    water: 0,
    wheat: 0,
    penFeed: 0,
    animalsFed: false,
    egg: 0,
    milk: 0,
    berry: 0,
    jam: 0,
    bait: 0,
    fish: 0,
    bread: 0,
    troughWater: false
  };
  private carryItem: CarryItem = 'none';

  private charRoot = new Container();
  private charSprite!: Sprite;
  private carriedSprite!: Sprite;
  private leapingFishSprite!: Sprite;
  private dipBucketSprite!: Sprite;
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
  private milkCarryTex: Texture | null = null;
  private mealCarryTex: Texture | null = null;
  private fruitBasketTex: Texture | null = null;
  private waterBucketTex: Texture | null = null;
  private jamJarTex: Texture | null = null;
  private baitBoxTex: Texture | null = null;
  private breadTex: Texture | null = null;
  private torchTex: Texture | null = null;

  private charX: number = WAYPOINTS.homePorch.x;
  private charY: number = WAYPOINTS.homePorch.y;
  private charDir: CharDir = 'down';
  private routeQueue: Point[] = [];
  private lastActionBeat = -1;
  private stepSfxTimer = 0;

  constructor(callbacks: CharacterCallbacks) {
    this.callbacks = callbacks;
  }

  public build(sheets: SproutSheets, depthLayer: Container): void {
    const { charSheet, charActionSheet, plantsSheet, toolsSheet } = sheets;

    this.fishCarryTex = createPixelFishTexture();
    this.eggCarryTex = createPixelEggTexture();
    this.milkCarryTex = createPixelMilkTexture();
    this.mealCarryTex = createPixelMealTexture();
    this.fruitBasketTex = createPixelFruitBasketTexture();
    this.waterBucketTex = createPixelWaterBucketTexture();
    this.jamJarTex = createPixelJamJarTexture();
    this.baitBoxTex = createPixelBaitTexture();
    this.breadTex = createPixelBreadTexture();
    this.torchTex = createPixelTorchTexture();

    this.carryTextures = {
      seed: sliceTex(plantsSheet, 0, 0, 16, 16),
      water_bucket: this.waterBucketTex,
      crop: sliceTex(plantsSheet, 80, 0, 16, 16),
      feed: sliceTex(plantsSheet, 0, 0, 16, 16),
      egg: this.eggCarryTex,
      milk: this.milkCarryTex,
      berry: this.fruitBasketTex,
      jam: this.jamJarTex,
      bait: this.baitBoxTex,
      wood: sliceTex(toolsSheet, 32, 16, 16, 16),
      fish: this.fishCarryTex,
      meal: this.mealCarryTex,
      bread: this.breadTex,
      torch: this.torchTex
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

    this.leapingFishSprite = new Sprite(this.fishCarryTex);
    this.leapingFishSprite.anchor.set(0.5, 0.5);
    this.leapingFishSprite.scale.set(SCALE * 1.15);
    this.leapingFishSprite.visible = false;

    this.dipBucketSprite = new Sprite(this.waterBucketTex);
    this.dipBucketSprite.anchor.set(0.5, 0.5);
    this.dipBucketSprite.scale.set(SCALE * 0.9);
    this.dipBucketSprite.visible = false;

    this.charRoot.addChild(
      this.charSprite,
      this.carriedSprite,
      this.rodGfx,
      this.leapingFishSprite,
      this.dipBucketSprite,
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
      this.phaseQueue = [];
      this.planAndStartNextTask();
    } else {
      this.carryItem = 'none';
      this.phaseQueue = [];
      this.callbacks.onClearFishingBobber();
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
      this.simPhase === 'store_egg_kitchen' ||
      this.simPhase === 'store_milk_kitchen' ||
      this.simPhase === 'store_jam_chest' ||
      this.simPhase === 'store_bread'
      ||
      this.simPhase === 'store_fish_chest' ||
      this.simPhase === 'store_berry_basket'
    );
  }

  public wantsFeedChestOpen(): boolean {
    return this.simPhase === 'refill_feed_chest';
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
      case 'eating_meal':
        return 'resting';
      default:
        return 'returning';
    }
  }

  public update(dt: number, worldTime: number): void {
    this.tickWorld(dt);
    let isWalking = false;
    const p = this.simPhase;

    const isTraveling =
      p === 'resting' ||
      p === 'to_forest_tree1' ||
      p === 'to_forest_tree2' ||
      p === 'deliver_wood_fire' ||
      p === 'to_pier_water' ||
      p === 'to_home_tools' ||
      p === 'to_farm_plot1' ||
      p === 'to_farm_plot2' ||
      p === 'deliver_wheat_to_pen' ||
      p === 'to_pen_feed' ||
      p === 'to_coop_eggs' ||
      p === 'deliver_egg_kitchen' ||
      p === 'to_milk_cow' ||
      p === 'deliver_milk_kitchen' ||
      p === 'to_orchard_tree1' ||
      p === 'to_orchard_tree2' ||
      p === 'to_farm_bottom' ||
      p === 'deliver_fruit_campfire' ||
      p === 'deliver_jam_chest' ||
      p === 'to_dig_bait' ||
      p === 'to_pier' ||
      p === 'deliver_fish_campfire' ||
      p === 'carry_meal_porch' ||
      p === 'to_home_shelter' ||
      p === 'to_trough' ||
      p === 'deliver_wheat_campfire' ||
      p === 'to_light_torch' ||
      p === 'to_chase_wolf';

    if (isTraveling) {
      const base =
        p === 'to_light_torch' || p === 'to_chase_wolf'
          ? 148
          : p === 'resting' || p === 'carry_meal_porch'
            ? 90
            : 118;
      const wNow = this.callbacks.onGetWeather();
      const muddy = wNow === 'day_rain' || wNow === 'day_storm' || wNow === 'night_storm' ? 0.9 : 1;
      const heavy =
        this.carryItem === 'wood' || this.carryItem === 'water_bucket' || this.carryItem === 'feed' ? 0.92 : 1;
      const tired = 0.85 + 0.15 * (this.energy / 100);
      const speed = base * muddy * heavy * tired;
      isWalking = this.followRoute(speed, dt);
      if (!isWalking) {
        if (p === 'resting') {
          this.charDir = 'down';
        } else {
          this.advanceCycle();
        }
      }
    } else {
      this.actionTimer += dt * (0.78 + 0.22 * (this.energy / 100)); // tired workers act slower

      // === STAGE 1: WOOD -> LIGHT CAMPFIRE ===
      if (p === 'chop_tree1') {
        this.charDir = 'right';
        const hitShake = Math.floor(worldTime * 3.8) % 2 === 1 ? Math.sin(worldTime * 42) * 3.2 : 0;
        this.callbacks.onShakeTree(1, hitShake);
        if (this.actionTimer >= 2.6) {
          this.callbacks.onShakeTree(1, 0);
          this.advanceCycle();
        }
      } else if (p === 'rest_forest') {
        this.charDir = 'down';
        if (this.actionTimer >= 1.6) this.advanceCycle();
      } else if (p === 'chop_tree2') {
        this.charDir = 'right';
        const hitShake = Math.floor(worldTime * 3.8) % 2 === 1 ? Math.sin(worldTime * 42) * 3.2 : 0;
        this.callbacks.onShakeTree(2, hitShake);
        if (this.actionTimer >= 2.6) {
          this.callbacks.onShakeTree(2, 0);
          this.carryItem = 'wood';
          this.pantry.wood = Math.min(6, this.pantry.wood + 2);
          this.callbacks.onLootPopup('wood', this.charX + 12, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'light_campfire') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.8) {
          this.carryItem = 'none';
          this.pantry.wood = Math.max(0, this.pantry.wood - 1);
          this.pantry.fireLit = true;
          this.fireTimer = 85;
          this.callbacks.onSetCampfireState('lit');
          this.callbacks.onAddInventory('wood', 1);
          this.advanceCycle();
        }
      }
      // === STAGE 2: FETCH LAKE WATER -> ROTATING 4-PLOT CROP CARE -> REFILL PEN FEED ===
      else if (p === 'fetch_lake_water') {
        this.charDir = 'right';
        if (this.actionTimer >= 2.0) {
          this.carryItem = 'water_bucket';
          this.pantry.water = Math.min(4, this.pantry.water + 2); // 1 bucket waters 2 plots!
          this.advanceCycle();
        }
      } else if (p === 'farm_get_tools') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'seed';
          this.advanceCycle();
        }
      } else if (p === 'farm_hoe_plot1') {
        const plantPlot = this.activePlantPlot;
        this.charDir = this.getPlotFacing(plantPlot);
        if (this.actionTimer >= 2.4) {
          this.callbacks.onSetPlotStage(plantPlot, 'empty');
          this.callbacks.onSetPlotWet(plantPlot, false);
          this.advanceCycle();
        }
      } else if (p === 'farm_seed_plot1') {
        const plantPlot = this.activePlantPlot;
        this.charDir = this.getPlotFacing(plantPlot);
        if (this.actionTimer >= 2.0) {
          this.carryItem = 'none';
          this.callbacks.onSetPlotStage(plantPlot, 'sprout');
          this.advanceCycle();
        }
      } else if (p === 'farm_water_plot1') {
        const plantPlot = this.activePlantPlot;
        this.charDir = this.getPlotFacing(plantPlot);
        if (this.actionTimer < dt * 1.5) {
          this.pantry.water = Math.max(0, this.pantry.water - 1);
          this.callbacks.onSetPlotWet(plantPlot, true);
          this.callbacks.onStartPlotGrowth(plantPlot);
        }
        if (this.actionTimer >= 2.4) {
          this.advanceCycle();
        }
      } else if (p === 'farm_water_plot2') {
        const harvestPlot = this.activeHarvestPlot;
        this.charDir = this.getPlotFacing(harvestPlot);
        if (this.actionTimer < dt * 1.5) {
          this.pantry.water = Math.max(0, this.pantry.water - 1);
          this.callbacks.onSetPlotWet(harvestPlot, true);
          this.callbacks.onStartPlotGrowth(harvestPlot);
        }
        if (this.actionTimer >= 2.4) {
          this.advanceCycle();
        }
      } else if (p === 'farm_harvest') {
        const harvestPlot = this.activeHarvestPlot;
        this.charDir = this.getPlotFacing(harvestPlot);
        if (this.actionTimer >= 1.6) {
          this.carryItem = 'crop';
          this.pantry.wheat += 1;
          this.callbacks.onSetPlotStage(harvestPlot, 'empty');
          this.callbacks.onSetPlotWet(harvestPlot, false);
          this.callbacks.onLootPopup('fruit', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'refill_feed_chest') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.6) {
          this.pantry.wheat = Math.max(0, this.pantry.wheat - 1);
          this.pantry.penFeed += 1;
          this.carryItem = 'feed';
          this.callbacks.onAddInventory('fruit', 1);
          this.advanceCycle();
        }
      }
      // === STAGE 3: FEED ANIMALS -> EGGS & MILK -> KITCHEN ===
      else if (p === 'feeding_animals') {
        this.charDir = 'down';
        if (this.actionTimer < dt * 1.5) {
          this.pantry.penFeed = Math.max(0, this.pantry.penFeed - 1);
          this.callbacks.onSummonAnimals();
        }
        if (Math.floor(this.actionTimer * 1.8) > Math.floor((this.actionTimer - dt) * 1.8)) {
          this.callbacks.onAnimalHeart(Math.floor(this.actionTimer * 2));
        }
        if (this.actionTimer >= 3.4) {
          this.carryItem = 'none';
          this.pantry.animalsFed = true;
          this.advanceCycle();
        }
      } else if (p === 'collect_eggs') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.8) {
          this.carryItem = 'egg';
          this.callbacks.onCollectCoopEgg();
          this.callbacks.onLootPopup('herb', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'store_egg_kitchen') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'none';
          this.pantry.egg += 1;
          this.callbacks.onAddInventory('herb', 1);
          this.advanceCycle();
        }
      } else if (p === 'milk_cow') {
        this.charDir = 'right';
        if (Math.floor(this.actionTimer * 2.2) > Math.floor((this.actionTimer - dt) * 2.2)) {
          this.callbacks.onAnimalHeart();
        }
        if (this.actionTimer >= 2.4) {
          this.carryItem = 'milk';
          this.callbacks.onLootPopup('herb', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'store_milk_kitchen') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'none';
          this.pantry.milk += 1;
          this.advanceCycle();
        }
      }
      // === STAGE 4: WILD FRUIT ORCHARD / BOTTOM BERRY PLOTS -> COOK BERRY JAM ===
      else if (p === 'pick_wild_fruit1') {
        this.charDir = 'left';
        const shake = Math.sin(worldTime * 32) * 2.8;
        this.callbacks.onShakeOrchardTree(1, shake);
        if (this.actionTimer >= 2.4) {
          this.callbacks.onShakeOrchardTree(1, 0);
          this.advanceCycle();
        }
      } else if (p === 'pick_wild_fruit2') {
        this.charDir = 'left';
        const shake = Math.sin(worldTime * 32) * 2.8;
        this.callbacks.onShakeOrchardTree(2, shake);
        if (this.actionTimer >= 2.4) {
          this.callbacks.onShakeOrchardTree(2, 0);
          this.carryItem = 'berry';
          this.pantry.berry += 1;
          this.callbacks.onLootPopup('fruit', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'farm_harvest_bottom') {
        const bottomPlot = this.activeBottomPlot;
        this.charDir = this.getPlotFacing(bottomPlot);
        if (this.actionTimer >= 1.8) {
          this.carryItem = 'berry';
          this.pantry.berry += 1;
          this.callbacks.onSetPlotStage(bottomPlot, 'empty');
          this.callbacks.onSetPlotWet(bottomPlot, false);
          this.callbacks.onLootPopup('fruit', this.charX, this.charY - 46);
          this.advanceCycle();
        }
      } else if (p === 'farm_replant_bottom') {
        const bottomPlot = this.activeBottomPlot;
        this.charDir = this.getPlotFacing(bottomPlot);
        if (this.actionTimer >= 2.2) {
          this.pantry.water = Math.max(0, this.pantry.water - 1);
          this.callbacks.onSetPlotStage(bottomPlot, 'sprout');
          this.callbacks.onSetPlotWet(bottomPlot, true);
          this.callbacks.onStartPlotGrowth(bottomPlot);
          this.advanceCycle();
        }
      } else if (p === 'cook_berry_jam') {
        this.charDir = 'up';
        if (this.actionTimer < dt * 1.5 && !this.ensureFire()) {
          this.phaseQueue = [];
          this.advanceCycle();
          return;
        }
        if (this.actionTimer < dt * 1.5) {
          this.carryItem = 'none';
          this.pantry.berry = Math.max(0, this.pantry.berry - 1);
          this.callbacks.onSetCampfireState('cooking');
        }
        if (this.actionTimer >= 3.2) {
          this.carryItem = 'jam';
          this.callbacks.onSetCampfireState('lit');
          this.advanceCycle();
        }
      } else if (p === 'store_jam_chest') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.4) {
          this.carryItem = 'none';
          this.pantry.jam += 1;
          this.callbacks.onAddInventory('fruit', 1);
          this.advanceCycle();
        }
      }
      // === STAGE 5: DIG BAIT -> CATCH FISH -> COOK STEW ON LIT CAMPFIRE ===
      else if (p === 'dig_fishing_bait') {
        this.charDir = 'left';
        if (this.actionTimer >= 2.2) {
          this.carryItem = 'bait';
          this.pantry.bait += 1;
          this.advanceCycle();
        }
      } else if (p === 'fish_prepare') {
        this.charDir = 'right';
        if (this.actionTimer >= 1.4) {
          this.carryItem = 'none';
          this.pantry.bait = Math.max(0, this.pantry.bait - 1);
          this.advanceCycle();
        }
      } else if (p === 'fish_wait') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, false);
        if (this.actionTimer >= this.fishWaitDuration) this.advanceCycle();
      } else if (p === 'fish_bite') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, false);
        if (this.actionTimer >= 1.2) this.advanceCycle();
      } else if (p === 'fish_reel') {
        this.charDir = 'right';
        this.callbacks.onFishingBobber(this.charX + 52, this.charY + 14, true);
        if (this.actionTimer >= 1.5) {
          this.carryItem = 'fish';
          this.pantry.fish += 1;
          this.callbacks.onClearFishingBobber();
          this.callbacks.onLootPopup('fish', this.charX + 22, this.charY - 44);
          this.advanceCycle();
        }
      } else if (p === 'cooking_stew') {
        this.charDir = 'up';
        if (this.actionTimer < dt * 1.5 && !this.ensureFire()) {
          this.phaseQueue = [];
          this.advanceCycle();
          return;
        }
        if (this.actionTimer < dt * 1.5) {
          this.carryItem = 'none';
          this.pantry.fish = Math.max(0, this.pantry.fish - 1);
          this.pantry.egg = Math.max(0, this.pantry.egg - 1);
          this.pantry.milk = Math.max(0, this.pantry.milk - 1);
          this.pantry.jam = Math.max(0, this.pantry.jam - 1);
          this.pantry.animalsFed = false; // Animals get hungry again after a full feast!
          this.pantry.troughWater = false;
          this.fireTimer = Math.max(this.fireTimer, 25);
          this.callbacks.onSetCampfireState('cooking');
        }
        if (this.actionTimer >= 4.0) {
          this.carryItem = 'meal';
          this.callbacks.onAddInventory('fish', 1);
          this.callbacks.onSetCampfireState('lit');
          this.advanceCycle();
        }
      }
      // === REACTIVE NEEDS: WEATHER SHELTER, ENERGY, ANIMAL WATER, BREAD, WOODPILE ===
      else if (p === 'store_fish_chest') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'none';
          this.callbacks.onAddInventory('fish', 1);
          this.advanceCycle();
        }
      } else if (p === 'store_berry_basket') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'none';
          this.advanceCycle();
        }
      } else if (p === 'light_torch') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.1) {
          this.pantry.wood = Math.max(0, this.pantry.wood - 1);
          this.carryItem = 'torch';
          this.advanceCycle();
        }
      } else if (p === 'scare_wolf') {
        this.charDir = 'right';
        if (this.actionTimer >= 0.45 && this.callbacks.onIsWolfThreatActive()) {
          this.callbacks.onScareWolf();
        }
        if (this.actionTimer >= 2.2) {
          this.carryItem = 'none';
          this.callbacks.onSfx?.('heart');
          this.advanceCycle();
        }
      } else if (p === 'shelter_wait') {
        this.charDir = 'down';
        if (this.actionTimer >= 5) this.advanceCycle();
      } else if (p === 'sleep_night') {
        this.charDir = 'down';
        if (this.actionTimer >= 7) this.advanceCycle();
      } else if (p === 'rest_bench') {
        this.charDir = 'down';
        if (this.actionTimer >= 4.5) this.advanceCycle();
      } else if (p === 'eat_snack') {
        this.charDir = 'down';
        if (this.actionTimer < dt * 1.5) {
          if (this.pantry.bread > 0) {
            this.pantry.bread -= 1;
            this.carryItem = 'bread';
          } else if (this.pantry.berry > 0) {
            this.pantry.berry -= 1;
            this.carryItem = 'berry';
          }
        }
        if (this.actionTimer >= 2.4) {
          this.carryItem = 'none';
          this.energy = Math.min(100, this.energy + 45);
          this.advanceCycle();
        }
      } else if (p === 'fill_trough') {
        this.charDir = 'right';
        if (this.actionTimer < dt * 1.5) {
          this.pantry.water = Math.max(0, this.pantry.water - 1);
        }
        if (this.actionTimer >= 2.2) {
          this.carryItem = 'none';
          this.pantry.troughWater = true;
          this.advanceCycle();
        }
      } else if (p === 'bake_bread') {
        this.charDir = 'up';
        if (this.actionTimer < dt * 1.5 && !this.ensureFire()) {
          this.phaseQueue = [];
          this.advanceCycle();
          return;
        }
        if (this.actionTimer < dt * 1.5) {
          this.carryItem = 'none';
          this.pantry.wheat = Math.max(0, this.pantry.wheat - 1);
          this.pantry.egg = Math.max(0, this.pantry.egg - 1);
          this.fireTimer = Math.max(this.fireTimer, 20);
          this.callbacks.onSetCampfireState('cooking');
        }
        if (this.actionTimer >= 3.4) {
          this.carryItem = 'bread';
          this.callbacks.onSetCampfireState('lit');
          this.advanceCycle();
        }
      } else if (p === 'store_bread') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.3) {
          this.carryItem = 'none';
          this.pantry.bread += 1;
          this.callbacks.onAddInventory('fruit', 1);
          this.advanceCycle();
        }
      } else if (p === 'stack_wood') {
        this.charDir = 'up';
        if (this.actionTimer >= 1.4) {
          this.carryItem = 'none';
          this.callbacks.onAddInventory('wood', 1);
          this.advanceCycle();
        }
      }
      // === STAGE 6: ENJOY HOT MEAL & TIDY HOUSE PORCH ===
      else if (p === 'eating_meal') {
        this.charDir = 'down';
        if (this.actionTimer >= 3.2) {
          this.carryItem = 'none';
          this.energy = 100;
          this.advanceCycle();
        }
      } else if (p === 'tidy_porch') {
        this.charDir = Math.floor(this.actionTimer * 2) % 2 === 0 ? 'left' : 'right';
        if (this.actionTimer >= 2.4) {
          this.advanceCycle();
        }
      }
    }

    // If a wolf appears while sleeping/resting at night, wake up immediately to grab the torch!
    if (
      this.mode === 'working' &&
      (p === 'sleep_night' || p === 'rest_bench' || p === 'shelter_wait') &&
      this.callbacks.onIsWolfThreatActive()
    ) {
      this.carryItem = 'none';
      this.enqueueTask(['to_light_torch', 'light_torch', 'to_chase_wolf', 'scare_wolf']);
    }

    // Cute excited hop-bounce on joyful phases
    const isHopping =
      p === 'light_campfire' ||
      p === 'farm_harvest' ||
      p === 'farm_harvest_bottom' ||
      p === 'collect_eggs' ||
      p === 'milk_cow' ||
      p === 'pick_wild_fruit1' ||
      p === 'pick_wild_fruit2' ||
      p === 'cook_berry_jam' ||
      p === 'fish_bite' ||
      p === 'fish_reel' ||
      p === 'cooking_stew' ||
      p === 'eating_meal' ||
      p === 'tidy_porch';
    const hopOffset = isHopping ? Math.abs(Math.sin(worldTime * 8.5)) * 5.0 : 0;
    this.charSprite.y = -hopOffset;

    // Overhead carried item sprite
    if (this.carryItem !== 'none' && this.carryTextures[this.carryItem]) {
      this.carriedSprite.visible = true;
      this.carriedSprite.texture = this.carryTextures[this.carryItem]!;
      this.carriedSprite.y = -24 - hopOffset + Math.sin(worldTime * 8) * 1.5;
    } else {
      this.carriedSprite.visible = false;
    }

    // Sprite frame + particle FX + synchronized cozy SFX
    this.actionFxGfx.clear();
    this.dipBucketSprite.visible = false;
    const actionBeat = Math.floor(worldTime * 3.8) % 2;
    const isNewBeat = actionBeat === 1 && this.lastActionBeat !== 1;
    this.lastActionBeat = actionBeat;

    if (isWalking) {
      this.stepSfxTimer -= dt;
      if (this.stepSfxTimer <= 0) {
        this.stepSfxTimer = 0.32;
        this.callbacks.onSfx?.('step');
      }
    }

    // Blazing Torch Firelight Aura & Sparks whenever carrying the torch or scaring the wolf!
    if (this.carryItem === 'torch' || p === 'scare_wolf') {
      const flick = Math.sin(worldTime * 22) * 3.5;
      this.actionFxGfx
        .circle(0, -16, 46 + flick)
        .fill({ color: 0xff922b, alpha: 0.20 });
      this.actionFxGfx
        .circle(0, -18, 22 + flick * 0.5)
        .fill({ color: 0xfde047, alpha: 0.24 });
      if (p === 'scare_wolf') {
        for (let s = 0; s < 5; s++) {
          const st = (worldTime * 3.2 + s * 0.2) % 1;
          const sx = 14 + st * 28;
          const sy = -18 + (s - 2) * 6 - Math.sin(st * Math.PI) * 10;
          this.actionFxGfx
            .rect(sx, sy, 3.5, 3.5)
            .fill({ color: s % 2 === 0 ? 0xf97316 : 0xfde047, alpha: 1 - st });
        }
      }
    }

    if (p === 'farm_hoe_plot1' || p === 'dig_fishing_bait') {
      this.charSprite.texture = this.actionFrames.hoe[this.charDir][actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('hoe');
      const d = this.charDir === 'left' ? -1 : 1;
      if (actionBeat === 1) {
        this.actionFxGfx.rect(d * 16, 4, 3, 3).fill(0x8c5c3a);
        this.actionFxGfx.rect(d * 22, 1, 3, 3).fill(0xb88456);
        this.actionFxGfx.rect(d * 19, 6, 2, 2).fill(0x6d4229);
      }
    } else if (p === 'fetch_lake_water') {
      // Lean forward at the pier edge dipping a wooden bucket on a rope into the lake (NOT watering the lake!)
      this.charSprite.texture = this.charFrames.right[actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('water');
      const dipT = Math.sin(Math.min(1, this.actionTimer / 2.0) * Math.PI); // 0 -> 1 (in water) -> 0 (lifted up)
      const bucketX = 24;
      const bucketY = -2 + dipT * 18;
      // Short rope from character's hand down to the dipping wooden bucket
      this.actionFxGfx.moveTo(8, -6).lineTo(bucketX, bucketY - 6).stroke({ width: 1.5, color: 0x8c5c3a });
      this.dipBucketSprite.visible = true;
      this.dipBucketSprite.x = bucketX;
      this.dipBucketSprite.y = bucketY;
      this.dipBucketSprite.rotation = Math.sin(worldTime * 8) * 0.14;
      // Expanding lake ripples & water splash while bucket dips into the water!
      const rPulse = 5 + ((worldTime * 16) % 13);
      this.actionFxGfx
        .ellipse(bucketX, 16, rPulse, rPulse * 0.45)
        .stroke({ width: 1.5, color: 0xe0f2fe, alpha: Math.max(0, 1 - (rPulse - 5) / 13) * 0.85 });
      if (dipT > 0.5) {
        this.actionFxGfx.rect(bucketX - 6, 10, 3, 3).fill(0x7dd3fc);
        this.actionFxGfx.rect(bucketX + 5, 11, 3, 3).fill(0xe0f2fe);
      }
    } else if (p === 'tidy_porch') {
      this.charSprite.texture = this.charFrames[this.charDir][actionBeat];
      for (let s = 0; s < 3; s++) {
        const st = (worldTime * 2.2 + s * 0.33) % 1;
        const sx = (s - 1) * 14;
        const sy = 6 - st * 14;
        this.actionFxGfx.rect(sx, sy, 3, 3).fill({ color: 0xfef08a, alpha: 1 - st });
      }
    } else if (p === 'farm_seed_plot1') {
      this.charSprite.texture = this.charFrames[this.charDir][actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('pluck');
      const d = this.charDir === 'left' ? -1 : 1;
      for (let s = 0; s < 4; s++) {
        const st = (worldTime * 2.6 + s * 0.25) % 1;
        const sx = d * (10 + s * 4 + st * 8);
        const sy = -6 + st * 18 - Math.sin(st * Math.PI) * 10;
        this.actionFxGfx.rect(sx, sy, 3, 3).fill({ color: 0xf7d66b, alpha: 1 - st * 0.5 });
      }
    } else if (p === 'farm_water_plot1' || p === 'farm_water_plot2' || p === 'farm_replant_bottom') {
      this.charSprite.texture = this.actionFrames.water[this.charDir][actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('water');
      const d = this.charDir === 'left' ? -1 : 1;
      if (actionBeat === 1) {
        for (let i = 0; i < 4; i++) {
          const dropY = -2 + ((worldTime * 30 + i * 5) % 15);
          this.actionFxGfx.rect(d * (16 + i * 4), dropY, 3, 4).fill({ color: 0x6fd8f4, alpha: 0.88 });
        }
      }
    } else if (p === 'chop_tree1' || p === 'chop_tree2') {
      this.charSprite.texture = this.actionFrames.axe[this.charDir][actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('chop');
      if (actionBeat === 1) {
        this.actionFxGfx.rect(18, -8, 3, 3).fill(0xd4a373);
        this.actionFxGfx.rect(23, -12, 3, 2).fill(0x9b6b45);
        this.actionFxGfx.rect(15, -15, 3, 3).fill(0x8ee878);
      }
    } else if (p === 'pick_wild_fruit1' || p === 'pick_wild_fruit2') {
      this.charSprite.texture = this.charFrames.left[actionBeat];
      if (isNewBeat) this.callbacks.onSfx?.('pluck');
      // Cute red & pink wild forest berries dropping from the shaken tree!
      for (let b = 0; b < 4; b++) {
        const bt = (worldTime * 2.2 + b * 0.25) % 1;
        const bx = -24 + (b - 1.5) * 7;
        const by = -28 + bt * 30;
        this.actionFxGfx
          .circle(bx, by, 2.5)
          .fill({ color: b % 2 === 0 ? 0xf43f5e : 0xec4899, alpha: 1 - bt * 0.4 });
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

    // Fishing rod: curved bend on bite + snappy yank back + real pixel fish leaping onto the pier!
    this.rodGfx.clear();
    this.leapingFishSprite.visible = false;
    if (p === 'fish_wait' || p === 'fish_bite' || p === 'fish_reel') {
      const isBiting = p === 'fish_bite';
      const isReeling = p === 'fish_reel';
      const tug = isBiting ? Math.sin(worldTime * 26) * 4.5 : 0;
      const bobX = 54;
      const bobY = 14 + Math.sin(worldTime * 3.8) * 2.2 + tug;

      if (isReeling) {
        // Snappy backward yank of the fishing rod as the fish flies onto the pier!
        const reelT = Math.min(1, this.actionTimer / 1.15);
        const yankEase = Math.sin(Math.min(1, reelT * 1.4) * Math.PI * 0.5);
        const tipX = 36 - yankEase * 28;
        const tipY = -20 - yankEase * 18;
        this.rodGfx.moveTo(6, -6).lineTo(tipX, tipY).stroke({ width: 3.2, color: 0x6d4229 });

        // High parabolic arc of the REAL crisp pixel fish sprite flying from lake into hands!
        const fx = bobX + (4 - bobX) * reelT;
        const fy = bobY + (-18 - bobY) * reelT - Math.sin(reelT * Math.PI) * 52;
        this.leapingFishSprite.visible = reelT < 0.96;
        this.leapingFishSprite.x = fx;
        this.leapingFishSprite.y = fy;
        // Fish pitches nose-up on launch and nose-down as it lands on the pier!
        this.leapingFishSprite.rotation = -0.9 + reelT * 2.2;

        // Taut fishing line connecting pulled rod tip to the leaping fish
        if (reelT < 0.92) {
          this.rodGfx.moveTo(tipX, tipY).lineTo(fx, fy).stroke({ width: 1.4, color: 0xf0fbff });
        }

        // Big splash ring & droplets bursting at launch point in the lake!
        if (reelT < 0.65) {
          const st = reelT / 0.65;
          const sr = 6 + st * 20;
          this.rodGfx
            .ellipse(bobX, bobY + 2, sr, sr * 0.45)
            .stroke({ width: 2, color: 0xffffff, alpha: (1 - st) * 0.85 });
          for (let d = 0; d < 5; d++) {
            const dx = bobX + (d - 2) * (6 + st * 10);
            const dy = bobY - Math.sin(st * Math.PI) * (14 + (d % 2) * 8);
            this.rodGfx.rect(dx, dy, 3, 3).fill({ color: 0xe0f2fe, alpha: 1 - st });
          }
        }
        // Trailing sparkling water drops behind the flying fish!
        for (let k = 1; k <= 3; k++) {
          const kt = Math.max(0, reelT - k * 0.08);
          const kx = bobX + (4 - bobX) * kt;
          const ky = bobY + (-18 - bobY) * kt - Math.sin(kt * Math.PI) * 52;
          this.rodGfx.rect(kx, ky, 2.5, 2.5).fill({ color: 0xbaf2ff, alpha: 0.7 - k * 0.18 });
        }
      } else {
        // Waiting or Biting: rod bends downward under fish pull!
        const midX = 24;
        const midY = isBiting ? -15 + tug * 0.5 : -14;
        const tipX = isBiting ? 44 : 40;
        const tipY = isBiting ? -10 + tug * 0.9 : -20;

        this.rodGfx
          .moveTo(8, -6)
          .quadraticCurveTo(midX, midY, tipX, tipY)
          .stroke({ width: 3, color: 0x6d4229 });
        this.rodGfx.moveTo(tipX, tipY).lineTo(bobX, bobY).stroke({ width: 1.4, color: 0xf0fbff });

        const rPulse = 5 + ((worldTime * (isBiting ? 24 : 12)) % 13);
        this.rodGfx
          .ellipse(bobX, bobY + 2, rPulse, rPulse * 0.5)
          .stroke({
            width: 1.6,
            color: 0xeefbff,
            alpha: Math.max(0, 1 - (rPulse - 5) / 13) * 0.8
          });

        this.rodGfx.circle(bobX, bobY, 3.6).fill(0xe8453c);
        this.rodGfx.circle(bobX, bobY - 1.5, 1.5).fill(0xffffff);

        if (isBiting) {
          for (let s = 0; s < 4; s++) {
            const sx = bobX + (s - 1.5) * 7;
            const sy = bobY - 4 - Math.abs(Math.sin(worldTime * 18 + s * 1.1)) * 11;
            this.rodGfx.rect(sx, sy, 3, 3).fill(0xeefbff);
          }
        }
      }
    }

    const baseEmote = this.getEmoteForPhase(p);
    const emote = baseEmote === 'none' && this.energy < 22 && this.mode === 'working' ? 'sweat' : baseEmote;
    this.drawEmoteBubble(emote, worldTime, hopOffset);
  }

  public destroy(): void {
    this.fishCarryTex?.destroy(true);
    this.fishCarryTex = null;
    this.eggCarryTex?.destroy(true);
    this.eggCarryTex = null;
    this.milkCarryTex?.destroy(true);
    this.milkCarryTex = null;
    this.mealCarryTex?.destroy(true);
    this.mealCarryTex = null;
    this.fruitBasketTex?.destroy(true);
    this.fruitBasketTex = null;
    this.waterBucketTex?.destroy(true);
    this.waterBucketTex = null;
    this.jamJarTex?.destroy(true);
    this.jamJarTex = null;
    this.baitBoxTex?.destroy(true);
    this.baitBoxTex = null;
    this.breadTex?.destroy(true);
    this.breadTex = null;
    this.torchTex?.destroy(true);
    this.torchTex = null;
  }

  private getEmoteForPhase(p: SimPhase): EmoteKind {
    switch (p) {
      case 'sleep_night':
      case 'rest_bench':
      case 'resting':
        return 'zzz';
      case 'shelter_wait':
        return 'dots';
      case 'eat_snack':
      case 'bake_bread':
        return 'note';
      case 'fill_trough':
      case 'store_bread':
      case 'store_fish_chest':
      case 'store_berry_basket':
      case 'stack_wood':
        return 'sparkle';
      case 'light_campfire':
      case 'farm_get_tools':
      case 'farm_harvest':
      case 'farm_harvest_bottom':
      case 'refill_feed_chest':
      case 'store_egg_kitchen':
      case 'store_milk_kitchen':
      case 'store_jam_chest':
      case 'pick_wild_fruit1':
      case 'tidy_porch':
        return 'sparkle';
      case 'farm_seed_plot1':
      case 'collect_eggs':
      case 'pick_wild_fruit2':
      case 'cook_berry_jam':
      case 'fish_prepare':
      case 'cooking_stew':
        return 'note';
      case 'feeding_animals':
      case 'milk_cow':
      case 'fish_reel':
      case 'eating_meal':
        return 'heart';
      case 'fish_wait':
        return 'dots';
      case 'fish_bite':
      case 'to_light_torch':
      case 'to_chase_wolf':
      case 'scare_wolf':
        return 'alert';
      case 'fetch_lake_water':
      case 'rest_forest':
        return 'sweat';
      default:
        return 'none';
    }
  }

  private drawEmoteBubble(kind: EmoteKind, worldTime: number, hopOffset: number): void {
    this.emoteGfx.clear();
    if (kind === 'none') return;

    const bx = 0;
    const by = (this.carriedSprite.visible ? -54 : -38) - hopOffset + Math.sin(worldTime * 4.5) * 2;

    this.emoteGfx.roundRect(bx - 11, by - 9, 22, 16, 4).fill(0xffffff);
    this.emoteGfx.roundRect(bx - 11, by - 9, 22, 16, 4).stroke({ width: 1.5, color: 0x6b4c3b });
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
      this.emoteGfx.rect(bx - 1.5, by - 6, 3, 6.5).fill(0xef4444);
      this.emoteGfx.rect(bx - 1.5, by + 2, 3, 2.5).fill(0xef4444);
    } else if (kind === 'note') {
      this.emoteGfx.rect(bx - 3, by + 1, 4, 3).fill(0x3b82f6);
      this.emoteGfx.rect(bx, by - 5, 2, 8).fill(0x3b82f6);
      this.emoteGfx.rect(bx + 2, by - 5, 3, 2).fill(0x3b82f6);
    } else if (kind === 'sparkle') {
      const blink = Math.floor(worldTime * 6) % 2 === 0 ? 0xf59e0b : 0xfbbf24;
      this.emoteGfx.rect(bx - 1, by - 5, 2, 9).fill(blink);
      this.emoteGfx.rect(bx - 4.5, by - 1.5, 9, 2).fill(blink);
    } else if (kind === 'sweat') {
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
      const off = Math.sin(worldTime * 2.5) * 1.5;
      this.emoteGfx.rect(bx - 5, by - 3 + off, 5, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx - 3, by - 1.5 + off, 2, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx - 5, by + off, 5, 1.5).fill(0x64748b);
      this.emoteGfx.rect(bx + 2, by - 5 - off, 4, 1.5).fill(0x94a3b8);
      this.emoteGfx.rect(bx + 2, by - 2.5 - off, 4, 1.5).fill(0x94a3b8);
    }
  }

  private enterPhase(next: SimPhase): void {
    this.enterPhaseRaw(next);
    this.routeQueue = this.expandRoute(this.routeQueue);
  }

  private enterPhaseRaw(next: SimPhase): void {
    this.simPhase = next;
    this.actionTimer = 0;
    this.routeQueue = [];

    // Pick up the ingredient visibly when heading to a station that uses it
    const pickup: Partial<Record<SimPhase, CarryItem>> = {
      deliver_fruit_campfire: 'berry',
      deliver_fish_campfire: 'fish',
      deliver_wheat_campfire: 'crop',
      to_pen_feed: 'feed'
    };
    const pk = pickup[next];
    if (pk && this.carryItem === 'none') this.carryItem = pk;
    if (next === 'to_pier' && this.pantry.bait > 0 && this.carryItem === 'none') this.carryItem = 'bait';

    // Fishing luck depends on the weather: rain bites fast, bright sun is average, night is slow
    if (next === 'fish_wait') {
      const wf = this.callbacks.onGetWeather();
      this.fishWaitDuration =
        wf === 'day_rain' ? 1.8 : wf === 'day_sunny' ? 3.2 : wf === 'night_clear' ? 4.6 : 3.0;
    }

    // Trigger one-shot phase-start SFX
    if (next === 'light_campfire' || next === 'light_torch' || next === 'scare_wolf') {
      this.callbacks.onSfx?.('fire');
    } else if (next === 'feeding_animals') {
      this.callbacks.onSfx?.('chicken');
      this.callbacks.onSfx?.('cow');
    } else if (next === 'collect_eggs') this.callbacks.onSfx?.('chicken');
    else if (next === 'milk_cow') {
      this.callbacks.onSfx?.('cow');
      this.callbacks.onSfx?.('heart');
    } else if (next === 'fish_bite') this.callbacks.onSfx?.('bite');
    else if (next === 'fish_reel') this.callbacks.onSfx?.('catch');
    else if (next === 'eating_meal') this.callbacks.onSfx?.('heart');

    const inFarm = this.charX < 19 * STEP && this.charY > 9.5 * STEP && this.charY <= 18.5 * STEP;
    const inOrchard = this.charX < 19 * STEP && this.charY > 18.5 * STEP;
    const inPen = this.charX >= 19.5 * STEP && this.charX <= 29.5 * STEP && this.charY > 9.5 * STEP && this.charY <= 18.5 * STEP;
    const onPier = this.charX > 33 * STEP && this.charY > 15 * STEP;
    const inForest = this.charX > 35 * STEP && this.charY <= 15 * STEP;

    const stayingInFarm =
      next === 'to_farm_plot2' ||
      next === 'farm_hoe_plot1' ||
      next === 'farm_seed_plot1' ||
      next === 'farm_water_plot1' ||
      next === 'farm_water_plot2' ||
      next === 'farm_harvest' ||
      next === 'farm_harvest_bottom' ||
      next === 'farm_replant_bottom' ||
      next === 'dig_fishing_bait';
    const stayingInOrchard =
      next === 'pick_wild_fruit1' ||
      next === 'to_orchard_tree2' ||
      next === 'pick_wild_fruit2';
    const stayingInPen =
      next === 'refill_feed_chest' ||
      next === 'to_pen_feed' ||
      next === 'feeding_animals' ||
      next === 'to_coop_eggs' ||
      next === 'collect_eggs' ||
      next === 'to_trough' ||
      next === 'fill_trough' ||
      next === 'milk_cow';
    const stayingOnPier =
      next === 'fetch_lake_water' ||
      next === 'fish_prepare' ||
      next === 'fish_wait' ||
      next === 'fish_bite' ||
      next === 'fish_reel';
    const stayingInForest =
      next === 'chop_tree1' ||
      next === 'rest_forest' ||
      next === 'to_forest_tree2' ||
      next === 'chop_tree2';

    // Step 1: Exit current enclosed zone cleanly through its open gate/road
    if (inFarm && !stayingInFarm) {
      this.routeQueue.push(WAYPOINTS.farmGateTop);
    } else if (inOrchard && !stayingInOrchard) {
      this.routeQueue.push(WAYPOINTS.orchardCorner, WAYPOINTS.orchardLaneTop);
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
      case 'deliver_egg_kitchen':
      case 'deliver_milk_kitchen':
      case 'deliver_jam_chest':
        this.routeQueue.push(WAYPOINTS.homeChest);
        break;
      case 'to_orchard_tree1':
        this.routeQueue.push(WAYPOINTS.orchardLaneTop, WAYPOINTS.orchardCorner, WAYPOINTS.orchardTree1);
        break;
      case 'to_orchard_tree2':
        this.routeQueue.push(WAYPOINTS.orchardTree2);
        break;
      case 'deliver_wood_fire':
      case 'deliver_fruit_campfire':
      case 'deliver_fish_campfire':
      case 'deliver_wheat_campfire':
      case 'to_light_torch':
        this.routeQueue.push(WAYPOINTS.campfire);
        break;
      case 'to_chase_wolf':
        this.routeQueue.push(WAYPOINTS.penGateTop);
        break;
      case 'to_dig_bait':
        this.routeQueue.push(WAYPOINTS.farmGateTop, WAYPOINTS.farmPlot1);
        break;
      case 'to_farm_plot1':
        this.routeQueue.push(WAYPOINTS.farmGateTop, this.getPlotWaypoint(this.activePlantPlot));
        break;
      case 'to_farm_plot2':
        this.routeQueue.push(WAYPOINTS.farmGateTop, this.getPlotWaypoint(this.activeHarvestPlot));
        break;
      case 'to_farm_bottom':
        this.routeQueue.push(WAYPOINTS.farmGateTop, this.getPlotWaypoint(this.activeBottomPlot));
        break;
      case 'deliver_wheat_to_pen':
        this.routeQueue.push(WAYPOINTS.penGateTop, WAYPOINTS.penFeedChest);
        break;
      case 'to_pen_feed':
        this.routeQueue.push(WAYPOINTS.penCenter);
        break;
      case 'to_coop_eggs':
        this.routeQueue.push(WAYPOINTS.penCoop);
        break;
      case 'to_milk_cow':
        this.routeQueue.push(WAYPOINTS.penGateTop, this.callbacks.onPreparePetTarget());
        break;
      case 'to_pier_water':
      case 'to_pier':
        this.routeQueue.push(WAYPOINTS.roadCross, WAYPOINTS.lakeCorner, WAYPOINTS.lakePier);
        break;
      case 'to_forest_tree1':
        this.routeQueue.push(WAYPOINTS.roadCross, WAYPOINTS.forestRoadEnd, WAYPOINTS.forestTree1);
        break;
      case 'to_forest_tree2':
        this.routeQueue.push(WAYPOINTS.forestTree2);
        break;
      case 'to_trough':
        if (inPen) this.routeQueue.push(WAYPOINTS.penTrough);
        else this.routeQueue.push(WAYPOINTS.penGateTop, WAYPOINTS.penTrough);
        break;
      case 'resting':
      case 'to_home_shelter':
      case 'carry_meal_porch':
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

  private getPlotWaypoint(plot: PlotIndex): Point {
    if (plot === 1) return WAYPOINTS.farmPlot1;
    if (plot === 2) return WAYPOINTS.farmPlot2;
    if (plot === 3) return WAYPOINTS.farmPlot3;
    return WAYPOINTS.farmPlot4;
  }

  private getPlotFacing(plot: PlotIndex): CharDir {
    return plot === 1 || plot === 3 ? 'left' : 'right';
  }

  /**
   * TRUE NEEDS-BASED GOAL PLANNER (Non-sequential!):
   * Inspects the live village pantry & real crop stages across all 4 plots,
   * identifies which ingredients/resources are currently missing for our next craft/meal,
   * and dynamically picks a missing dependency to fulfill (randomly among ready needs so
   * no two days ever play out in the same rigid order!).
   */
  public setPathfinder(pf: Pathfinder): void {
    this.pathfinder = pf;
  }

  /** Turns rough waypoints into an obstacle-free walk (gates, roads, pier) using A* */
  private expandRoute(queue: Point[]): Point[] {
    if (!this.pathfinder || queue.length === 0) return queue;
    const out: Point[] = [];
    let cur: Point = { x: this.charX, y: this.charY };
    for (const wp of queue) {
      out.push(...this.pathfinder.find(cur, wp));
      cur = wp;
    }
    return out;
  }

  /** If the character still holds something, finish delivering/storing it before any other job */
  private resolveCarryChain(): SimPhase[] | null {
    switch (this.carryItem) {
      case 'fish':
        return ['deliver_jam_chest', 'store_fish_chest'];
      case 'egg':
        return ['deliver_egg_kitchen', 'store_egg_kitchen'];
      case 'milk':
        return ['deliver_milk_kitchen', 'store_milk_kitchen'];
      case 'jam':
        return ['deliver_jam_chest', 'store_jam_chest'];
      case 'bread':
        return ['deliver_jam_chest', 'store_bread'];
      case 'berry':
        return ['deliver_jam_chest', 'store_berry_basket'];
      case 'wood':
        return ['deliver_wood_fire', 'stack_wood'];
      case 'meal':
        return ['carry_meal_porch', 'eating_meal'];
      case 'crop':
        return ['deliver_wheat_to_pen', 'refill_feed_chest'];
      case 'feed':
        if (!this.pantry.animalsFed) return ['to_pen_feed', 'feeding_animals'];
        this.carryItem = 'none';
        return null;
      default:
        this.carryItem = 'none';
        return null;
    }
  }

  /** Relights the campfire from stored wood if it burned out before cooking started */
  private ensureFire(): boolean {
    if (this.pantry.fireLit) return true;
    if (this.noFireWeather || this.pantry.wood <= 0) return false;
    this.pantry.wood -= 1;
    this.pantry.fireLit = true;
    this.fireTimer = 60;
    this.callbacks.onSetCampfireState('lit');
    return true;
  }

  /** Real-time world ticking: energy drain/recovery, campfire burn-down (faster in rain), pantry sync */
  private tickWorld(dt: number): void {
    const p = this.simPhase;
    if (this.mode === 'working') {
      if (p === 'sleep_night') this.energy = Math.min(100, this.energy + dt * 9);
      else if (p === 'rest_bench') this.energy = Math.min(100, this.energy + dt * 10);
      else if (p === 'shelter_wait') this.energy = Math.min(100, this.energy + dt * 4);
      else this.energy = Math.max(0, this.energy - dt * 0.55);
    }

    if (this.pantry.fireLit) {
      const cooking = p === 'cook_berry_jam' || p === 'cooking_stew' || p === 'bake_bread';
      if (cooking) {
        this.fireTimer = Math.max(this.fireTimer, 12);
      } else {
        const w = this.callbacks.onGetWeather();
        const rate = w === 'day_storm' || w === 'night_storm' ? 5 : w === 'day_rain' ? 3 : 1;
        this.fireTimer -= dt * rate;
        if (this.fireTimer <= 0) {
          this.pantry.fireLit = false;
          this.callbacks.onSetCampfireState('off');
        }
      }
    }

    this.pantryNotifyTimer -= dt;
    if (this.pantryNotifyTimer <= 0) {
      this.pantryNotifyTimer = 0.25;
      this.callbacks.onPantryChanged({
        wood: this.pantry.wood,
        water: this.pantry.water,
        troughWater: this.pantry.troughWater,
        bread: this.pantry.bread,
        fireLit: this.pantry.fireLit
      });
    }
  }

  /**
   * WEATHER / ENERGY / NIGHT AWARE PLANNER (no fixed script):
   * Storm -> shelter. Night -> indoor chores or sleep. Low energy -> snack or rest.
   * Rain -> crops & trough water themselves, campfire can't be lit, stock firewood instead.
   * Otherwise delegates to the pantry needs planner below.
   */
  private planAndStartNextTask(): void {
    const p = this.pantry;
    const w = this.callbacks.onGetWeather();
    const storm = w === 'day_storm' || w === 'night_storm';
    const rain = w === 'day_rain';
    const night = w === 'night_clear' || w === 'night_storm';
    this.noFireWeather = storm || rain;

    if (storm || rain) {
      p.water = Math.max(p.water, 2); // rain barrel fills itself
      p.troughWater = true; // rain tops up the animal trough
    }

    // TOP PRIORITY: If a forest wolf is stalking the livestock pen at night, grab a torch & chase it off!
    if (this.callbacks.onIsWolfThreatActive()) {
      this.carryItem = 'none';
      this.enqueueTask(['to_light_torch', 'light_torch', 'to_chase_wolf', 'scare_wolf']);
      return;
    }

    if (storm) {
      this.enqueueTask(['to_home_shelter', 'shelter_wait']);
      return;
    }

    // Always finish delivering whatever is in hand before starting another job
    const carryChain = this.resolveCarryChain();
    if (carryChain) {
      this.enqueueTask(carryChain);
      return;
    }

    if (p.fireLit && p.fish > 0 && p.egg > 0 && p.milk > 0 && p.jam > 0) {
      this.enqueueTask(['deliver_fish_campfire', 'cooking_stew', 'carry_meal_porch', 'eating_meal', 'tidy_porch']);
      return;
    }

    if (this.energy < 28) {
      if (p.bread > 0 || p.berry > 1) this.enqueueTask(['eat_snack']);
      else this.enqueueTask(['to_home_shelter', 'rest_bench']);
      return;
    }

    const ripeWheat = ([1, 2] as PlotIndex[]).filter(i => this.callbacks.onGetPlotStage(i) === 'mature');
    const canBake = p.fireLit && p.egg > 0 && p.bread < 2;
    const bakeChain = (): SimPhase[] | null => {
      if (!canBake) return null;
      if (p.wheat > 0) {
        return ['deliver_wheat_campfire', 'bake_bread', 'deliver_jam_chest', 'store_bread'];
      }
      if (ripeWheat.length > 0 && !night) {
        this.activeHarvestPlot = ripeWheat[Math.floor(Math.random() * ripeWheat.length)];
        return [
          'to_farm_plot2',
          'farm_harvest',
          'deliver_wheat_campfire',
          'bake_bread',
          'deliver_jam_chest',
          'store_bread'
        ];
      }
      return null;
    };

    if (night) {
      const bake = bakeChain();
      if (bake) {
        this.enqueueTask(bake);
        return;
      }
      if (p.fireLit && p.berry > 0 && p.jam === 0) {
        this.enqueueTask(['deliver_fruit_campfire', 'cook_berry_jam', 'deliver_jam_chest', 'store_jam_chest']);
        return;
      }
      this.enqueueTask(['to_home_shelter', 'sleep_night']);
      return;
    }

    // Animals need clean water in the trough too before they lay eggs / give milk
    if ((p.egg === 0 || p.milk === 0) && p.animalsFed && !p.troughWater) {
      this.enqueueTask(
        p.water > 0
          ? ['to_trough', 'fill_trough']
          : ['to_pier_water', 'fetch_lake_water', 'to_trough', 'fill_trough']
      );
      return;
    }

    // Rainy days: can't light a fire, so stock the woodpile for later
    if (rain && !p.fireLit && p.wood < 2) {
      this.enqueueTask([
        'to_forest_tree1',
        'chop_tree1',
        'rest_forest',
        'to_forest_tree2',
        'chop_tree2',
        'deliver_wood_fire',
        'stack_wood'
      ]);
      return;
    }

    if (Math.random() < 0.4) {
      const bake = bakeChain();
      if (bake) {
        this.enqueueTask(bake);
        return;
      }
    }

    this.planLegacyTask();
  }

  private planLegacyTask(): void {
    const p = this.pantry;
    const allPlots: PlotIndex[] = [1, 2, 3, 4];
    const emptyPlots = allPlots.filter(i => this.callbacks.onGetPlotStage(i) === 'empty');
    const ripeWheatPlots = ([1, 2] as PlotIndex[]).filter(i => this.callbacks.onGetPlotStage(i) === 'mature');
    const ripeBerryPlots = ([3, 4] as PlotIndex[]).filter(i => this.callbacks.onGetPlotStage(i) === 'mature');

    // 1. If we already have ALL ingredients + lit fire -> Cook & Enjoy the Grand Farm Feast!
    if (p.fireLit && p.fish > 0 && p.egg > 0 && p.milk > 0 && p.jam > 0) {
      this.enqueueTask(['deliver_fish_campfire', 'cooking_stew', 'carry_meal_porch', 'eating_meal', 'tidy_porch']);
      return;
    }

    // Build list of currently-needed tasks (only tasks whose output is genuinely missing!)
    const candidates: (() => SimPhase[])[] = [];

    // Need Campfire lit (required to cook Berry Jam & Farm Stew) — not possible in rain/storm
    if (!p.fireLit && !this.noFireWeather) {
      if (p.wood === 0) {
        candidates.push(() => [
          'to_forest_tree1',
          'chop_tree1',
          'rest_forest',
          'to_forest_tree2',
          'chop_tree2',
          'deliver_wood_fire',
          'light_campfire'
        ]);
      } else {
        candidates.push(() => ['deliver_wood_fire', 'light_campfire']);
      }
    }

    // Need Berry Jam (requires berries + lit campfire)
    if (p.jam === 0) {
      if (p.berry === 0) {
        if (ripeBerryPlots.length > 0 && Math.random() < 0.65) {
          candidates.push(() => {
            this.activeBottomPlot = ripeBerryPlots[Math.floor(Math.random() * ripeBerryPlots.length)];
            return p.water > 0
              ? ['to_farm_bottom', 'farm_harvest_bottom', 'farm_replant_bottom', 'deliver_jam_chest', 'store_berry_basket']
              : ['to_farm_bottom', 'farm_harvest_bottom', 'deliver_jam_chest', 'store_berry_basket'];
          });
        } else {
          candidates.push(() => [
            'to_orchard_tree1',
            'pick_wild_fruit1',
            'to_orchard_tree2',
            'pick_wild_fruit2',
            'deliver_jam_chest',
            'store_berry_basket'
          ]);
        }
      } else if (p.fireLit) {
        candidates.push(() => ['deliver_fruit_campfire', 'cook_berry_jam', 'deliver_jam_chest', 'store_jam_chest']);
      }
    }

    // Need Egg or Milk (requires animals to be fed -> which requires Pen Feed -> which requires Wheat!)
    if (p.egg === 0 || p.milk === 0) {
      if (!p.animalsFed) {
        if (p.penFeed > 0) {
          candidates.push(() => ['to_pen_feed', 'feeding_animals']);
        } else if (p.wheat > 0) {
          candidates.push(() => ['deliver_wheat_to_pen', 'refill_feed_chest', 'to_pen_feed', 'feeding_animals']);
        } else if (ripeWheatPlots.length > 0) {
          candidates.push(() => {
            this.activeHarvestPlot = ripeWheatPlots[Math.floor(Math.random() * ripeWheatPlots.length)];
            return [
              'to_farm_plot2',
              'farm_harvest',
              'deliver_wheat_to_pen',
              'refill_feed_chest',
              'to_pen_feed',
              'feeding_animals'
            ];
          });
        }
      } else {
        if (p.egg === 0) {
          candidates.push(() => ['to_coop_eggs', 'collect_eggs', 'deliver_egg_kitchen', 'store_egg_kitchen']);
        }
        if (p.milk === 0) {
          candidates.push(() => ['to_milk_cow', 'milk_cow', 'deliver_milk_kitchen', 'store_milk_kitchen']);
        }
      }
    }

    // Need Fresh Fish (requires Fishing Bait dug from garden soil!)
    if (p.fish === 0) {
      if (p.bait === 0) {
        candidates.push(() => [
          'to_dig_bait',
          'dig_fishing_bait',
          'to_pier',
          'fish_prepare',
          'fish_wait',
          'fish_bite',
          'fish_reel',
          'deliver_jam_chest',
          'store_fish_chest'
        ]);
      } else {
        candidates.push(() => [
          'to_pier',
          'fish_prepare',
          'fish_wait',
          'fish_bite',
          'fish_reel',
          'deliver_jam_chest',
          'store_fish_chest'
        ]);
      }
    }

    // Keep all 4 crop plots productive: if any plot is empty, fetch water (if empty) & replant!
    if (emptyPlots.length > 0) {
      {
        candidates.push(() => {
          this.activePlantPlot = emptyPlots[Math.floor(Math.random() * emptyPlots.length)];
          const fetchWater: SimPhase[] = p.water === 0 ? ['to_pier_water', 'fetch_lake_water'] : [];
          return [...fetchWater, 'to_home_tools', 'farm_get_tools', 'to_farm_plot1', 'farm_hoe_plot1', 'farm_seed_plot1', 'farm_water_plot1'];
        });
      }
    }

    // Fallback if all plots are still mid-growth and we're waiting on wheat: fetch water or forage fruit
    if (candidates.length === 0) {
      candidates.push(() =>
        p.water === 0
          ? ['to_pier_water', 'fetch_lake_water', 'to_trough', 'fill_trough']
          : [
              'to_orchard_tree1',
              'pick_wild_fruit1',
              'to_orchard_tree2',
              'pick_wild_fruit2',
              'deliver_jam_chest',
              'store_berry_basket'
            ]
      );
    }

    // Pick dynamically at random among currently-needed tasks (never a rigid fixed sequence!)
    const chosen = candidates[Math.floor(Math.random() * candidates.length)]();
    this.enqueueTask(chosen);
  }

  private enqueueTask(steps: SimPhase[]): void {
    this.phaseQueue = [...steps];
    const first = this.phaseQueue.shift();
    if (first) this.enterPhase(first);
  }

  private advanceCycle(): void {
    if (this.mode !== 'working') {
      this.carryItem = 'none';
      this.phaseQueue = [];
      this.enterPhase('resting');
      return;
    }
    const next = this.phaseQueue.shift();
    if (next) {
      this.enterPhase(next);
    } else {
      this.planAndStartNextTask();
    }
  }
}
