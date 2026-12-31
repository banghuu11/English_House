import { Container, Graphics } from 'pixi.js';
import type { TimeOfDay } from './types';

export interface SkyPalette {
  skyTop: number;
  skyMid: number;
  skyLow: number;
  cloudMain: number;
  cloudShade: number;
  mountainFar: number;
  mountainNear: number;
  waterTop: number;
  waterMid: number;
  waterDeep: number;
  sunColor: number;
  starAlpha: number;
}

export const SKY_PALETTES: Record<TimeOfDay, SkyPalette> = {
  morning: {
    skyTop: 0x7fd4f7,
    skyMid: 0xaee8fb,
    skyLow: 0xdff6fd,
    cloudMain: 0xffffff,
    cloudShade: 0xd7eff8,
    mountainFar: 0x7cc8c8,
    mountainNear: 0x5fb88f,
    waterTop: 0x6fd8f4,
    waterMid: 0x4fb5f6,
    waterDeep: 0x4c68c4,
    sunColor: 0xfff3b0,
    starAlpha: 0
  },
  sunset: {
    skyTop: 0x4d5b9e,
    skyMid: 0xd98a7c,
    skyLow: 0xf8c89c,
    cloudMain: 0xffe4cc,
    cloudShade: 0xdca193,
    mountainFar: 0x7e6d99,
    mountainNear: 0x576b73,
    waterTop: 0xd99b8c,
    waterMid: 0x6b7cb8,
    waterDeep: 0x3b417a,
    sunColor: 0xffb36b,
    starAlpha: 0.28
  },
  night: {
    skyTop: 0x16213e,
    skyMid: 0x223659,
    skyLow: 0x2f4d70,
    cloudMain: 0x436084,
    cloudShade: 0x2d4363,
    mountainFar: 0x243b55,
    mountainNear: 0x1d4d4f,
    waterTop: 0x284d73,
    waterMid: 0x1f3a60,
    waterDeep: 0x152544,
    sunColor: 0xf4f1de,
    starAlpha: 0.9
  }
};

/** Pixel-stepped puffy cloud */
export function createPixelCloud(scale = 1, palette: SkyPalette): Graphics {
  const g = new Graphics();
  const s = 6 * scale;
  // Shadow base
  g.rect(0, s * 2, s * 14, s * 2).fill(palette.cloudShade);
  // Main puffs
  g.rect(s * 1, s * 1, s * 12, s * 2).fill(palette.cloudMain);
  g.rect(s * 3, 0, s * 5, s * 2).fill(palette.cloudMain);
  g.rect(s * 7, s * 0.5, s * 4, s * 2).fill(palette.cloudMain);
  return g;
}

/** Grassy island strip with pixel terracotta cliff face (inspired by reference) */
export function createIslandStrip(width: number, cliffHeight = 42): Container {
  const container = new Container();
  const g = new Graphics();
  const p = 6; // pixel unit

  // Base terracotta earth cliff
  g.rect(p, 12, width - p * 2, cliffHeight).fill(0x9a4b32);
  // Darker soil ledges for pixel depth
  for (let x = p * 2; x < width - p * 3; x += p * 5) {
    g.rect(x, 22, p * 3, p * 2).fill(0x7c3926);
    g.rect(x + p, 34, p * 2, p * 2).fill(0x692e1d);
  }
  // Highlight mud rim under grass
  g.rect(p, 12, width - p * 2, p).fill(0xb85f3f);

  // Lush pixel grass top
  g.rect(0, 0, width, 14).fill(0x78c850);
  g.rect(p, -4, width - p * 2, 6).fill(0x9be564);
  // Overhanging pixel grass tufts
  for (let x = p; x < width - p * 2; x += p * 3) {
    const tuftH = (x / p) % 2 === 0 ? 6 : 10;
    g.rect(x, 12, p * 2, tuftH).fill(0x5ea63e);
  }

  container.addChild(g);
  return container;
}

