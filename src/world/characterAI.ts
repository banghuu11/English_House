import type { CharacterActivity, LootType, WorldMode } from './types';

export const WORLD_WIDTH = 2200;

export const LANDMARKS = {
  homeDockX: 340,
  farmSpotX: 600,
  fishingSpotX: 1120,
  forestSpotX: 1680
} as const;

export interface CharacterState {
  x: number;
  facing: 1 | -1;
  activity: CharacterActivity;
  isOnLand: boolean;
  actionTimer: number;
  actionDuration: number;
  animTime: number;
  boatX: number;
  oarAngle: number;
  castProgress: number;
}

export interface HarvestSignal {
  type: LootType;
  worldX: number;
  worldY: number;
}

const WORK_CYCLE: CharacterActivity[] = [
  'rowing_to_farm',
  'farming',
  'rowing_to_pond',
  'fishing',
  'rowing_to_forest',
  'foraging',
  'returning'
];

export class CharacterAI {
  public state: CharacterState = {
    x: LANDMARKS.homeDockX + 60,
    facing: 1,
    activity: 'resting',
    isOnLand: false,
    actionTimer: 0,
    actionDuration: 4,
    animTime: 0,
    boatX: LANDMARKS.homeDockX + 60,
    oarAngle: 0,
    castProgress: 0
  };

  private mode: WorldMode = 'idle';
  private cycleIndex = 0;

  public setMode(mode: WorldMode) {
    if (this.mode === mode) return;
    this.mode = mode;

    if (mode === 'working') {
      this.cycleIndex = 0;
      this.enterActivity(WORK_CYCLE[this.cycleIndex]);
    } else {
      this.enterActivity('resting');
    }
  }

  public getMode(): WorldMode {
    return this.mode;
  }

  private enterActivity(next: CharacterActivity) {
    this.state.activity = next;
    this.state.actionTimer = 0;
    this.state.castProgress = 0;

    switch (next) {
      case 'farming':
        this.state.isOnLand = true;
        this.state.actionDuration = 5.5;
        break;
      case 'fishing':
        this.state.isOnLand = false;
        this.state.actionDuration = 6.0;
        break;
      case 'foraging':
        this.state.isOnLand = true;
        this.state.actionDuration = 5.5;
        break;
      case 'resting':
        this.state.isOnLand = false;
        this.state.actionDuration = 999;
        break;
      default:
        this.state.isOnLand = false;
        this.state.actionDuration = 10;
        break;
    }
  }

  public update(dt: number): HarvestSignal | null {
    const s = this.state;
    s.animTime += dt;
    let harvest: HarvestSignal | null = null;

    if (s.activity === 'resting') {
      const targetX = LANDMARKS.homeDockX + 60;
      const dx = targetX - s.x;
      if (Math.abs(dx) > 6) {
        const dir = dx > 0 ? 1 : -1;
        s.facing = dir;
        s.x += dir * 68 * dt;
        s.boatX = s.x;
        s.oarAngle = Math.sin(s.animTime * 4.5) * 0.55;
      } else {
        s.facing = 1;
        s.oarAngle = Math.sin(s.animTime * 1.1) * 0.08;
      }
      return null;
    }

    // Traveling states (rowing the wooden boat)
    if (
      s.activity === 'rowing_to_farm' ||
      s.activity === 'rowing_to_pond' ||
      s.activity === 'rowing_to_forest' ||
      s.activity === 'returning'
    ) {
      const targetX =
        s.activity === 'rowing_to_farm'
          ? LANDMARKS.farmSpotX
          : s.activity === 'rowing_to_pond'
            ? LANDMARKS.fishingSpotX
            : s.activity === 'rowing_to_forest'
              ? LANDMARKS.forestSpotX
              : LANDMARKS.homeDockX + 40;

      const dx = targetX - s.x;
      const speed = 96;
      if (Math.abs(dx) <= speed * dt + 4) {
        s.x = targetX;
        s.boatX = targetX;
        this.advanceCycle();
      } else {
        const dir = dx > 0 ? 1 : -1;
        s.facing = dir;
        s.x += dir * speed * dt;
        s.boatX = s.x;
        s.oarAngle = Math.sin(s.animTime * 6.5) * 0.7;
      }
      return null;
    }

    // Working states (farming, fishing, foraging)
    s.actionTimer += dt;
    if (s.activity === 'fishing') {
      s.oarAngle = 0;
      s.castProgress = Math.min(1, s.actionTimer / 0.8);
    } else if (s.activity === 'farming' || s.activity === 'foraging') {
      // Gentle side-to-side stroll along the island strip near the boat
      const anchorX =
        s.activity === 'farming' ? LANDMARKS.farmSpotX : LANDMARKS.forestSpotX;
      const offset = Math.sin(s.actionTimer * 1.6) * 44;
      const nextX = anchorX + offset;
      s.facing = nextX >= s.x ? 1 : -1;
      s.x = nextX;
    }

    if (s.actionTimer >= s.actionDuration) {
      if (s.activity === 'farming') {
        harvest = { type: 'fruit', worldX: s.x, worldY: -90 };
      } else if (s.activity === 'fishing') {
        harvest = { type: 'fish', worldX: s.x + 28 * s.facing, worldY: -36 };
      } else if (s.activity === 'foraging') {
        const loot: LootType = Math.random() > 0.45 ? 'herb' : 'wood';
        harvest = { type: loot, worldX: s.x, worldY: -90 };
      }
      this.advanceCycle();
    }

    return harvest;
  }

  private advanceCycle() {
    if (this.mode !== 'working') {
      this.enterActivity('resting');
      return;
    }
    this.cycleIndex = (this.cycleIndex + 1) % WORK_CYCLE.length;
    this.enterActivity(WORK_CYCLE[this.cycleIndex]);
  }
}
