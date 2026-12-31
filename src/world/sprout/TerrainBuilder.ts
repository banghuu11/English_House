import { Container, Sprite } from 'pixi.js';
import { sliceTex, type SproutSheets } from './assets';
import { isLake, MAP_COLS, MAP_ROWS, SCALE, STEP } from './constants';

/**
 * Builds the Meadow Grass layer with hand-drawn curved shoreline banks (Hills.png),
 * tilled dirt crop patches, and the continuous unbroken dirt road network.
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

  // Warm tilled dirt plots & unbroken village road network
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

  // Crop Farm plots (Left / Center-Left)
  placeDirtPatch(7, 10, 5, 3);
  placeDirtPatch(13, 10, 5, 3);
  placeDirtPatch(7, 14, 5, 3);
  placeDirtPatch(13, 14, 5, 3);

  // Continuous unbroken dirt road network
  placeDirtPatch(9, 7, 29, 2);   // Main horizontal road: House -> Forest
  placeDirtPatch(12, 8, 2, 2);   // Connector -> Crop Farm gate
  placeDirtPatch(24, 8, 2, 2);   // Connector -> Livestock Pen gate
  placeDirtPatch(31, 8, 2, 12);  // Vertical road -> Lake road
  placeDirtPatch(31, 18, 8, 2);  // Horizontal road -> Fishing Pier
}
