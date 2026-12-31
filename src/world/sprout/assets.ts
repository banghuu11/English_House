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

/** Crisp 16x16 cute pixel fresh milk bottle/bucket sprite */
export function createPixelMilkTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  p(5, 2, 6, 2, '#6b4c3b');
  p(6, 3, 4, 2, '#e2e8f0');
  p(4, 5, 8, 9, '#6b4c3b');
  p(5, 6, 6, 7, '#ffffff');
  p(5, 9, 6, 2, '#93c5fd'); // cute blue milk label stripe
  p(6, 6, 2, 2, '#f8fafc');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 steaming hot farm stew/fish meal bowl sprite */
export function createPixelMealTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Little steam wisps
  p(5, 2, 1, 3, '#ffffff');
  p(8, 1, 1, 3, '#ffffff');
  p(11, 2, 1, 3, '#ffffff');
  // Bowl rim & body
  p(2, 6, 12, 5, '#6b4c3b');
  p(4, 11, 8, 3, '#6b4c3b');
  p(3, 7, 10, 3, '#d97706'); // golden warm stew
  p(5, 7, 3, 2, '#fbbf24');  // egg/fish chunk
  p(9, 8, 2, 1, '#4ade80');  // herb garnish
  p(4, 10, 8, 2, '#f5f5f4'); // ceramic bowl
  p(5, 12, 6, 1, '#d6d3d1');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 cute pixel wild forest fruit basket sprite (apples & pink berries) */
export function createPixelFruitBasketTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Basket body
  p(3, 8, 10, 6, '#6b4c3b');
  p(4, 9, 8, 4, '#c49363');
  p(4, 11, 8, 1, '#9b6b45');
  // Red & pink wild forest berries/apples piled on top
  p(3, 5, 4, 4, '#e11d48');
  p(4, 5, 2, 2, '#fb7185');
  p(7, 4, 4, 4, '#ec4899');
  p(8, 5, 2, 1, '#fbcfe8');
  p(10, 6, 3, 3, '#ef4444');
  // Tiny green leaf on top
  p(6, 3, 2, 2, '#4ade80');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 wooden bucket brimming with fresh lake water */
export function createPixelWaterBucketTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Handle arch
  p(5, 2, 6, 1, '#475569');
  p(4, 3, 1, 3, '#475569');
  p(11, 3, 1, 3, '#475569');
  // Bucket rim & bright blue lake water inside
  p(3, 5, 10, 9, '#6b4c3b');
  p(4, 6, 8, 2, '#38bdf8');
  p(5, 6, 4, 1, '#bae6fd');
  // Wooden slats & iron band
  p(4, 8, 8, 5, '#b88456');
  p(4, 10, 8, 1, '#64748b');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 cute glass jar of ruby-red Wild Berry Jam */
export function createPixelJamJarTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Checkered cloth lid
  p(5, 2, 6, 3, '#6b4c3b');
  p(6, 3, 4, 2, '#fef08a');
  // Glass jar filled with rich berry jam
  p(4, 5, 8, 9, '#6b4c3b');
  p(5, 6, 6, 7, '#e11d48');
  p(5, 6, 6, 2, '#fb7185');
  p(6, 7, 2, 3, '#fda4af'); // glass shine
  // Tiny cream label
  p(6, 9, 4, 2, '#fff7ed');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 wooden bait box for fishing */
export function createPixelBaitTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  p(3, 6, 10, 7, '#5e3c28');
  p(4, 7, 8, 5, '#8c5c3a');
  p(4, 7, 8, 2, '#6d4229'); // dark soil inside
  // Cute pink worm peeking out
  p(6, 5, 2, 3, '#f472b6');
  p(8, 5, 2, 2, '#fbcfe8');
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

/** Crisp 16x16 golden crusty farm bread loaf */
export function createPixelBreadTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  p(2, 6, 12, 7, '#6b4c3b');
  p(3, 5, 10, 2, '#6b4c3b');
  p(3, 6, 10, 6, '#d99a4e');
  p(4, 6, 8, 2, '#f1bf6e');
  p(5, 7, 1, 3, '#b8702c');
  p(8, 7, 1, 3, '#b8702c');
  p(11, 7, 1, 3, '#b8702c');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** Crisp 16x16 flaming wooden defense torch sprite */
export function createPixelTorchTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Wooden handle
  p(6, 7, 4, 8, '#5e3c28');
  p(7, 8, 2, 6, '#9b6b45');
  p(6, 6, 4, 2, '#475569'); // iron torch wrap
  // Bright blazing flame
  p(5, 2, 6, 5, '#ea580c');
  p(6, 1, 4, 5, '#f97316');
  p(7, 3, 2, 3, '#fde047');
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/** 2-frame crisp 28x20 pixel forest wolf walk animation (facing right, glowing amber eye!) */
export function createPixelWolfFrames(): Texture[] {
  const makeFrame = (stride: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = 28;
    canvas.height = 20;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const p = (x: number, y: number, w: number, h: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };
    const OUT = '#1e293b';
    const FUR = '#64748b';
    const DARK = '#475569';
    const BELLY = '#cbd5e1';

    // Bushy tail
    p(1, 8, 6, 4, OUT);
    p(2, 9, 5, 2, FUR);
    p(1, 9, 2, 2, BELLY);

    // Body torso
    p(6, 7, 13, 7, OUT);
    p(7, 8, 11, 5, FUR);
    p(7, 8, 11, 2, DARK);
    p(8, 12, 9, 1, BELLY);

    // Head, pointed ears & snout
    p(17, 4, 7, 7, OUT);
    p(18, 2, 2, 3, OUT); // back ear
    p(21, 2, 2, 3, OUT); // front ear
    p(18, 5, 6, 5, FUR);
    p(19, 3, 1, 2, DARK);
    p(22, 3, 1, 2, DARK);
    p(23, 7, 4, 3, OUT); // snout
    p(23, 8, 3, 2, BELLY);
    p(26, 7, 1, 1, '#0f172a'); // nose
    p(21, 6, 2, 2, '#facc15'); // glowing amber night eye!

    // Animated legs
    const l1 = stride === 0 ? 14 : 13;
    const l2 = stride === 0 ? 13 : 14;
    p(8 + stride, l1, 3, 5, OUT);
    p(9 + stride, l1, 1, 4, DARK);
    p(15 - stride, l2, 3, 5, OUT);
    p(16 - stride, l2, 1, 4, FUR);

    const tex = Texture.from(canvas);
    tex.source.scaleMode = 'nearest';
    return tex;
  };
  return [makeFrame(0), makeFrame(1)];
}
