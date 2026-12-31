import type { Graphics, Sprite, Text, Texture } from 'pixi.js';

export const BASE = '/assets/world/sprout';
export const TILE = 16;
export const SCALE = 2;
export const STEP = TILE * SCALE;
export const VIEW_ZOOM = 0.82; // Slightly wider panoramic zoom showing all 4 zones generously!

export const MAP_COLS = 74;
export const MAP_ROWS = 44;
export const WORLD_W = MAP_COLS * STEP;
export const WORLD_H = MAP_ROWS * STEP;

/**
 * Road-aligned waypoints so the character strictly follows dirt paths & open fence gates
 * and NEVER walks through fences, houses, trees, or the livestock pen!
 */
export const WAYPOINTS = {
  homePorch: { x: 10.5 * STEP, y: 7.8 * STEP },
  homeChest: { x: 14.8 * STEP, y: 7.8 * STEP },
  farmGateTop: { x: 12.6 * STEP, y: 8.0 * STEP },
  farmPlot1: { x: 12.35 * STEP, y: 11.6 * STEP },
  farmPlot2: { x: 12.65 * STEP, y: 15.2 * STEP },
  penGateTop: { x: 24.5 * STEP, y: 8.0 * STEP },
  penFeedChest: { x: 27.2 * STEP, y: 12.0 * STEP },
  penCenter: { x: 24.6 * STEP, y: 14.4 * STEP },
  penCoop: { x: 22.4 * STEP, y: 13.2 * STEP },
  penPetSpot: { x: 25.4 * STEP, y: 15.4 * STEP },
  roadCross: { x: 32.0 * STEP, y: 8.0 * STEP },
  lakeCorner: { x: 32.0 * STEP, y: 18.45 * STEP },
  lakePier: { x: 41.45 * STEP, y: 18.45 * STEP },
  forestRoadEnd: { x: 37.5 * STEP, y: 8.0 * STEP },
  forestTree1: { x: 39.0 * STEP, y: 9.8 * STEP },
  forestTree2: { x: 40.4 * STEP, y: 11.2 * STEP }
} as const;

export type Point = { x: number; y: number };
export type CharDir = 'down' | 'up' | 'left' | 'right';
export type CarryItem = 'none' | 'seed' | 'crop' | 'feed' | 'egg' | 'fish' | 'wood';

export type SimPhase =
  | 'resting'
  // === JOB 1: FARMING ===
  | 'to_home_tools'
  | 'farm_get_tools'
  | 'to_farm_plot1'
  | 'farm_hoe_plot1'
  | 'farm_seed_plot1'
  | 'farm_water_plot1'
  | 'to_farm_plot2'
  | 'farm_water_plot2'
  | 'farm_harvest'
  | 'deliver_crop'
  | 'store_crop'
  // === JOB 2: LIVESTOCK ===
  | 'to_pen_chest'
  | 'grab_feed'
  | 'to_pen_feed'
  | 'feeding_animals'
  | 'to_coop_eggs'
  | 'collect_eggs'
  | 'to_pet_animals'
  | 'pet_animals'
  | 'deliver_egg'
  | 'store_egg'
  // === JOB 3: FISHING ===
  | 'to_pier'
  | 'fish_prepare'
  | 'fish_wait'
  | 'fish_bite'
  | 'fish_reel'
  | 'deliver_fish'
  | 'store_fish'
  // === JOB 4: WOODCUTTING ===
  | 'to_forest_tree1'
  | 'chop_tree1'
  | 'rest_forest'
  | 'to_forest_tree2'
  | 'chop_tree2'
  | 'deliver_wood'
  | 'store_wood'
  // === COZY BREAK ===
  | 'to_home_break'
  | 'home_break';

export const SIM_CYCLE: SimPhase[] = [
  // Job 1: Làm nông trại chi tiết
  'to_home_tools',
  'farm_get_tools',
  'to_farm_plot1',
  'farm_hoe_plot1',
  'farm_seed_plot1',
  'farm_water_plot1',
  'to_farm_plot2',
  'farm_water_plot2',
  'farm_harvest',
  'deliver_crop',
  'store_crop',
  // Job 2: Chăm sóc chuồng gia súc + nhặt trứng + vuốt ve
  'to_pen_chest',
  'grab_feed',
  'to_pen_feed',
  'feeding_animals',
  'to_coop_eggs',
  'collect_eggs',
  'to_pet_animals',
  'pet_animals',
  'deliver_egg',
  'store_egg',
  // Job 3: Câu cá chi tiết (chuẩn bị -> chờ -> cá cắn -> kéo cá nhảy lên -> cất thùng)
  'to_pier',
  'fish_prepare',
  'fish_wait',
  'fish_bite',
  'fish_reel',
  'deliver_fish',
  'store_fish',
  // Job 4: Đốn củi trong rừng (chặt cây 1 -> lau mồ hôi -> chặt cây 2 -> vác gỗ cất kho)
  'to_forest_tree1',
  'chop_tree1',
  'rest_forest',
  'to_forest_tree2',
  'chop_tree2',
  'deliver_wood',
  'store_wood',
  // Nghỉ giải lao dễ thương trước hiên nhà
  'to_home_break',
  'home_break'
];