/** Cozy layered pixel fruit tree */
export function createFruitTree(hasFruit = true, fruitColor = 0xe84c3d): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 5;

  // Trunk & roots
  g.rect(-p * 1.2, -p * 9, p * 2.4, p * 9).fill(0x6d4730);
  g.rect(-p * 2, -p * 1.2, p * 4, p * 1.2).fill(0x5b3a26);
  g.rect(-p * 0.4, -p * 9, p * 0.8, p * 8).fill(0x885b3f);

  // Canopy dark back
  g.rect(-p * 7, -p * 18, p * 14, p * 10).fill(0x2d6a3e);
  g.rect(-p * 5, -p * 21, p * 10, p * 14).fill(0x2d6a3e);

  // Canopy mid green
  g.rect(-p * 6, -p * 19, p * 12, p * 9).fill(0x43964f);
  g.rect(-p * 4, -p * 21, p * 8, p * 4).fill(0x5db95b);

  // Leaf highlights
  g.rect(-p * 4, -p * 19, p * 3, p * 2).fill(0x84d96e);
  g.rect(p * 1, -p * 18, p * 3, p * 2).fill(0x84d96e);
  g.rect(-p * 2, -p * 14, p * 4, p * 2).fill(0x5db95b);

  if (hasFruit) {
    const spots = [
      [-p * 4.5, -p * 15],
      [-p * 1.5, -p * 17.5],
      [p * 2.5, -p * 15.5],
      [p * 0.5, -p * 12.5],
      [-p * 3, -p * 11.5],
      [p * 3.8, -p * 12]
    ];
    for (const [fx, fy] of spots) {
      g.rect(fx, fy, p * 1.4, p * 1.6).fill(fruitColor);
      g.rect(fx + 1, fy + 1, p * 0.5, p * 0.5).fill(0xffb4a2);
    }
  }

  c.addChild(g);
  return c;
}

/** Cozy wooden riverside cabin / storage hut */
export function createCozyCabin(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 5;

  // Cabin walls
  g.rect(-p * 7, -p * 10, p * 14, p * 10).fill(0xd9a773);
  g.rect(-p * 7, -p * 10, p * 14, p * 1.5).fill(0xb98552);
  // Roof
  g.rect(-p * 9, -p * 13, p * 18, p * 3.5).fill(0x8f4e3c);
  g.rect(-p * 7, -p * 16, p * 14, p * 3.5).fill(0xa85d47);
  g.rect(-p * 4, -p * 18, p * 8, p * 2.5).fill(0xbd6e54);
  // Door
  g.rect(-p * 2, -p * 6, p * 4, p * 6).fill(0x633c26);
  g.rect(p * 1, -p * 3, p * 0.7, p * 0.7).fill(0xf7d774);
  // Warm window
  g.rect(p * 3, -p * 7, p * 2.8, p * 2.8).fill(0xffe699);
  g.rect(-p * 5.8, -p * 7, p * 2.8, p * 2.8).fill(0xffe699);
  // Chimney
  g.rect(p * 4, -p * 20, p * 2.5, p * 4.5).fill(0x7d4c3e);

  c.addChild(g);
  return c;
}

/** Floating wooden fish/crab trap & water hut (inspired by reference) */
export function createRiverTrap(hasCrab = false): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Woven barrel trap
  g.rect(-p * 5, -p * 4, p * 10, p * 5).fill(0xa98258);
  g.rect(-p * 5, -p * 4, p * 10, p).fill(0xc7a073);
  for (let x = -p * 4; x <= p * 2; x += p * 2) {
    g.rect(x, -p * 4, p * 0.6, p * 5).fill(0x7a5937);
  }
  // Dark opening
  g.rect(p * 2, -p * 3, p * 3, p * 4).fill(0x3a281d);

  if (hasCrab) {
    // Tiny cute red crab peeking out
    g.rect(p * 2.5, -p * 1.5, p * 2, p * 1.5).fill(0xd94336);
    g.rect(p * 2.7, -p * 2.2, p * 0.5, p * 0.6).fill(0x1a1a1a);
    g.rect(p * 3.8, -p * 2.2, p * 0.5, p * 0.6).fill(0x1a1a1a);
  }

  // Water foam line
  g.rect(-p * 6, p, p * 12, p * 0.7).fill(0xdbf4ff);
  c.addChild(g);
  return c;
}

