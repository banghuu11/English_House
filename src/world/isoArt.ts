import { Container, Graphics } from 'pixi.js';
import type { TimeOfDay } from './types';

export const ISO_TILE_W = 48;
export const ISO_TILE_H = 24;

export interface IsoSkyPalette {
  skyTop: number;
  skyMid: number;
  skyLow: number;
  cloudMain: number;
  cloudShade: number;
  sunColor: number;
  starAlpha: number;
  windowGlow: number;
}

export const ISO_SKY_PALETTES: Record<TimeOfDay, IsoSkyPalette> = {
  morning: {
    skyTop: 0x7fd4f7,
    skyMid: 0xaee8fb,
    skyLow: 0xdff6fd,
    cloudMain: 0xffffff,
    cloudShade: 0xd7eff8,
    sunColor: 0xfff3b0,
    starAlpha: 0,
    windowGlow: 0xffe89e
  },
  sunset: {
    skyTop: 0x525e9c,
    skyMid: 0xdc8c7c,
    skyLow: 0xf9caa0,
    cloudMain: 0xffe5ce,
    cloudShade: 0xdca093,
    sunColor: 0xffb36b,
    starAlpha: 0.25,
    windowGlow: 0xffd166
  },
  night: {
    skyTop: 0x16213e,
    skyMid: 0x223659,
    skyLow: 0x2f4d70,
    cloudMain: 0x436084,
    cloudShade: 0x2d4363,
    sunColor: 0xf4f1de,
    starAlpha: 0.9,
    windowGlow: 0xffd86b
  }
};

/** Convert isometric grid (gx, gy) to local 2D screen coordinates */
export function isoToScreen(gx: number, gy: number): { x: number; y: number } {
  return {
    x: (gx - gy) * (ISO_TILE_W / 2),
    y: (gx + gy) * (ISO_TILE_H / 2)
  };
}

/** Draw one isometric diamond tile with optional 3D cliff thickness */
export function drawIsoTile(
  g: Graphics,
  x: number,
  y: number,
  topColor: number,
  leftCliffColor?: number,
  rightCliffColor?: number,
  cliffH = 0
) {
  const hw = ISO_TILE_W / 2;
  const hh = ISO_TILE_H / 2;

  if (cliffH > 0 && leftCliffColor !== undefined && rightCliffColor !== undefined) {
    // Left earth face
    g.poly([x - hw, y, x, y + hh, x, y + hh + cliffH, x - hw, y + cliffH]).fill(leftCliffColor);
    // Right earth face (slightly darker for 3D light direction)
    g.poly([x, y + hh, x + hw, y, x + hw, y + cliffH, x, y + hh + cliffH]).fill(rightCliffColor);
  }

  // Top isometric diamond
  g.poly([x, y - hh, x + hw, y, x, y + hh, x - hw, y]).fill(topColor);
}

/** Crisp stepped pixel cloud */
export function createIsoPixelCloud(scale = 1, palette: IsoSkyPalette): Graphics {
  const g = new Graphics();
  const p = Math.round(4 * scale);
  g.rect(0, p * 2, p * 14, p * 2).fill(palette.cloudShade);
  g.rect(p, p, p * 12, p * 2).fill(palette.cloudMain);
  g.rect(p * 3, 0, p * 5, p * 2).fill(palette.cloudMain);
  g.rect(p * 7, p * 0.5, p * 4, p * 1.5).fill(palette.cloudMain);
  return g;
}

