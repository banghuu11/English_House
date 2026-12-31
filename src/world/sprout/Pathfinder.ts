import { isLake, MAP_COLS, MAP_ROWS, STEP, type Point } from './constants';

export interface Obstacle {
  c: number;
  r: number;
}

/** Dirt road centre-lines in tile units (same layout drawn by TerrainBuilder) */
const ROAD_LINES: [number, number][][] = [
  [[10.2, 8.0], [37.8, 8.0]],
  [[12.5, 8.0], [12.5, 15.8]],
  [[24.5, 8.0], [24.5, 10.6]],
  [[32.0, 8.0], [32.0, 18.45], [37.4, 18.45]],
  [[19.5, 8.0], [19.5, 20.8], [12.6, 20.8]]
];

/**
 * Tile-grid A* pathfinder. The character can never cut through the house, fences,
 * crops, lake, trees or rocks: it only passes through open gates, the fishing pier
 * and free grass, and it prefers dirt roads (cheaper tiles).
 */
export class Pathfinder {
  private blocked = new Uint8Array(MAP_COLS * MAP_ROWS);
  private road = new Uint8Array(MAP_COLS * MAP_ROWS);

  constructor(extra: Obstacle[] = []) {
    // Lake
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        if (isLake(c, r)) this.block(c, r);
      }
    }

    // House footprint (roof + walls)
    for (let r = 4; r <= 6; r++) for (let c = 8; c <= 12; c++) this.block(c, r);

    // Crop farm fence (open gate at cols 12..13 on the top side)
    for (let c = 6; c <= 18; c++) {
      if (c !== 12 && c !== 13) this.block(c, 9);
      this.block(c, 17);
    }
    for (let r = 10; r <= 16; r++) {
      this.block(6, r);
      this.block(18, r);
    }
    // Crops themselves (aisle col 12 and row 13 stay walkable)
    for (const [c0, c1] of [[7, 11], [13, 17]]) {
      for (const [r0, r1] of [[10, 12], [14, 16]]) {
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) this.block(c, r);
      }
    }

    // Livestock pen fence (open gate at cols 24..25 on the top side)
    for (let c = 20; c <= 29; c++) {
      if (c !== 24 && c !== 25) this.block(c, 9);
      this.block(c, 17);
    }
    for (let r = 10; r <= 16; r++) {
      this.block(20, r);
      this.block(29, r);
    }
    // Chicken coop
    for (let r = 11; r <= 12; r++) for (let c = 21; c <= 22; c++) this.block(c, r);

    // Small stations: woodpile, signposts, rain barrel
    for (const [c, r] of [[18, 7], [20, 7], [22, 7], [30, 7], [35, 7], [6, 6]]) this.block(c, r);

    // Trees, boulders, stumps, bushes from the forest builder
    for (const o of extra) this.block(o.c, o.r);

    // The wooden fishing pier crosses the water
    for (let c = 36; c <= 42; c++) this.unblock(c, 18);

    // Mark dirt roads (cheaper to walk on)
    for (const line of ROAD_LINES) {
      for (let i = 1; i < line.length; i++) {
        const [x0, y0] = line[i - 1];
        const [x1, y1] = line[i];
        const len = Math.hypot(x1 - x0, y1 - y0);
        const n = Math.max(1, Math.ceil(len / 0.25));
        for (let k = 0; k <= n; k++) {
          const x = x0 + ((x1 - x0) * k) / n;
          const y = y0 + ((y1 - y0) * k) / n;
          for (const dx of [-0.45, 0, 0.45]) {
            for (const dy of [-0.45, 0, 0.45]) {
              const c = Math.floor(x + dx);
              const r = Math.floor(y + dy);
              if (this.inBounds(c, r)) this.road[r * MAP_COLS + c] = 1;
            }
          }
        }
      }
    }
  }

  private inBounds(c: number, r: number): boolean {
    return c >= 0 && r >= 0 && c < MAP_COLS && r < MAP_ROWS;
  }

  private block(c: number, r: number): void {
    if (this.inBounds(c, r)) this.blocked[r * MAP_COLS + c] = 1;
  }

  private unblock(c: number, r: number): void {
    if (this.inBounds(c, r)) this.blocked[r * MAP_COLS + c] = 0;
  }

  private isBlocked(c: number, r: number): boolean {
    return !this.inBounds(c, r) || this.blocked[r * MAP_COLS + c] === 1;
  }

  /** Snap a tile to the closest walkable tile (waypoints placed beside obstacles) */
  private nearestFree(c: number, r: number): { c: number; r: number } | null {
    if (!this.isBlocked(c, r)) return { c, r };
    for (let rad = 1; rad <= 6; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad) continue;
          if (!this.isBlocked(c + dc, r + dr)) return { c: c + dc, r: r + dr };
        }
      }
    }
    return null;
  }

  /** Returns the list of points to walk through (always ending exactly at `to`) */
  public find(from: Point, to: Point): Point[] {
    const s = this.nearestFree(Math.floor(from.x / STEP), Math.floor(from.y / STEP));
    const g = this.nearestFree(Math.floor(to.x / STEP), Math.floor(to.y / STEP));
    if (!s || !g) return [to];
    if (s.c === g.c && s.r === g.r) return [to];

    const tiles = this.astar(s, g);
    if (!tiles) return [to];

    // Keep only the tiles where the walking direction changes (clean road-following corners)
    const out: Point[] = [];
    for (let i = 0; i < tiles.length; i++) {
      const prev = tiles[i - 1];
      const cur = tiles[i];
      const next = tiles[i + 1];
      const turn =
        !prev ||
        !next ||
        cur.c - prev.c !== next.c - cur.c ||
        cur.r - prev.r !== next.r - cur.r;
      if (turn && i > 0 && i < tiles.length - 1) {
        out.push({ x: (cur.c + 0.5) * STEP, y: (cur.r + 0.5) * STEP });
      }
    }
    out.push(to);
    return out;
  }

  private astar(
    s: { c: number; r: number },
    g: { c: number; r: number }
  ): { c: number; r: number }[] | null {
    const size = MAP_COLS * MAP_ROWS;
    const gScore = new Float32Array(size).fill(Infinity);
    const parent = new Int32Array(size).fill(-1);
    const closed = new Uint8Array(size);
    const open: number[] = [];
    const idx = (c: number, r: number) => r * MAP_COLS + c;
    const h = (c: number, r: number) => Math.abs(c - g.c) + Math.abs(r - g.r);

    const si = idx(s.c, s.r);
    const gi = idx(g.c, g.r);
    gScore[si] = 0;
    open.push(si);

    const fScore = (i: number) => gScore[i] + h(i % MAP_COLS, Math.floor(i / MAP_COLS));

    while (open.length > 0) {
      let bestPos = 0;
      for (let k = 1; k < open.length; k++) {
        if (fScore(open[k]) < fScore(open[bestPos])) bestPos = k;
      }
      const cur = open.splice(bestPos, 1)[0];
      if (cur === gi) break;
      if (closed[cur]) continue;
      closed[cur] = 1;

      const cc = cur % MAP_COLS;
      const cr = Math.floor(cur / MAP_COLS);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (this.isBlocked(nc, nr)) continue;
        const ni = idx(nc, nr);
        if (closed[ni]) continue;
        const step = this.road[ni] ? 1 : 1.7;
        const tentative = gScore[cur] + step;
        if (tentative < gScore[ni]) {
          gScore[ni] = tentative;
          parent[ni] = cur;
          open.push(ni);
        }
      }
    }

    if (parent[gi] === -1 && gi !== si) return null;
    const path: { c: number; r: number }[] = [];
    let node = gi;
    while (node !== -1) {
      path.push({ c: node % MAP_COLS, r: Math.floor(node / MAP_COLS) });
      node = parent[node];
    }
    return path.reverse();
  }
}