/** Floating octagonal wooden water hut */
export function createFloatingHut(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Float base
  g.rect(-p * 6, 0, p * 12, p * 2).fill(0xc89b6e);
  // Hut body
  g.rect(-p * 5, -p * 6, p * 10, p * 6).fill(0xd7ae82);
  g.rect(-p * 1.8, -p * 4.5, p * 3.6, p * 4.5).fill(0x3d291c);
  // Thatched roof
  g.rect(-p * 6.5, -p * 8, p * 13, p * 2.5).fill(0xe4c79a);
  g.rect(-p * 4.5, -p * 10.5, p * 9, p * 2.5).fill(0xf2d9b1);
  // Foam
  g.rect(-p * 7, p * 2, p * 14, p * 0.7).fill(0xdbf4ff);
  c.addChild(g);
  return c;
}

/** Cute seagull perched on island */
export function createSeagull(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 3;

  // Legs
  g.rect(-p, -p * 2, p * 0.6, p * 2).fill(0xeb8c34);
  g.rect(p * 0.6, -p * 2, p * 0.6, p * 2).fill(0xeb8c34);
  // Body
  g.rect(-p * 3, -p * 5, p * 6, p * 3.2).fill(0xf7f9fc);
  g.rect(-p * 2, -p * 4.5, p * 4, p * 2).fill(0xb8c7d9);
  // Head & beak
  g.rect(p * 1.5, -p * 7.5, p * 2.6, p * 2.8).fill(0xffffff);
  g.rect(p * 4, -p * 6.5, p * 1.8, p * 0.9).fill(0xf4a236);
  g.rect(p * 3, -p * 6.8, p * 0.6, p * 0.6).fill(0x1f2937);

  c.addChild(g);
  return c;
}

/** Chill capybara duo in a wooden canoe (direct cozy nod to reference) */
export function createCapybaraBoat(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Canoe hull
  g.rect(-p * 10, -p * 2, p * 20, p * 3.5).fill(0xdce6f0);
  g.rect(-p * 9, p * 0.5, p * 18, p * 1.5).fill(0x5271a8);
  g.rect(-p * 11, -p * 3, p * 2, p * 2).fill(0xb8c6d6);
  g.rect(p * 9, -p * 3, p * 2, p * 2).fill(0xb8c6d6);

  // Two capybaras with cute blue headbands
  const offsets = [-p * 5, p * 3];
  for (const cx of offsets) {
    // Body & head
    g.rect(cx - p * 2.2, -p * 7.5, p * 4.6, p * 5.8).fill(0xa96f4b);
    g.rect(cx - p * 1.8, -p * 8.5, p * 4.4, p * 3.2).fill(0xba7e58);
    // Snout
    g.rect(cx + p * 1.8, -p * 7.5, p * 1.5, p * 2).fill(0x8e593a);
    // Chill closed eye
    g.rect(cx + p * 0.6, -p * 7.2, p * 1, p * 0.5).fill(0x2d1c12);
    // Blue cloth headband
    g.rect(cx - p * 1.8, -p * 8.7, p * 4.2, p * 1).fill(0x9bc7f2);
  }

  // Oar
  g.moveTo(-p * 6, -p * 5).lineTo(-p * 11, p * 2).stroke({ width: 3, color: 0x7b4c2d });
  c.addChild(g);
  return c;
}

