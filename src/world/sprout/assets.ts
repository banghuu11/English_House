import { Assets, Rectangle, Texture } from 'pixi.js';
import { BASE } from './constants';

export interface SproutSheets {
  waterSheet: Texture;
  grassSheet: Texture;
  hillsSheet: Texture;
  dirtSheet: Texture;
  roofSheet: Texture;
  wallSheet: Texture;
  doorSheet: Texture;
  fenceSheet: Texture;
  biomSheet: Texture;
  plantsSheet: Texture;
  bridgeSheet: Texture;
  coopSheet: Texture;
  chestSheet: Texture;
  toolsSheet: Texture;
  charSheet: Texture;
  charActionSheet: Texture;
  chickenSheet: Texture;
  cowSheet: Texture;
}

export function sliceTex(base: Texture, x: number, y: number, w: number, h: number): Texture {
  const tex = new Texture({
    source: base.source,
    frame: new Rectangle(x, y, w, h)
  });
  tex.source.scaleMode = 'nearest';
  return tex;
}

export async function loadSproutSheets(): Promise<SproutSheets> {
  const [
    waterSheet,
    grassSheet,
    hillsSheet,
    dirtSheet,
    roofSheet,
    wallSheet,
    doorSheet,
    fenceSheet,
    biomSheet,
    plantsSheet,
    bridgeSheet,
    coopSheet,
    chestSheet,
    toolsSheet,
    charSheet,
    charActionSheet,
    chickenSheet,
    cowSheet
  ] = await Promise.all([
    Assets.load<Texture>(`${BASE}/Tilesets/Water.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Grass.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Hills.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Tilled_Dirt.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Wooden_House_Roof_Tilset.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Wooden_House_Walls_Tilset.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Doors.png`),
    Assets.load<Texture>(`${BASE}/Tilesets/Fences.png`),
    Assets.load<Texture>(`${BASE}/Objects/Basic_Grass_Biom_things.png`),
    Assets.load<Texture>(`${BASE}/Objects/Basic_Plants.png`),
    Assets.load<Texture>(`${BASE}/Objects/Wood_Bridge.png`),
    Assets.load<Texture>(`${BASE}/Objects/Free_Chicken_House.png`),
    Assets.load<Texture>(`${BASE}/Objects/Chest.png`),
    Assets.load<Texture>(`${BASE}/Objects/Basic_tools_and_meterials.png`),
    Assets.load<Texture>(`${BASE}/Characters/Basic%20Charakter%20Spritesheet.png`),
    Assets.load<Texture>(`${BASE}/Characters/Basic%20Charakter%20Actions.png`),
    Assets.load<Texture>(`${BASE}/Characters/Free%20Chicken%20Sprites.png`),
    Assets.load<Texture>(`${BASE}/Characters/Free%20Cow%20Sprites.png`)
  ]);

  const sheets: SproutSheets = {
    waterSheet,
    grassSheet,
    hillsSheet,
    dirtSheet,
    roofSheet,
    wallSheet,
    doorSheet,
    fenceSheet,
    biomSheet,
    plantsSheet,
    bridgeSheet,
    coopSheet,
    chestSheet,
    toolsSheet,
    charSheet,
    charActionSheet,
    chickenSheet,
    cowSheet
  };

  for (const tex of Object.values(sheets)) {
    tex.source.scaleMode = 'nearest';
  }

  return sheets;
}

/** Crisp 16x16 pixel fish sprite for carrying to the storage chest */
export function createPixelFishTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  p(4, 5, 8, 6, '#2a4c6e');
  p(2, 6, 3, 4, '#2a4c6e');
  p(5, 6, 6, 4, '#5bc4fa');
  p(6, 6, 4, 2, '#9ce4ff');
  p(2, 7, 2, 2, '#5bc4fa');
  p(10, 7, 1, 1, '#18181b');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 cute pixel fresh egg sprite for carrying from the chicken coop */
export function createPixelEggTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  p(5, 3, 6, 10, '#6b4c3b');
  p(4, 5, 8, 7, '#6b4c3b');
  p(6, 4, 4, 8, '#fff7e6');
  p(5, 6, 6, 5, '#fff7e6');
  p(5, 9, 6, 2, '#f2dfc4');
  p(6, 5, 2, 2, '#ffffff'); // cute glossy shine
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Creates a crisp Sprout-Lands-styled wooden rowboat pixel sprite (36x22) */
export function createWoodenBoatTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 36;
  canvas.height = 22;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  const OUT = '#5e3c28';

  p(4, 17, 28, 3, 'rgba(238,251,255,0.72)');
  p(7, 19, 22, 2, 'rgba(78,142,150,0.32)');

  p(4, 8, 28, 9, OUT);
  p(2, 9, 32, 6, OUT);
  p(6, 16, 24, 2, OUT);

  p(5, 9, 26, 4, '#8c5c3a');
  p(7, 10, 22, 2, '#73492c');

  p(4, 12, 28, 4, '#b88456');
  p(6, 15, 24, 2, '#9b6b45');
  p(3, 9, 30, 1, '#e0b887');
  p(5, 12, 26, 1, '#d4a373');

  p(15, 8, 6, 5, OUT);
  p(16, 9, 4, 3, '#d4a373');

  p(20, 6, 2, 10, OUT);
  p(20, 7, 1, 8, '#e0b887');
  p(19, 4, 4, 3, OUT);
  p(20, 5, 2, 1, '#d4a373');

  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}