/** True Isometric 2.5D Cozy Wooden House */
export function createIsoHouse(windowColor = 0xffe89e): Container {
  const c = new Container();
  const g = new Graphics();

  // Soft ground shadow
  g.poly([0, 14, 52, -10, 0, -34, -52, -10]).fill({ color: 0x264b2c, alpha: 0.28 });

  // Stone foundation
  g.poly([-42, -8, 0, 13, 0, 19, -42, -2]).fill(0x9ca3af);
  g.poly([0, 13, 42, -8, 42, -2, 0, 19]).fill(0x7c8490);

  // Left sunlit timber wall
  g.poly([-40, -44, 0, -24, 0, 12, -40, -8]).fill(0xe8c391);
  // Right shaded timber wall
  g.poly([0, -24, 40, -44, 40, -8, 0, 12]).fill(0xd0a26c);
  // Timber plank lines
  for (let dy = -34; dy <= -6; dy += 9) {
    g.moveTo(-40, dy).lineTo(0, dy + 20).stroke({ width: 1.5, color: 0xc2935d, alpha: 0.65 });
    g.moveTo(0, dy + 20).lineTo(40, dy).stroke({ width: 1.5, color: 0xa67948, alpha: 0.65 });
  }

  // Front door on left wall
  g.poly([-24, -20, -10, -13, -10, 7, -24, 0]).fill(0x6d4229);
  g.rect(-14, -5, 3, 3).fill(0xf7d774);

  // Glowing warm window on right wall
  g.poly([12, -24, 28, -32, 28, -18, 12, -10]).fill(0x6d4229);
  g.poly([14, -23, 26, -29, 26, -19, 14, -13]).fill(windowColor);

  // Glowing warm window on left wall
  g.poly([-35, -34, -27, -30, -27, -20, -35, -24]).fill(0x6d4229);
  g.poly([-34, -32, -28, -29, -28, -22, -34, -25]).fill(windowColor);

  // Pitched Isometric Roof (terracotta cozy tiles)
  // Left roof slope
  g.poly([-48, -42, 0, -18, 0, -68, -44, -46]).fill(0xc4644b);
  // Right roof slope
  g.poly([0, -18, 48, -42, 44, -46, 0, -68]).fill(0xa84e38);
  // Roof ridge highlight
  g.poly([-2, -68, 2, -68, 2, -18, -2, -18]).fill(0xd97b62);
  // Roof tile pixel bands
  g.moveTo(-36, -44).lineTo(0, -26).stroke({ width: 2, color: 0xa24a35, alpha: 0.6 });
  g.moveTo(-24, -52).lineTo(0, -40).stroke({ width: 2, color: 0xa24a35, alpha: 0.6 });
  g.moveTo(0, -26).lineTo(36, -44).stroke({ width: 2, color: 0x873a28, alpha: 0.6 });
  g.moveTo(0, -40).lineTo(24, -52).stroke({ width: 2, color: 0x873a28, alpha: 0.6 });

  // Cozy brick chimney
  g.rect(12, -74, 12, 22).fill(0x8c929c);
  g.rect(18, -74, 6, 22).fill(0x6f7680);
  g.rect(10, -77, 16, 4).fill(0x5b3c2c);

  c.addChild(g);
  return c;
}

/** Crisp Pixel Isometric Tree (fruit or pine) */
export function createIsoTree(kind: 'fruit' | 'pine' = 'fruit', fruitColor = 0xe84c3d): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Soft isometric ellipse shadow
  g.ellipse(0, 2, 16, 8).fill({ color: 0x264b2c, alpha: 0.28 });

  if (kind === 'pine') {
    g.rect(-p, -p * 4, p * 2, p * 4).fill(0x6d4730);
    g.rect(-p * 5, -p * 7, p * 10, p * 4).fill(0x28663a);
    g.rect(-p * 4, -p * 10, p * 8, p * 4).fill(0x3a8749);
    g.rect(-p * 3, -p * 13, p * 6, p * 4).fill(0x4ea657);
    g.rect(-p * 1.5, -p * 15, p * 3, p * 3).fill(0x74c96b);
  } else {
    g.rect(-p, -p * 5, p * 2, p * 5).fill(0x744c33);
    g.rect(-p * 5.5, -p * 11, p * 11, p * 7).fill(0x2e6f3e);
    g.rect(-p * 4.5, -p * 13, p * 9, p * 6).fill(0x459a50);
    g.rect(-p * 3, -p * 14, p * 6, p * 3).fill(0x73c96b);
    // Cute fruits
    const spots = [
      [-p * 3.5, -p * 9],
      [p * 2, -p * 10],
      [0, -p * 7.5],
      [-p * 1.5, -p * 11.5]
    ];
    for (const [fx, fy] of spots) {
      g.rect(fx, fy, p * 1.2, p * 1.2).fill(fruitColor);
    }
  }

  c.addChild(g);
  return c;
}