export const SIM_LABELS: Record<SimPhase, string> = {
  resting: 'Đang thư giãn trước hiên nhà',
  // Job 1
  to_home_tools: 'Đang ra rương lấy hạt giống & dụng cụ...',
  farm_get_tools: 'Đang mở rương lấy hạt giống',
  to_farm_plot1: 'Đang đi ra luống cây số 1...',
  farm_hoe_plot1: 'Đang xới đất tơi xốp cho luống lúa',
  farm_seed_plot1: 'Đang gieo hạt giống nhỏ xinh',
  farm_water_plot1: 'Đang tưới nước mát cho luống 1',
  to_farm_plot2: 'Đang sang thăm luống dâu bên cạnh...',
  farm_water_plot2: 'Đang tưới nước cho luống dâu tây',
  farm_harvest: 'Thu hoạch lúa chín vàng rồi!',
  deliver_crop: 'Đang bê bó lúa về cất vào kho...',
  store_crop: 'Đang mở rương cất nông sản tươi',
  // Job 2
  to_pen_chest: 'Đang sang chuồng thăm bò & gà...',
  grab_feed: 'Đang mở thùng lấy bao cám thơm',
  to_pen_feed: 'Đang mang cám ra giữa bãi cỏ...',
  feeding_animals: 'Đang rải cám cho bò sữa & gà con ăn',
  to_coop_eggs: 'Đang ghé chuồng gà kiểm tra ổ trứng...',
  collect_eggs: 'Nhặt được trứng gà tươi ngon rồi!',
  to_pet_animals: 'Đang lại gần chơi cùng các bé thú...',
  pet_animals: 'Đang vuốt ve bò sữa & gà con ♥',
  deliver_egg: 'Đang mang trứng tươi về cất kho...',
  store_egg: 'Đang mở rương cất trứng gà cẩn thận',
  // Job 3
  to_pier: 'Đang đi dọc cầu gỗ ra bờ hồ...',
  fish_prepare: 'Đang móc mồi & hít thở gió hồ',
  fish_wait: 'Đang thả cần kiên nhẫn chờ cá...',
  fish_bite: 'Ơ kìa! Cá cắn câu rồi!!',
  fish_reel: 'Kéo lên thôi! Bắt được cá tươi rồi ♥',
  deliver_fish: 'Đang bê con cá tươi về bỏ thùng...',
  store_fish: 'Đang mở thùng cất cá mới câu',
  // Job 4
  to_forest_tree1: 'Đang đi vào rìa rừng tìm gỗ...',
  chop_tree1: 'Đang cầm rìu chặt gỗ nhịp nhàng',
  rest_forest: 'Lau mồ hôi nghỉ lấy hơi một chút...',
  to_forest_tree2: 'Đang đi sang gốc cây tiếp theo...',
  chop_tree2: 'Chặt thêm ít củi ấm cho mùa đông',
  deliver_wood: 'Đang vác khúc gỗ nặng về kho nhà...',
  store_wood: 'Đang mở kho xếp gỗ gọn gàng',
  // Cozy break
  to_home_break: 'Xong việc rồi! Về hiên nhà nghỉ xíu...',
  home_break: 'Đang ngân nga nghỉ giải lao trước nhà ♪'
};

export interface WanderingAnimal {
  sprite: Sprite;
  frames: Texture[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  speed: number;
  animPhase: number;
}

export interface FloatingLoot {
  text: Text;
  life: number;
  maxLife: number;
}

export interface SwayProp {
  sprite: Sprite;
  phase: number;
  amp: number;
  speed: number;
}

export interface FallingLeaf {
  gfx: Graphics;
  ox: number;
  oy: number;
  life: number;
  maxLife: number;
  speed: number;
}

export interface SmokePuff {
  gfx: Graphics;
  ox: number;
  oy: number;
  life: number;
}

/**
 * Organic gently-curving Lake in the Bottom-Right quadrant:
 * both the top shoreline (gently curving coves) and the left shoreline curve naturally!
 */
export function isLake(c: number, r: number): boolean {
  if (c < 28 || r < 16) return false;
  const topShoreRow =
    c < 41
      ? 17
      : c < 46
        ? 17
        : c < 51
          ? 16
          : c < 56
            ? 17
            : 18;
  if (r < topShoreRow) return false;
  const leftShoreCol = Math.round(41 - Math.pow(Math.max(0, r - 17), 1.05) * 0.72);
  return c >= Math.max(28, leftShoreCol);
}
