import type { Graphics, Sprite, Text, Texture } from 'pixi.js';

export const BASE = '/assets/world/sprout';
export const TILE = 16;
export const SCALE = 2;
export const STEP = TILE * SCALE;
export const VIEW_ZOOM = 0.82;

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
  campfire: { x: 16.8 * STEP, y: 7.8 * STEP },
  farmGateTop: { x: 12.6 * STEP, y: 8.0 * STEP },
  farmPlot1: { x: 12.35 * STEP, y: 11.6 * STEP }, // Top-Left Wheat (face left)
  farmPlot2: { x: 12.65 * STEP, y: 11.6 * STEP }, // Top-Right Wheat (face right)
  farmPlot3: { x: 12.35 * STEP, y: 15.2 * STEP }, // Bottom-Left Berry (face left)
  farmPlot4: { x: 12.65 * STEP, y: 15.2 * STEP }, // Bottom-Right Berry (face right)
  orchardLaneTop: { x: 19.5 * STEP, y: 8.0 * STEP },
  orchardCorner: { x: 19.5 * STEP, y: 20.8 * STEP },
  orchardTree1: { x: 12.8 * STEP, y: 21.6 * STEP },
  orchardTree2: { x: 10.4 * STEP, y: 23.2 * STEP },
  penGateTop: { x: 24.5 * STEP, y: 8.0 * STEP },
  penFeedChest: { x: 27.2 * STEP, y: 12.0 * STEP },
  penCenter: { x: 24.6 * STEP, y: 14.4 * STEP },
  penCoop: { x: 22.4 * STEP, y: 13.2 * STEP },
  penTrough: { x: 27.2 * STEP, y: 13.9 * STEP },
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
export type CarryItem =
  | 'none'
  | 'seed'
  | 'water_bucket'
  | 'crop'
  | 'feed'
  | 'egg'
  | 'milk'
  | 'berry'
  | 'jam'
  | 'bread'
  | 'bait'
  | 'fish'
  | 'wood'
  | 'torch'
  | 'meal';

export type SimPhase =
  | 'resting'
  // === STAGE 1: CHẶT GỖ -> NHÓM BẾP LỬA NGOÀI TRỜI ===
  | 'to_forest_tree1'
  | 'chop_tree1'
  | 'rest_forest'
  | 'to_forest_tree2'
  | 'chop_tree2'
  | 'deliver_wood_fire'
  | 'light_campfire'
  // === STAGE 2: MÚC NƯỚC HỒ -> TRỒNG & TƯỚI CÂY 4 LUỐNG -> ĐỔ CÁM CHUỒNG BÒ GÀ ===
  | 'to_pier_water'
  | 'fetch_lake_water'
  | 'to_home_tools'
  | 'farm_get_tools'
  | 'to_farm_plot1'
  | 'farm_hoe_plot1'
  | 'farm_seed_plot1'
  | 'farm_water_plot1'
  | 'to_farm_plot2'
  | 'farm_water_plot2'
  | 'farm_harvest'
  | 'deliver_wheat_to_pen'
  | 'refill_feed_chest'
  // === STAGE 3: CHO BÒ GÀ ĂN -> THU TRỨNG & VẮT SỮA TƯƠI ===
  | 'to_pen_feed'
  | 'feeding_animals'
  | 'to_coop_eggs'
  | 'collect_eggs'
  | 'deliver_egg_kitchen'
  | 'store_egg_kitchen'
  | 'to_milk_cow'
  | 'milk_cow'
  | 'deliver_milk_kitchen'
  | 'store_milk_kitchen'
  // === STAGE 4: HÁI TRÁI CÂY RỪNG & THU HOẠCH 2 Ô DÂU DƯỚI -> NẤU MỨT TRÊN BẾP LỬA ===
  | 'to_orchard_tree1'
  | 'pick_wild_fruit1'
  | 'to_orchard_tree2'
  | 'pick_wild_fruit2'
  | 'to_farm_bottom'
  | 'farm_harvest_bottom'
  | 'farm_replant_bottom'
  | 'deliver_fruit_campfire'
  | 'cook_berry_jam'
  | 'deliver_jam_chest'
  | 'store_jam_chest'
  // === STAGE 5: ĐÀO MỒI ĐẤT VƯỜN -> CÂU CÁ NGOÀI HỒ -> NẤU SÚP NÔNG TRẠI ===
  | 'to_dig_bait'
  | 'dig_fishing_bait'
  | 'to_pier'
  | 'fish_prepare'
  | 'fish_wait'
  | 'fish_bite'
  | 'fish_reel'
  | 'deliver_fish_campfire'
  | 'cooking_stew'
  // === STAGE 6: THƯỞNG THỨC TIỆC NÔNG TRẠI & DỌN DẸP SÂN NHÀ ===
  | 'carry_meal_porch'
  | 'eating_meal'
  | 'tidy_porch'
  // === NHU CẦU ĐỘNG: THỜI TIẾT, NĂNG LƯỢNG, GIA SÚC, BÁNH MÌ ===
  | 'to_home_shelter'
  | 'shelter_wait'
  | 'sleep_night'
  | 'rest_bench'
  | 'eat_snack'
  | 'to_trough'
  | 'fill_trough'
  | 'deliver_wheat_campfire'
  | 'bake_bread'
  | 'store_bread'
  | 'stack_wood'
  | 'store_fish_chest'
  | 'store_berry_basket'
  // === PHÒNG THỦ BAN ĐÊM: CẦM ĐUỐC ĐUỔI CHÓ SÓI ===
  | 'to_light_torch'
  | 'light_torch'
  | 'to_chase_wolf'
  | 'scare_wolf';