/** Berry bush + cute mushroom for the forest */
export function createIsoBerryBush(berryColor = 0xa855f7): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 3;
  g.ellipse(0, 1, 10, 5).fill({ color: 0x264b2c, alpha: 0.25 });
  g.rect(-p * 4, -p * 4, p * 8, p * 4).fill(0x2e6f40);
  g.rect(-p * 3, -p * 5.5, p * 6, p * 3).fill(0x4ba35a);
  g.rect(-p * 2, -p * 3.5, p, p).fill(berryColor);
  g.rect(p, -p * 4.2, p, p).fill(berryColor);
  g.rect(p * 2.2, -p * 2.5, p, p).fill(berryColor);
  c.addChild(g);
  return c;
}

/** Golden wheat / green crop tuft for the farm field */
export function createIsoCrop(isWheat = true): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 3;
  if (isWheat) {
    g.rect(-p * 2, -p * 4, p, p * 4).fill(0x5fa845);
    g.rect(0, -p * 5, p, p * 5).fill(0x6ebd4f);
    g.rect(p * 2, -p * 4, p, p * 4).fill(0x5fa845);
    g.rect(-p * 2.2, -p * 6, p * 1.4, p * 2.5).fill(0xf2c14e);
    g.rect(-p * 0.2, -p * 7, p * 1.4, p * 2.5).fill(0xffd66b);
    g.rect(p * 1.8, -p * 6, p * 1.4, p * 2.5).fill(0xf2c14e);
  } else {
    g.rect(-p * 2.5, -p * 2.5, p * 5, p * 2.5).fill(0x4ca858);
    g.rect(-p * 1.5, -p * 3.8, p * 3, p * 2).fill(0x82dc70);
  }
  c.addChild(g);
  return c;
}

/** Chill capybara canoe floating on the isometric lake */
export function createIsoCapybaraBoat(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 3;

  // Hull
  g.rect(-p * 7, -p * 1.5, p * 14, p * 3).fill(0xe4edf5);
  g.rect(-p * 6, p * 0.6, p * 12, p * 1.3).fill(0x5271a8);
  // Two capybaras with blue headbands
  for (const cx of [-p * 3.2, p * 2.2]) {
    g.rect(cx - p * 1.8, -p * 5.5, p * 3.6, p * 4.2).fill(0xb0734c);
    g.rect(cx - p * 1.4, -p * 6.3, p * 3.4, p * 2.4).fill(0xc2835a);
    g.rect(cx - p * 1.4, -p * 6.5, p * 3.4, p * 0.8).fill(0x9bc7f2);
    g.rect(cx + p * 0.6, -p * 5.2, p * 0.8, p * 0.4).fill(0x2d1c12);
  }
  g.rect(-p * 6.5, p * 1.8, p * 13, p * 0.6).fill(0xdbf4ff);
  c.addChild(g);
  return c;
}

/** Cute unisex pixel character with green leaf sprout on head */
export function createIsoCharacter(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 3;

  // Ground shadow
  g.ellipse(0, 1, 7, 3.5).fill({ color: 0x1e3a24, alpha: 0.3 });
  // Legs
  g.rect(-p * 1.4, -p * 2.2, p * 1.1, p * 2.2).fill(0x4a5568);
  g.rect(p * 0.3, -p * 2.2, p * 1.1, p * 2.2).fill(0x4a5568);
  // Sweater + cream scarf
  g.rect(-p * 2, -p * 6.2, p * 4, p * 4.2).fill(0xc25450);
  g.rect(-p * 2, -p * 3.4, p * 4, p * 1).fill(0xf7f2e8);
  // Head + warm unisex hair
  g.rect(-p * 2.2, -p * 10.2, p * 4.4, p * 4.2).fill(0xfde0c4);
  g.rect(-p * 2.5, -p * 11, p * 5, p * 2).fill(0xd99e62);
  g.rect(-p * 2.5, -p * 9.5, p * 1.4, p * 3.2).fill(0xc48b52);
  // Eye + soft cheek
  g.rect(p * 0.7, -p * 8.4, p * 0.7, p * 0.8).fill(0x242424);
  g.rect(p * 0.2, -p * 7.4, p * 0.9, p * 0.5).fill(0xf4a4a4);
  // Tiny green sprout on top of head
  g.rect(-p * 0.2, -p * 12.8, p * 0.6, p * 2).fill(0x52b788);
  g.rect(p * 0.3, -p * 13.2, p * 1.4, p * 1).fill(0x74c69d);

  c.addChild(g);
  return c;
}