/** Reeds / cattails & lily pads */
export function createCattailCluster(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  const stems = [-p * 3, 0, p * 3];
  const heights = [p * 12, p * 15, p * 10];
  stems.forEach((sx, i) => {
    const h = heights[i];
    g.rect(sx, -h, p * 0.8, h).fill(0x4b8f44);
    // Fluffy cattail head
    g.rect(sx - p * 0.6, -h - p * 3, p * 2, p * 4).fill(0xf3ebd9);
    g.rect(sx - p * 0.4, -h - p * 2.5, p * 1.6, p * 2.5).fill(0xd9c6a5);
  });

  // Lily pad at water line
  g.rect(-p * 5, -p, p * 5, p * 1.5).fill(0x6ec256);
  c.addChild(g);
  return c;
}

/** Berry / herb bush for foraging island */
export function createForageBush(berryColor = 0xa855f7): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  g.rect(-p * 5, -p * 5, p * 10, p * 5).fill(0x2e6f40);
  g.rect(-p * 4, -p * 7, p * 8, p * 4).fill(0x4aa35a);
  g.rect(-p * 2, -p * 7, p * 3, p * 2).fill(0x73c96b);

  // Berries
  g.rect(-p * 3, -p * 4, p, p).fill(berryColor);
  g.rect(0, -p * 5.5, p, p).fill(berryColor);
  g.rect(p * 2.5, -p * 3.5, p, p).fill(berryColor);
  c.addChild(g);
  return c;
}

/** Main unisex cozy character (with cute leaf sprout on head!) */
export function createCharacterSprite(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Cozy sweater (warm unisex terracotta/sage)
  g.rect(-p * 2.2, -p * 6.5, p * 4.4, p * 4.5).fill(0xb94a48);
  g.rect(-p * 2.2, -p * 3.5, p * 4.4, p * 1.2).fill(0xf4efe6); // cream scarf/trim
  // Legs
  g.rect(-p * 1.6, -p * 2, p * 1.3, p * 2).fill(0x4a5568);
  g.rect(p * 0.4, -p * 2, p * 1.3, p * 2).fill(0x4a5568);
  // Head
  g.rect(-p * 2.4, -p * 11, p * 4.8, p * 4.6).fill(0xfde2c8);
  // Hair (warm honey blonde/brown unisex bob)
  g.rect(-p * 2.8, -p * 12, p * 5.4, p * 2.2).fill(0xd9a066);
  g.rect(-p * 2.8, -p * 10.5, p * 1.6, p * 3.5).fill(0xc48b52);
  // Eye & soft blush
  g.rect(p * 0.8, -p * 9, p * 0.8, p * 0.9).fill(0x2d2424);
  g.rect(p * 0.2, -p * 7.8, p * 1, p * 0.6).fill(0xf4a4a4);
  // Tiny green sprout on top of head!
  g.rect(-p * 0.3, -p * 14, p * 0.7, p * 2.2).fill(0x52b788);
  g.rect(p * 0.2, -p * 14.5, p * 1.6, p * 1.2).fill(0x74c69d);

  c.addChild(g);
  return c;
}

/** Wooden rowing boat for main character */
export function createWoodenBoat(): Container {
  const c = new Container();
  const g = new Graphics();
  const p = 4;

  // Hull
  g.rect(-p * 10, -p * 3, p * 20, p * 3).fill(0x9b653c);
  g.rect(-p * 8.5, 0, p * 17, p * 2.5).fill(0x7a4d2c);
  // Rim highlight
  g.rect(-p * 11, -p * 4, p * 22, p * 1.3).fill(0xc28755);
  // Seat bench
  g.rect(-p * 4, -p * 3.5, p * 8, p).fill(0x633c20);
  // Water foam line
  g.rect(-p * 9.5, p * 2.4, p * 19, p * 0.8).fill(0xdbf4ff);

  c.addChild(g);
  return c;
}
