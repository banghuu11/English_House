import { Container, Graphics, Sprite } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { isLake, MAP_COLS, MAP_ROWS, SCALE, STEP } from './constants';

/**
 * Builds the Meadow Grass layer with hand-drawn curved shoreline banks (Hills.png),
 * 4 tilled dirt crop patches, and a smooth, cozy, hand-crafted village footpath network
 * aligned 1:1 with character waypoints (zero blocky tile seams or jagged T-junctions!).
 */
export function buildTerrainAndRoads(sheets: SproutSheets, groundLayer: Container): void {
  const { grassSheet, hillsSheet, dirtSheet } = sheets;

  const grassPlain = sliceTex(grassSheet, 16, 16, 16, 16);
  const grassDecor = [
    sliceTex(grassSheet, 0, 80, 16, 16),
    sliceTex(grassSheet, 16, 80, 16, 16),
    sliceTex(grassSheet, 32, 80, 16, 16),
    sliceTex(grassSheet, 48, 80, 16, 16),
    sliceTex(grassSheet, 80, 80, 16, 16),
    sliceTex(grassSheet, 0, 96, 16, 16),
    sliceTex(grassSheet, 16, 96, 16, 16),
    sliceTex(grassSheet, 80, 96, 16, 16)
  ];

  // Hand-drawn Sprout Lands earthen shoreline bank tiles from Hills.png
  const bankBot = sliceTex(hillsSheet, 16, 32, 16, 16);
  const bankCornerBR = sliceTex(hillsSheet, 32, 32, 16, 16);
  const bankCornerBL = sliceTex(hillsSheet, 0, 32, 16, 16);
  const bankEdgeRight = sliceTex(hillsSheet, 32, 16, 16, 16);
  const bankEdgeLeft = sliceTex(hillsSheet, 0, 16, 16, 16);

  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      if (isLake(c, r)) continue;

      const wRight = isLake(c + 1, r);
      const wLeft = isLake(c - 1, r);
      const wDown = isLake(c, r + 1);

      let tex = grassPlain;
      if (wRight && wDown) tex = bankCornerBR;
      else if (wLeft && wDown) tex = bankCornerBL;
      else if (wDown) tex = bankBot;
      else if (wRight) tex = bankEdgeRight;
      else if (wLeft) tex = bankEdgeLeft;
      else if ((c * 7 + r * 13) % 5 === 0) {
        tex = grassDecor[(c + r) % grassDecor.length];
      }

      const sp = new Sprite(tex);
      sp.scale.set(SCALE);
      sp.x = c * STEP;
      sp.y = r * STEP;
      groundLayer.addChild(sp);
    }
  }

  // === 1. CROP FARM TILLED PLOTS (4 distinct rectangular patches from Tilled_Dirt.png) ===
  const dirtTL = sliceTex(dirtSheet, 0, 0, 16, 16);
  const dirtT = sliceTex(dirtSheet, 16, 0, 16, 16);
  const dirtTR = sliceTex(dirtSheet, 32, 0, 16, 16);
  const dirtL = sliceTex(dirtSheet, 0, 16, 16, 16);
  const dirtC = sliceTex(dirtSheet, 16, 16, 16, 16);
  const dirtR = sliceTex(dirtSheet, 32, 16, 16, 16);
  const dirtBL = sliceTex(dirtSheet, 0, 32, 16, 16);
  const dirtB = sliceTex(dirtSheet, 16, 32, 16, 16);
  const dirtBR = sliceTex(dirtSheet, 32, 32, 16, 16);

  const placeDirtPatch = (c0: number, r0: number, w: number, h: number) => {
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        let t = dirtC;
        if (dr === 0 && dc === 0) t = dirtTL;
        else if (dr === 0 && dc === w - 1) t = dirtTR;
        else if (dr === h - 1 && dc === 0) t = dirtBL;
        else if (dr === h - 1 && dc === w - 1) t = dirtBR;
        else if (dr === 0) t = dirtT;
        else if (dr === h - 1) t = dirtB;
        else if (dc === 0) t = dirtL;
        else if (dc === w - 1) t = dirtR;
        const sp = new Sprite(t);
        sp.scale.set(SCALE);
        sp.x = (c0 + dc) * STEP;
        sp.y = (r0 + dr) * STEP;
        groundLayer.addChild(sp);
      }
    }
  };

  placeDirtPatch(7, 10, 5, 3);
  placeDirtPatch(13, 10, 5, 3);
  placeDirtPatch(7, 14, 5, 3);
  placeDirtPatch(13, 14, 5, 3);

  // === 2. SEAMLESS COZY VILLAGE FOOTPATH NETWORK (3-LAYER ROUNDED SPROUT PALETTE) ===
  // Exact Sprout Lands dirt palette so roads blend organically with grass & fences with zero jagged seams!
  const roadGfx = new Graphics();

  const mainPaths: [number, number][][] = [
    // Main horizontal village avenue: House Door -> Timber Forest Entrance
    [
      [10.2 * STEP, 8.0 * STEP],
      [37.8 * STEP, 8.0 * STEP]
    ],
    // Short cozy porch spur up to House Front Door
    [
      [10.5 * STEP, 8.0 * STEP],
      [10.5 * STEP, 7.2 * STEP]
    ],
    // Smooth branch through Crop Farm Gate straight down the central farm aisle
    [
      [12.5 * STEP, 8.0 * STEP],
      [12.5 * STEP, 15.8 * STEP]
    ],
    // Smooth branch through Livestock Pen Gate into the pasture entrance
    [
      [24.5 * STEP, 8.0 * STEP],
      [24.5 * STEP, 10.6 * STEP]
    ],
    // Smooth branch south & east right onto the Lake Fishing Pier
    [
      [32.0 * STEP, 8.0 * STEP],
      [32.0 * STEP, 18.45 * STEP],
      [37.4 * STEP, 18.45 * STEP]
    ]
  ];

  // Slightly narrower garden footpath leading between Farm & Pen into the Bottom-Left Wild Fruit Orchard
  const gardenPath: [number, number][] = [
    [19.5 * STEP, 8.0 * STEP],
    [19.5 * STEP, 20.8 * STEP],
    [12.6 * STEP, 20.8 * STEP]
  ];

  const strokePaths = (width: number, color: number, alpha = 1) => {
    for (const pts of mainPaths) {
      roadGfx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        roadGfx.lineTo(pts[i][0], pts[i][1]);
      }
      roadGfx.stroke({ width, color, alpha, cap: 'round', join: 'round' });
    }
    const narrowW = Math.round(width * 0.72);
    roadGfx.moveTo(gardenPath[0][0], gardenPath[0][1]);
    for (let i = 1; i < gardenPath.length; i++) {
      roadGfx.lineTo(gardenPath[i][0], gardenPath[i][1]);
    }
    roadGfx.stroke({ width: narrowW, color, alpha, cap: 'round', join: 'round' });
  };

  // Pass 1: Soft grass-edge shadow rim
  strokePaths(36, 0x95b062, 0.55);
  // Pass 2: Warm toasted-earth border
  strokePaths(30, 0xc7a376, 1);
  // Pass 3: Main sunlit sandy-dirt path (matches Tilled_Dirt.png #e2c299!)
  strokePaths(24, 0xe2c299, 1);

  // Subtle warm texture speckles & cute flat stepping pebbles sprinkled naturally along the paths
  const pebbles: [number, number, number, number][] = [
    // Along Main Avenue
    [11.4, 7.9, 6, 4],
    [14.2, 8.1, 7, 4],
    [16.8, 7.85, 6, 4],
    [21.6, 8.05, 7, 4],
    [26.8, 7.9, 6, 4],
    [29.4, 8.1, 7, 4],
    [34.6, 7.95, 6, 4],
    // Inside Farm Aisle
    [12.45, 10.2, 6, 4],
    [12.55, 12.8, 7, 4],
    [12.45, 14.6, 6, 4],
    // Along Orchard Garden Path
    [19.45, 11.2, 6, 4],
    [19.55, 14.6, 6, 4],
    [19.45, 17.8, 6, 4],
    [17.2, 20.75, 7, 4],
    [14.6, 20.85, 6, 4],
    // Along Lake Road
    [31.95, 11.4, 7, 4],
    [32.05, 15.0, 6, 4],
    [34.4, 18.4, 7, 4],
    [36.2, 18.5, 6, 4]
  ];

  for (let i = 0; i < pebbles.length; i++) {
    const [pc, pr, pw, ph] = pebbles[i];
    const px = pc * STEP;
    const py = pr * STEP;
    roadGfx.roundRect(px - pw / 2, py - ph / 2 + 1, pw, ph, 2).fill({ color: 0xb99164, alpha: 0.65 });
    roadGfx.roundRect(px - pw / 2, py - ph / 2, pw, ph - 1, 2).fill({ color: i % 2 === 0 ? 0xf0d7b5 : 0xd4ae82, alpha: 0.85 });
  }

  groundLayer.addChild(roadGfx);
}