/**
 * Fully interconnected Farm-to-Table Life Cycle:
 * Wood -> Light Campfire -> Grow & Harvest Wheat -> Refill Pen Feed ->
 * Feed Cows & Chickens -> Collect Eggs & Milk -> Catch Lake Fish ->
 * Cook Hot Farm Stew on Lit Campfire -> Enjoy Hot Meal on Porch!
 */
export const SIM_CYCLE: SimPhase[] = [
  // 1. Lấy gỗ về nhóm bếp lửa trước
  'to_forest_tree1',
  'chop_tree1',
  'rest_forest',
  'to_forest_tree2',
  'chop_tree2',
  'deliver_wood_fire',
  'light_campfire',
  // 2. Ra hồ múc xô nước tươi -> lấy hạt giống -> trồng & tưới cây -> mang lúa sang làm cám
  'to_pier_water',
  'fetch_lake_water',
  'to_home_tools',
  'farm_get_tools',
  'to_farm_plot1',
  'farm_hoe_plot1',
  'farm_seed_plot1',
  'farm_water_plot1',
  'to_farm_plot2',
  'farm_water_plot2',
  'farm_harvest',
  'deliver_wheat_to_pen',
  'refill_feed_chest',
  // 3. Cho bò gà ăn cám vừa làm -> nhặt trứng & vắt sữa đem về bếp
  'to_pen_feed',
  'feeding_animals',
  'to_coop_eggs',
  'collect_eggs',
  'deliver_egg_kitchen',
  'store_egg_kitchen',
  'to_milk_cow',
  'milk_cow',
  'deliver_milk_kitchen',
  'store_milk_kitchen',
  // 4. Xuống rừng trái cây hái quả -> ghé 2 ô dâu dưới thu hoạch & trồng lại -> sên Mứt trên bếp lửa
  'to_orchard_tree1',
  'pick_wild_fruit1',
  'to_orchard_tree2',
  'pick_wild_fruit2',
  'to_farm_bottom',
  'farm_harvest_bottom',
  'farm_replant_bottom',
  'deliver_fruit_campfire',
  'cook_berry_jam',
  'deliver_jam_chest',
  'store_jam_chest',
  // 5. Ra đất vườn đào mồi câu -> đi cầu gỗ câu cá -> mang cá ra bếp lửa nấu Súp Nông Trại
  'to_dig_bait',
  'dig_fishing_bait',
  'to_pier',
  'fish_prepare',
  'fish_wait',
  'fish_bite',
  'fish_reel',
  'deliver_fish_campfire',
  'cooking_stew',
  // 6. Bưng tiệc súp + mứt về hiên nhà thưởng thức -> quét dọn sân nhà sạch sẽ!
  'carry_meal_porch',
  'eating_meal',
  'tidy_porch'
];

