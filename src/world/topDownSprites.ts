import { Texture } from 'pixi.js';

/**
 * Creates a crisp nearest-neighbor PixiJS v8 Texture from a pixel-art 2D canvas.
 * Every sprite uses dark-brown pixel outlines & multi-tone shading inspired by Luna's Fishing Garden.
 */
function makePixelTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);

  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

const px = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

export interface TopDownSpriteAtlas {
  house: Texture;
  fruitTreeRed: Texture;
  fruitTreeOrange: Texture;
  pineTree: Texture;
  berryBush: Texture;
  wheatCrop: Texture;
  veggieCrop: Texture;
  capyBoat: Texture;
  floatingHut: Texture;
  crabTrap: Texture;
  cattails: Texture;
  lilyPad: Texture;
  charIdle: Texture;
  charWalk: Texture;
  destroy: () => void;
}

export function createTopDownSpriteAtlas(): TopDownSpriteAtlas {
  const OUT = '#3b2418'; // Warm dark-brown pixel outline (Luna's Fishing Garden style!)

  // 1. COZY WOODEN HOUSE (64 x 60)
  const house = makePixelTex(64, 60, ctx => {
    // Ground shadow
    px(ctx, 4, 52, 56, 6, 'rgba(30,65,35,0.28)');

    // Chimney
    px(ctx, 44, 4, 9, 16, OUT);
    px(ctx, 45, 5, 7, 14, '#8e959e');
    px(ctx, 49, 5, 3, 14, '#707780');
    px(ctx, 43, 3, 11, 3, OUT);
    px(ctx, 44, 4, 9, 1, '#b0b7c0');

    // Roof silhouette & stepped terracotta shingles
    px(ctx, 8, 10, 48, 20, OUT);
    px(ctx, 4, 16, 56, 15, OUT);
    px(ctx, 2, 22, 60, 10, OUT);
    // Roof fill layers
    px(ctx, 10, 11, 44, 6, '#d87659');
    px(ctx, 6, 17, 52, 6, '#c25e44');
    px(ctx, 4, 23, 56, 7, '#a84b34');
    // Shingle highlights
    for (let x = 8; x < 54; x += 6) {
      px(ctx, x, 13, 3, 2, '#eb9275');
      px(ctx, x + 2, 19, 3, 2, '#d87659');
      px(ctx, x, 25, 3, 2, '#c25e44');
    }

    // Timber walls
    px(ctx, 8, 31, 48, 23, OUT);
    px(ctx, 9, 32, 46, 21, '#e8c18e');
    // Horizontal plank shading
    for (let y = 36; y < 52; y += 4) {
      px(ctx, 9, y, 46, 1, '#cfa16b');
    }
    // Corner wooden beams
    px(ctx, 9, 32, 3, 21, '#9c663b');
    px(ctx, 52, 32, 3, 21, '#85532d');

    // Stone base trim
    px(ctx, 8, 50, 48, 4, OUT);
    px(ctx, 9, 51, 46, 2, '#9fa6b0');

    // Cozy arched door
    px(ctx, 26, 37, 12, 16, OUT);
    px(ctx, 27, 38, 10, 14, '#7d4a2b');
    px(ctx, 29, 39, 6, 12, '#945b37');
    px(ctx, 34, 45, 2, 2, '#ffd86b'); // brass knob

    // Glowing paned windows + flower boxes
    for (const wx of [13, 41]) {
      px(ctx, wx, 36, 10, 10, OUT);
      px(ctx, wx + 1, 37, 8, 8, '#ffe999');
      px(ctx, wx + 4, 37, 2, 8, '#7d4a2b');
      px(ctx, wx + 1, 40, 8, 2, '#7d4a2b');
      // Flower box
      px(ctx, wx - 1, 46, 12, 3, OUT);
      px(ctx, wx, 47, 10, 1, '#a6683c');
      px(ctx, wx + 1, 45, 2, 2, '#52b788');
      px(ctx, wx + 4, 45, 2, 2, '#f25c54');
      px(ctx, wx + 7, 45, 2, 2, '#ffd166');
    }
  });

  // 2. DETAILED OUTLINED FRUIT TREE (44 x 52) — Luna's Fishing Garden style!
  const makeFruitTree = (fruitCol: string, fruitHi: string) =>
    makePixelTex(44, 52, ctx => {
      // Soft ground shadow
      px(ctx, 8, 45, 28, 6, 'rgba(28,66,34,0.28)');

      // Gnarled trunk with outline
      px(ctx, 18, 28, 8, 19, OUT);
      px(ctx, 15, 44, 14, 4, OUT);
      px(ctx, 19, 29, 6, 17, '#7c4f31');
      px(ctx, 19, 29, 2, 16, '#9c6844');
      px(ctx, 16, 45, 12, 2, '#694026');

      // Lush outlined leaf clusters
      const blobs = [
        [10, 6, 24, 18],
        [5, 12, 34, 18],
        [8, 20, 28, 12]
      ];
      for (const [x, y, w, h] of blobs) px(ctx, x, y, w, h, OUT);
      // Dark green base foliage
      px(ctx, 6, 13, 32, 16, '#235c36');
      px(ctx, 11, 7, 22, 22, '#235c36');
      // Mid green leaf clumps
      px(ctx, 8, 12, 28, 14, '#368a47');
      px(ctx, 12, 8, 20, 16, '#368a47');
      // Bright sunlit leaf highlights
      px(ctx, 12, 8, 9, 6, '#5dc25b');
      px(ctx, 23, 10, 8, 5, '#5dc25b');
      px(ctx, 9, 15, 8, 5, '#5dc25b');
      px(ctx, 18, 16, 9, 5, '#5dc25b');
      px(ctx, 14, 9, 4, 2, '#8ee878');
      px(ctx, 25, 11, 4, 2, '#8ee878');

      // Shiny outlined fruits
      const fruits = [
        [11, 16],
        [20, 11],
        [28, 16],
        [16, 22],
        [25, 22],
        [31, 21]
      ];
      for (const [fx, fy] of fruits) {
        px(ctx, fx - 1, fy - 1, 5, 5, OUT);
        px(ctx, fx, fy, 3, 3, fruitCol);
        px(ctx, fx, fy, 1, 1, fruitHi);
      }
    });

  const fruitTreeRed = makeFruitTree('#e8453c', '#ffaaa5');
  const fruitTreeOrange = makeFruitTree('#f59e0b', '#fde68a');

  // 3. DETAILED PINE TREE (36 x 50)
  const pineTree = makePixelTex(36, 50, ctx => {
    px(ctx, 8, 43, 20, 5, 'rgba(28,66,34,0.28)');
    px(ctx, 15, 34, 6, 12, OUT);
    px(ctx, 16, 35, 4, 10, '#784c30');

    // 3 tiered pine boughs with dark outlines
    const tiers = [
      [4, 26, 28, 11],
      [7, 17, 22, 11],
      [11, 9, 14, 10],
      [14, 4, 8, 7]
    ];
    for (const [x, y, w, h] of tiers) px(ctx, x, y, w, h, OUT);
    px(ctx, 5, 27, 26, 9, '#235e3a');
    px(ctx, 8, 18, 20, 9, '#2f7a47');
    px(ctx, 12, 10, 12, 8, '#3f9954');
    px(ctx, 15, 5, 6, 5, '#66bf63');
    // Sunlit pixel tips
    px(ctx, 9, 27, 6, 3, '#4aa35a');
    px(ctx, 12, 19, 6, 3, '#66bf63');
    px(ctx, 15, 11, 4, 2, '#8ce079');
  });

  // 4. BERRY BUSH (24 x 20)
  const berryBush = makePixelTex(24, 20, ctx => {
    px(ctx, 3, 15, 18, 4, 'rgba(28,66,34,0.24)');
    px(ctx, 3, 6, 18, 11, OUT);
    px(ctx, 6, 3, 12, 13, OUT);
    px(ctx, 4, 7, 16, 9, '#2a6f3f');
    px(ctx, 7, 4, 10, 10, '#449e52');
    px(ctx, 8, 5, 5, 3, '#72cf6b');
    // Berries
    px(ctx, 6, 10, 2, 2, '#a855f7');
    px(ctx, 12, 7, 2, 2, '#ec4899');
    px(ctx, 16, 11, 2, 2, '#a855f7');
  });

  // 5. CROPS (20 x 22)
  const wheatCrop = makePixelTex(20, 22, ctx => {
    for (const sx of [4, 9, 14]) {
      px(ctx, sx - 1, 10, 4, 11, OUT);
      px(ctx, sx, 11, 2, 9, '#5ea63e');
      px(ctx, sx - 1, 4, 4, 8, OUT);
      px(ctx, sx, 5, 2, 6, '#f2c14e');
      px(ctx, sx, 5, 1, 2, '#fff0a8');
    }
  });

  const veggieCrop = makePixelTex(20, 22, ctx => {
    px(ctx, 3, 9, 14, 10, OUT);
    px(ctx, 4, 10, 12, 8, '#3f9954');
    px(ctx, 6, 7, 8, 8, OUT);
    px(ctx, 7, 8, 6, 6, '#76d166');
    px(ctx, 8, 9, 3, 2, '#aef299');
  });

  // 6. CAPYBARA CANOE (44 x 28) — direct cozy nod to reference!
  const capyBoat = makePixelTex(44, 28, ctx => {
    // Water foam
    px(ctx, 4, 23, 36, 3, '#d9f4ff');
    // Canoe hull
    px(ctx, 3, 15, 38, 9, OUT);
    px(ctx, 5, 16, 34, 4, '#e6eef5');
    px(ctx, 6, 20, 32, 3, '#5273a8');
    // Two chill capybaras with blue cloth headbands
    for (const cx of [10, 24]) {
      px(ctx, cx, 6, 10, 11, OUT);
      px(ctx, cx + 1, 7, 8, 9, '#b57850');
      px(ctx, cx + 7, 9, 3, 4, '#945d3a'); // snout
      px(ctx, cx + 1, 6, 8, 2, '#9bc9f5'); // cute headband
      px(ctx, cx + 6, 10, 2, 1, OUT); // chill eye
    }
  });

  // 7. FLOATING WATER HUT (32 x 30)
  const floatingHut = makePixelTex(32, 30, ctx => {
    px(ctx, 2, 25, 28, 3, '#d9f4ff');
    // Base raft
    px(ctx, 3, 21, 26, 5, OUT);
    px(ctx, 4, 22, 24, 3, '#c89b6e');
    // Hut body
    px(ctx, 6, 12, 20, 10, OUT);
    px(ctx, 7, 13, 18, 8, '#dfb486');
    px(ctx, 13, 15, 6, 7, OUT);
    // Thatched roof
    px(ctx, 4, 8, 24, 6, OUT);
    px(ctx, 8, 4, 16, 5, OUT);
    px(ctx, 5, 9, 22, 4, '#e4c79a');
    px(ctx, 9, 5, 14, 4, '#f2dab5');
  });

  // 8. WOVEN CRAB TRAP (26 x 18)
  const crabTrap = makePixelTex(26, 18, ctx => {
    px(ctx, 2, 14, 22, 2, '#d9f4ff');
    px(ctx, 2, 4, 22, 11, OUT);
    px(ctx, 3, 5, 20, 9, '#b3885c');
    for (let x = 6; x < 16; x += 3) px(ctx, x, 5, 1, 9, '#7a5937');
    px(ctx, 16, 6, 7, 7, '#2d1c12');
    // Cute tiny red crab peeking out!
    px(ctx, 18, 9, 4, 3, '#e8453c');
    px(ctx, 18, 8, 1, 1, '#ffffff');
    px(ctx, 21, 8, 1, 1, '#ffffff');
  });

  // 9. CATTAILS & LILY PAD
  const cattails = makePixelTex(18, 28, ctx => {
    for (const [sx, h] of [[4, 20], [9, 24], [14, 18]]) {
      px(ctx, sx, 26 - h, 2, h, '#41853e');
      px(ctx, sx - 1, 24 - h, 4, 6, OUT);
      px(ctx, sx, 25 - h, 2, 4, '#f2e6cf');
    }
  });

  const lilyPad = makePixelTex(18, 14, ctx => {
    px(ctx, 2, 4, 14, 8, OUT);
    px(ctx, 3, 5, 12, 6, '#5dc25b');
    px(ctx, 5, 6, 5, 2, '#8ee878');
    // Tiny pink lotus
    px(ctx, 8, 3, 4, 3, '#ff9ebb');
  });

  // 10. CUTE UNISEX PIXEL CHARACTER (20 x 28) — 2 walk frames!
  const makeChar = (step: boolean) =>
    makePixelTex(20, 28, ctx => {
      px(ctx, 4, 24, 12, 3, 'rgba(20,50,25,0.28)');
      // Sprout on head
      px(ctx, 9, 1, 2, 4, '#449e52');
      px(ctx, 10, 0, 4, 2, '#7ee072');
      // Head & honey hair
      px(ctx, 5, 4, 10, 10, OUT);
      px(ctx, 6, 5, 8, 3, '#d99e62');
      px(ctx, 6, 8, 8, 5, '#fde0c4');
      px(ctx, 6, 7, 2, 5, '#c2854a');
      px(ctx, 11, 9, 2, 2, OUT); // eye
      px(ctx, 10, 11, 2, 1, '#f4a4a4'); // blush
      // Cozy red sweater + cream collar
      px(ctx, 5, 13, 10, 8, OUT);
      px(ctx, 6, 14, 8, 6, '#c24d4a');
      px(ctx, 6, 14, 8, 2, '#f7f2e8');
      // Legs (alternating step)
      px(ctx, 6, 20, 3, step ? 5 : 4, OUT);
      px(ctx, 11, 20, 3, step ? 4 : 5, OUT);
      px(ctx, 7, 21, 1, 3, '#4a5568');
      px(ctx, 12, 21, 1, 3, '#4a5568');
    });

  const charIdle = makeChar(false);
  const charWalk = makeChar(true);

  const allTextures = [
    house,
    fruitTreeRed,
    fruitTreeOrange,
    pineTree,
    berryBush,
    wheatCrop,
    veggieCrop,
    capyBoat,
    floatingHut,
    crabTrap,
    cattails,
    lilyPad,
    charIdle,
    charWalk
  ];

  return {
    house,
    fruitTreeRed,
    fruitTreeOrange,
    pineTree,
    berryBush,
    wheatCrop,
    veggieCrop,
    capyBoat,
    floatingHut,
    crabTrap,
    cattails,
    lilyPad,
    charIdle,
    charWalk,
    destroy: () => {
      for (const t of allTextures) t.destroy(true);
    }
  };
}
