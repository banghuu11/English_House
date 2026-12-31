export type WorldMode = 'idle' | 'working';

export type TimeOfDay = 'morning' | 'sunset' | 'night';

export type CharacterActivity =
  | 'resting'
  | 'rowing_to_farm'
  | 'farming'
  | 'rowing_to_pond'
  | 'fishing'
  | 'rowing_to_forest'
  | 'foraging'
  | 'returning';

export type LootType = 'fruit' | 'fish' | 'wood' | 'herb';

export interface WorldInventory {
  fruit: number;
  fish: number;
  wood: number;
  herb: number;
}

export interface LootPopupEvent {
  id: number;
  type: LootType;
  label: string;
  worldX: number;
  worldY: number;
}

export interface WorldSnapshot {
  mode: WorldMode;
  timeOfDay: TimeOfDay;
  activity: CharacterActivity;
  activityLabel: string;
  rendererType: 'WebGPU' | 'WebGL' | 'Init';
  inventory: WorldInventory;
  sessionSeconds: number;
}

export const ACTIVITY_LABELS: Record<CharacterActivity, string> = {
  resting: 'Đang thư giãn trên thuyền, ngắm mây trời',
  rowing_to_farm: 'Đang chèo thuyền sang Đảo Vườn Cây...',
  farming: 'Đang chăm vườn & thu hoạch trái cây',
  rowing_to_pond: 'Đang chèo ra bãi cá & lờ cua...',
  fishing: 'Đang thả cần câu cá trên sông',
  rowing_to_forest: 'Đang chèo sang Đảo Rừng Xanh...',
  foraging: 'Đang hái lượm thảo mộc & gom gỗ',
  returning: 'Đang chở chiến lợi phẩm về bến gỗ'
};

export const LOOT_META: Record<LootType, { label: string; color: number }> = {
  fruit: { label: '+1 Trái cây', color: 0xef5350 },
  fish: { label: '+1 Cá tươi', color: 0x4fc3f7 },
  wood: { label: '+1 Gỗ ấm', color: 0xd7a86e },
  herb: { label: '+1 Thảo mộc', color: 0x81c784 }
};