export const SIM_LABELS: Record<SimPhase, string> = {
  resting: 'Đang thư giãn trước hiên nhà',
  // Stage 1: Wood -> Campfire
  to_forest_tree1: 'Đang vào rừng chặt củi nhóm bếp...',
  chop_tree1: 'Đang cầm rìu đốn củi cây số 1',
  rest_forest: 'Lau mồ hôi nghỉ lấy hơi một chút...',
  to_forest_tree2: 'Đang đi sang gốc cây tiếp theo...',
  chop_tree2: 'Chặt thêm củi khô cho bếp lửa',
  deliver_wood_fire: 'Đang vác củi về bếp đá trước nhà...',
  light_campfire: 'Đang xếp củi nhóm bếp lửa ấm 🔥',
  // Stage 2: Fetch Water -> Wheat -> Pen Feed
  to_pier_water: 'Đang ra cầu gỗ múc nước hồ tưới vườn...',
  fetch_lake_water: 'Đang múc xô nước hồ mát lạnh',
  to_home_tools: 'Đang ghé rương lấy thêm hạt giống lúa...',
  farm_get_tools: 'Đang mở rương lấy bao hạt giống',
  to_farm_plot1: 'Đang đi ra khu trồng lúa...',
  farm_hoe_plot1: 'Đang cuốc đất tơi xốp cho luống 1',
  farm_seed_plot1: 'Đang gieo hạt giống lúa mới',
  farm_water_plot1: 'Đang tưới nước cho lúa nảy mầm',
  to_farm_plot2: 'Đang sang thăm luống cây số 2...',
  farm_water_plot2: 'Đang tưới nước cho luống 2 chín vàng',
  farm_harvest: 'Thu hoạch lúa chín để làm thức ăn gia súc!',
  deliver_wheat_to_pen: 'Đang bê lúa vừa gặt sang chuồng bò gà...',
  refill_feed_chest: 'Đang đổ lúa vào thùng cám & lấy 1 phần',
  // Stage 3: Feed -> Eggs & Milk -> Kitchen
  to_pen_feed: 'Đang mang cám lúa tươi ra giữa bãi cỏ...',
  feeding_animals: 'Đang rải cám lúa cho bò sữa & gà ăn',
  to_coop_eggs: 'Gà ăn no rồi! Đang lại chuồng nhặt trứng...',
  collect_eggs: 'Nhặt được trứng gà tươi nóng hổi!',
  deliver_egg_kitchen: 'Đang mang trứng về bếp chuẩn bị nấu ăn...',
  store_egg_kitchen: 'Đang đặt trứng tươi vào kho bếp',
  to_milk_cow: 'Bò ăn no rồi! Đang lại gần vắt sữa tươi...',
  milk_cow: 'Đang vuốt ve & vắt sữa bò tươi ♥',
  deliver_milk_kitchen: 'Đang bê bình sữa tươi về bếp...',
  store_milk_kitchen: 'Đang cất sữa tươi chuẩn bị nấu súp',
  // Stage 4: Wild Fruit Orchard -> Cook Berry Jam on Lit Campfire
  to_orchard_tree1: 'Đang xuống khu rừng trái cây hái quả tươi...',
  pick_wild_fruit1: 'Đang rung cây hái táo rừng chín đỏ',
  to_orchard_tree2: 'Đang sang cây dâu rừng bên cạnh...',
  pick_wild_fruit2: 'Đang gom đầy giỏ trái cây rừng ngọt lịm',
  to_farm_bottom: 'Đang ghé 2 luống dâu vườn dưới thu hoạch...',
  farm_harvest_bottom: 'Đang thu hoạch dâu chín ở luống dưới',
  farm_replant_bottom: 'Đang gieo lại mầm dâu & tưới nước luống dưới',
  deliver_fruit_campfire: 'Đang mang dâu vườn & trái rừng ra bếp sên mứt...',
  cook_berry_jam: 'Đang sên Mứt Trái Cây Rừng thơm ngọt trên bếp',
  deliver_jam_chest: 'Xong hũ mứt rồi! Mang cất vào kho bếp...',
  store_jam_chest: 'Đang xếp hũ mứt trái cây vào rương kho',
  // Stage 5: Dig Bait -> Fish -> Cook Stew on Lit Campfire
  to_dig_bait: 'Đang ghé đất vườn đào mồi đi câu cá...',
  dig_fishing_bait: 'Đang cuốc đất tìm mồi câu tươi',
  to_pier: 'Có mồi rồi! Đang ra cầu gỗ câu cá nấu súp...',
  fish_prepare: 'Đang móc mồi tươi & ngắm mặt hồ êm',
  fish_wait: 'Đang thả cần chờ cá bơi lại...',
  fish_bite: 'Ơ kìa! Cá cắn câu rồi!!',
  fish_reel: 'Giựt cần! Cá tươi bay vọt lên bờ rồi',
  deliver_fish_campfire: 'Đang mang cá tươi thẳng ra bếp lửa...',
  cooking_stew: 'Đang nấu Súp Cá Sữa Trứng ăn kèm mứt',
  // Stage 6: Eat Meal & Tidy Porch
  carry_meal_porch: 'Nấu xong rồi! Bưng bữa tiệc nóng về hiên nhà...',
  eating_meal: 'Đang thưởng thức bữa ăn tự làm ngon tuyệt',
  to_home_shelter: 'Trời xấu rồi! Chạy về hiên nhà trú...',
  shelter_wait: 'Đang trú dưới hiên chờ bão tan',
  sleep_night: 'Trời tối rồi, đang ngủ lấy lại sức Zzz',
  rest_bench: 'Hơi mệt, ngồi nghỉ lấy lại sức',
  eat_snack: 'Đói bụng, ăn nhẹ lấy năng lượng',
  to_trough: 'Máng nước bò gà cạn rồi, đang mang nước ra...',
  fill_trough: 'Đang đổ nước đầy máng cho bò & gà uống',
  deliver_wheat_campfire: 'Đang mang lúa ra bếp nướng bánh mì...',
  bake_bread: 'Đang nướng bánh mì lúa mì thơm phức',
  store_bread: 'Đang cất ổ bánh mì vào rương',
  store_fish_chest: 'Đang cất cá tươi vào thùng bếp',
  store_berry_basket: 'Đang để giỏ trái cây vào kho bếp',
  to_light_torch: 'Có chó sói! Đang chạy ra bếp lấy ngọn đuốc...',
  light_torch: 'Đang châm lửa ngọn đuốc phòng thủ 🔥',
  to_chase_wolf: 'Đang cầm đuốc chạy ra chuồng bảo vệ bò & gà!',
  scare_wolf: 'Đang vung ngọn đuốc đuổi chó sói về rừng!',
  stack_wood: 'Đang xếp củi gọn vào đống củi cạnh bếp',
  tidy_porch: 'Đang quét dọn hiên nhà gọn gàng cho ngày mới'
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
